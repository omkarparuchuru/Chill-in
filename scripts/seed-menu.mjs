import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createClient } from '@supabase/supabase-js';
import { MENU_CATEGORIES, FRONT_PAGE_SECTIONS } from '../src/data/menuData.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

// Load .env if present (without external dotenv dependency)
const envPath = path.join(rootDir, '.env');
if (fs.existsSync(envPath)) {
  const raw = fs.readFileSync(envPath, 'utf8');
  for (const line of raw.split(/\r?\n/)) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (m && !process.env[m[1]]) {
      process.env[m[1]] = m[2].trim().replace(/^["']|["']$/g, '');
    }
  }
}

const url = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey || serviceKey.includes('your-supabase-service-role-key')) {
  console.error(
    'Missing VITE_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY. Set them in .env (server-side only) and re-run.'
  );
  process.exit(1);
}

const supabase = createClient(url, serviceKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

function getFrontSectionId(categoryId) {
  const sec = FRONT_PAGE_SECTIONS.find((s) => s.categoryIds.includes(categoryId));
  return sec ? sec.id : categoryId;
}

function parsePrepMins(label, categoryId) {
  if (categoryId === 'pizza-burger') return 20;
  if (!label) return 15;
  const match = String(label).match(/(\d+)/);
  return match ? Number(match[1]) : 15;
}

async function run() {
  console.log('Starting idempotent menu migration to Supabase...');
  let itemCount = 0;
  let variantCount = 0;
  let addonCount = 0;

  for (let catIdx = 0; catIdx < MENU_CATEGORIES.length; catIdx++) {
    const cat = MENU_CATEGORIES[catIdx];
    const { error: catErr } = await supabase.from('categories').upsert(
      {
        id: cat.id,
        title: cat.title,
        group_name: cat.group,
        front_section_id: getFrontSectionId(cat.id),
        subtitle: cat.subtitle || '',
        badge: cat.badge || '',
        image_url: cat.image || '',
        parcel_charge_paise: Math.round((cat.parcelCharge ?? 0) * 100),
        prep_time_label: cat.prepTime || '15 to 20 mins',
        waffle_bases: cat.waffleOptions?.bases || null,
        display_order: catIdx,
      },
      { onConflict: 'id' }
    );
    if (catErr) throw new Error(`Category ${cat.id} failed: ${catErr.message}`);

    for (let itemIdx = 0; itemIdx < cat.items.length; itemIdx++) {
      const item = cat.items[itemIdx];
      itemCount += 1;
      const baseVariant = item.variants?.[0] || { label: 'Regular', price: null };
      const { error: itemErr } = await supabase.from('menu_items').upsert(
        {
          id: item.id,
          category_id: cat.id,
          name: item.name,
          local_name: item.localName || null,
          description: item.description || '',
          image_url: item.image || cat.image || '',
          selling_price_paise:
            baseVariant.price !== null && baseVariant.price !== undefined
              ? Math.round(baseVariant.price * 100)
              : null,
          parcel_charge_paise:
            item.parcelCharge !== undefined ? Math.round(item.parcelCharge * 100) : null,
          no_parcel: Boolean(item.noParcel),
          prep_time_mins: parsePrepMins(cat.prepTime, cat.id),
          scoop_slots: item.scoopSlots || null,
          scoop_options: item.scoopOptions || null,
          is_popular: Boolean(item.popular),
          is_weekend_only: Boolean(item.weekendOnly),
          is_seasonal: Boolean(item.seasonal),
          is_featured: Boolean(item.popular),
          display_order: itemIdx,
        },
        { onConflict: 'id' }
      );
      if (itemErr) throw new Error(`Item ${item.id} failed: ${itemErr.message}`);

      for (let vIdx = 0; vIdx < (item.variants || []).length; vIdx++) {
        const v = item.variants[vIdx];
        variantCount += 1;
        const { data: vRow, error: vErr } = await supabase
          .from('menu_variants')
          .upsert(
            {
              menu_item_id: item.id,
              label: v.label,
              price_paise: v.price !== null && v.price !== undefined ? Math.round(v.price * 100) : null,
              price_label: v.priceLabel || null,
              parcel_charge_paise: v.parcelCharge !== undefined ? Math.round(v.parcelCharge * 100) : null,
              image_url: v.image || null,
              display_order: vIdx,
            },
            { onConflict: 'menu_item_id,label' }
          )
          .select('id')
          .single();
        if (vErr) throw new Error(`Variant ${item.id}/${v.label} failed: ${vErr.message}`);

        if (Array.isArray(v.addOns)) {
          for (let aIdx = 0; aIdx < v.addOns.length; aIdx++) {
            const a = v.addOns[aIdx];
            addonCount += 1;
            const { data: existingAddon } = await supabase
              .from('menu_addons')
              .select('id')
              .eq('menu_item_id', item.id)
              .eq('variant_id', vRow.id)
              .eq('addon_key', a.id)
              .maybeSingle();
            if (existingAddon?.id) {
              await supabase
                .from('menu_addons')
                .update({ name: a.name, price_paise: Math.round(a.price * 100), display_order: aIdx })
                .eq('id', existingAddon.id);
            } else {
              await supabase.from('menu_addons').insert({
                addon_key: a.id,
                menu_item_id: item.id,
                variant_id: vRow.id,
                name: a.name,
                price_paise: Math.round(a.price * 100),
                display_order: aIdx,
              });
            }
          }
        }
      }

      if (Array.isArray(item.addOns)) {
        for (let aIdx = 0; aIdx < item.addOns.length; aIdx++) {
          const a = item.addOns[aIdx];
          addonCount += 1;
          const { data: existingAddon } = await supabase
            .from('menu_addons')
            .select('id')
            .eq('menu_item_id', item.id)
            .is('variant_id', null)
            .eq('addon_key', a.id)
            .maybeSingle();
          if (existingAddon?.id) {
            await supabase
              .from('menu_addons')
              .update({ name: a.name, price_paise: Math.round(a.price * 100), display_order: aIdx })
              .eq('id', existingAddon.id);
          } else {
            await supabase.from('menu_addons').insert({
              addon_key: a.id,
              menu_item_id: item.id,
              variant_id: null,
              name: a.name,
              price_paise: Math.round(a.price * 100),
              display_order: aIdx,
            });
          }
        }
      }
    }
  }

  console.log(`Menu migration complete: ${MENU_CATEGORIES.length} categories, ${itemCount} items, ${variantCount} variants, ${addonCount} add-ons.`);
}

run().catch((err) => {
  console.error('Migration failed:', err.message);
  process.exit(1);
});
