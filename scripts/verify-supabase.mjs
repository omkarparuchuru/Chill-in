import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createClient } from '@supabase/supabase-js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

// Load .env and .env.local (local overrides .env, matching Vite)
for (const filename of ['.env', '.env.local']) {
  const fullPath = path.join(rootDir, filename);
  if (!fs.existsSync(fullPath)) continue;
  const raw = fs.readFileSync(fullPath, 'utf8');
  for (const line of raw.split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m) {
      process.env[m[1]] = m[2].replace(/^["']|["']$/g, '').trim();
    }
  }
}

const url = process.env.VITE_SUPABASE_URL;
const anonKey =
  process.env.VITE_SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_PUBLISHABLE_KEY;

if (!url || !anonKey) {
  console.error('Missing VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY / VITE_SUPABASE_PUBLISHABLE_KEY');
  process.exit(1);
}

const supabase = createClient(url, anonKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

async function run() {
  console.log(`Testing Supabase connection to ${url} using public key only...\n`);

  console.log('--- 1. PUBLIC READ CHECKS (Must succeed) ---');
  const publicChecks = [
    ['categories', 'id'],
    ['public_menu_items', 'id'],
    ['public_menu_variants', 'id'],
    ['menu_addons', 'id'],
    ['public_store_settings', 'restaurant_name'],
    ['offers', 'id'],
  ];
  for (const [table, col] of publicChecks) {
    const { data, count, error } = await supabase.from(table).select(col, { count: 'exact' }).limit(1);
    if (error) console.log(`[FAIL] ${table}: ${error.code || ''} ${error.message}`);
    else console.log(`[ OK ] ${table}: ${count ?? data?.length ?? 0} rows`);
  }

  console.log('\n--- 2. PRIVATE TABLE RLS BLOCKS (Must be blocked from anon) ---');
  const privateChecks = [
    'orders', 'order_items', 'order_status_history', 'payments', 'refunds',
    'expenses', 'profiles', 'staff_roles', 'inventory_items', 'inventory_transactions',
    'product_recipes', 'audit_logs', 'daily_closings', 'menu_items', 'menu_variants',
    'restaurant_tables', 'store_settings', 'customer_feedback', 'notifications',
  ];
  for (const table of privateChecks) {
    const { data, error } = await supabase.from(table).select('*').limit(1);
    if (error) console.log(`[ OK ] ${table}: blocked (${error.code || error.message})`);
    else if (!data || data.length === 0) console.log(`[ OK ] ${table}: 0 rows visible to anon`);
    else console.log(`[FAIL] ${table}: LEAKED ${data.length} row(s) to anon!`);
  }

  console.log('\n--- 3. RPC SECURITY CHECKS ---');
  const publicRpcs = [
    ['validate_coupon_code', { p_coupon_code: 'TEST', p_subtotal_paise: 10000 }],
    ['validate_table_token', { p_table_token: 'invalid123' }],
    ['get_order_status_by_token', { p_order_token: '00000000000000000000' }],
  ];
  for (const [fn, args] of publicRpcs) {
    const { error } = await supabase.rpc(fn, args);
    console.log(error ? `[FAIL] PUBLIC RPC ${fn}: ${error.code} ${error.message}` : `[ OK ] PUBLIC RPC ${fn}: accessible`);
  }

  const staffRpcs = [
    ['touch_last_login', {}],
    ['write_audit_log', { p_action: 't', p_entity_type: 't' }],
    ['get_kitchen_orders', {}],
    ['transition_order_status', { p_order_id: '00000000-0000-0000-0000-000000000000', p_next_status: 'accepted' }],
    ['create_pos_order', { p_items: [], p_order_type: 'counter' }],
    ['record_payment', { p_order_id: '00000000-0000-0000-0000-000000000000', p_method: 'cash', p_amount_paise: 100 }],
    ['record_refund', { p_order_id: '00000000-0000-0000-0000-000000000000', p_amount_paise: 100, p_method: 'cash', p_reason: 't' }],
    ['record_inventory_transaction', { p_inventory_item_id: '00000000-0000-0000-0000-000000000000', p_tx_type: 'stock_in', p_qty_delta: 1 }],
  ];
  for (const [fn, args] of staffRpcs) {
    const { error } = await supabase.rpc(fn, args);
    if (error && (error.code === '42501' || /permission denied|unauthorized|not authorized/i.test(error.message))) {
      console.log(`[ OK ] STAFF RPC BLOCK ${fn}: ${error.code} ${error.message}`);
    } else {
      console.log(`[FAIL] STAFF RPC NOT BLOCKED ${fn}: ${error ? `${error.code} ${error.message}` : 'RETURNED OK!'}`);
    }
  }
}

run().catch((err) => {
  console.error('Verification error:', err.message);
  process.exit(1);
});
