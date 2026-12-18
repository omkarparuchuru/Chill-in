import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MENU_CATEGORIES, FRONT_PAGE_SECTIONS } from '../src/data/menuData.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

function sqlStr(val) {
  if (val === null || val === undefined) return 'NULL';
  return "'" + String(val).replace(/'/g, "''") + "'";
}

function sqlInt(val) {
  if (val === null || val === undefined || Number.isNaN(Number(val))) return 'NULL';
  return String(Math.round(Number(val)));
}

function sqlBool(val) {
  return val ? 'TRUE' : 'FALSE';
}

function sqlTextArray(arr) {
  if (!Array.isArray(arr) || arr.length === 0) return 'NULL';
  return 'ARRAY[' + arr.map(sqlStr).join(', ') + ']::text[]';
}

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

const lines = [];
lines.push('-- ============================================================================');
lines.push('-- Chill-In Tenali — Idempotent Menu Migration SQL');
lines.push('-- Generated from src/data/menuData.js');
lines.push('-- Safe to run multiple times: uses ON CONFLICT upserts (no duplicates).');
lines.push('-- Currency: INR stored in integer paise (₹1 = 100 paise).');
lines.push('-- ============================================================================');
lines.push('');
lines.push('BEGIN;');
lines.push('');

let totalItems = 0;
let totalVariants = 0;
let totalAddons = 0;

MENU_CATEGORIES.forEach((cat, catIdx) => {
  const frontSectionId = getFrontSectionId(cat.id);
  const parcelPaise = Math.round((cat.parcelCharge ?? 0) * 100);
  const waffleBases = cat.waffleOptions?.bases ? sqlTextArray(cat.waffleOptions.bases) : 'NULL';

  lines.push(`-- Category: ${cat.title} (${cat.items.length} items)`);
  lines.push(
    `INSERT INTO public.categories (id, title, group_name, front_section_id, subtitle, badge, image_url, parcel_charge_paise, prep_time_label, waffle_bases, display_order)`
  );
  lines.push(
    `VALUES (${sqlStr(cat.id)}, ${sqlStr(cat.title)}, ${sqlStr(cat.group)}, ${sqlStr(frontSectionId)}, ${sqlStr(cat.subtitle || '')}, ${sqlStr(cat.badge || '')}, ${sqlStr(cat.image || '')}, ${sqlInt(parcelPaise)}, ${sqlStr(cat.prepTime || '15 to 20 mins')}, ${waffleBases}, ${catIdx})`
  );
  lines.push(`ON CONFLICT (id) DO UPDATE SET`);
  lines.push(`  title = EXCLUDED.title,`);
  lines.push(`  group_name = EXCLUDED.group_name,`);
  lines.push(`  front_section_id = EXCLUDED.front_section_id,`);
  lines.push(`  subtitle = EXCLUDED.subtitle,`);
  lines.push(`  badge = EXCLUDED.badge,`);
  lines.push(`  image_url = EXCLUDED.image_url,`);
  lines.push(`  parcel_charge_paise = EXCLUDED.parcel_charge_paise,`);
  lines.push(`  prep_time_label = EXCLUDED.prep_time_label,`);
  lines.push(`  waffle_bases = EXCLUDED.waffle_bases,`);
  lines.push(`  display_order = EXCLUDED.display_order;`);
  lines.push('');

  cat.items.forEach((item, itemIdx) => {
    totalItems += 1;
    const baseVariant = item.variants?.[0] || { label: 'Regular', price: null };
    const sellingPaise = baseVariant.price !== null && baseVariant.price !== undefined
      ? Math.round(baseVariant.price * 100)
      : null;
    const itemParcelPaise = item.parcelCharge !== undefined ? Math.round(item.parcelCharge * 100) : null;
    const prepMins = parsePrepMins(cat.prepTime, cat.id);

    lines.push(
      `INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)`
    );
    lines.push(
      `VALUES (${sqlStr(item.id)}, ${sqlStr(cat.id)}, ${sqlStr(item.name)}, ${sqlStr(item.localName || null)}, ${sqlStr(item.description || '')}, ${sqlStr(item.image || cat.image || '')}, ${sqlInt(sellingPaise)}, ${sqlInt(itemParcelPaise)}, ${sqlBool(item.noParcel)}, ${prepMins}, ${sqlInt(item.scoopSlots || null)}, ${sqlTextArray(item.scoopOptions)}, ${sqlBool(item.popular)}, ${sqlBool(item.weekendOnly)}, ${sqlBool(item.seasonal)}, ${sqlBool(item.popular)}, ${itemIdx})`
    );
    lines.push(`ON CONFLICT (id) DO UPDATE SET`);
    lines.push(`  category_id = EXCLUDED.category_id,`);
    lines.push(`  name = EXCLUDED.name,`);
    lines.push(`  local_name = EXCLUDED.local_name,`);
    lines.push(`  description = EXCLUDED.description,`);
    lines.push(`  image_url = EXCLUDED.image_url,`);
    lines.push(`  selling_price_paise = EXCLUDED.selling_price_paise,`);
    lines.push(`  parcel_charge_paise = EXCLUDED.parcel_charge_paise,`);
    lines.push(`  no_parcel = EXCLUDED.no_parcel,`);
    lines.push(`  prep_time_mins = EXCLUDED.prep_time_mins,`);
    lines.push(`  scoop_slots = EXCLUDED.scoop_slots,`);
    lines.push(`  scoop_options = EXCLUDED.scoop_options,`);
    lines.push(`  is_popular = EXCLUDED.is_popular,`);
    lines.push(`  is_weekend_only = EXCLUDED.is_weekend_only,`);
    lines.push(`  is_seasonal = EXCLUDED.is_seasonal,`);
    lines.push(`  display_order = EXCLUDED.display_order;`);

    (item.variants || []).forEach((variant, varIdx) => {
      totalVariants += 1;
      const vPricePaise = variant.price !== null && variant.price !== undefined
        ? Math.round(variant.price * 100)
        : null;
      const vParcelPaise = variant.parcelCharge !== undefined ? Math.round(variant.parcelCharge * 100) : null;

      lines.push(
        `INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)`
      );
      lines.push(
        `VALUES (${sqlStr(item.id)}, ${sqlStr(variant.label)}, ${sqlInt(vPricePaise)}, ${sqlStr(variant.priceLabel || null)}, ${sqlInt(vParcelPaise)}, ${sqlStr(variant.image || null)}, ${varIdx})`
      );
      lines.push(`ON CONFLICT (menu_item_id, label) DO UPDATE SET`);
      lines.push(`  price_paise = EXCLUDED.price_paise,`);
      lines.push(`  price_label = EXCLUDED.price_label,`);
      lines.push(`  parcel_charge_paise = EXCLUDED.parcel_charge_paise,`);
      lines.push(`  image_url = EXCLUDED.image_url,`);
      lines.push(`  display_order = EXCLUDED.display_order;`);

      if (Array.isArray(variant.addOns)) {
        variant.addOns.forEach((addon, addonIdx) => {
          totalAddons += 1;
          lines.push(
            `INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)`
          );
          lines.push(
            `SELECT ${sqlStr(addon.id)}, ${sqlStr(item.id)}, mv.id, ${sqlStr(addon.name)}, ${sqlInt(Math.round(addon.price * 100))}, ${addonIdx}`
          );
          lines.push(`FROM public.menu_variants mv WHERE mv.menu_item_id = ${sqlStr(item.id)} AND mv.label = ${sqlStr(variant.label)}`);
          lines.push(`ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;`);
        });
      }
    });

    if (Array.isArray(item.addOns)) {
      item.addOns.forEach((addon, addonIdx) => {
        totalAddons += 1;
        lines.push(
          `INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)`
        );
        lines.push(
          `VALUES (${sqlStr(addon.id)}, ${sqlStr(item.id)}, NULL, ${sqlStr(addon.name)}, ${sqlInt(Math.round(addon.price * 100))}, ${addonIdx})`
        );
        lines.push(`ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;`);
      });
    }
    lines.push('');
  });
});

lines.push('COMMIT;');
lines.push('');
lines.push(`-- Summary: ${MENU_CATEGORIES.length} categories, ${totalItems} menu items, ${totalVariants} variants, ${totalAddons} add-ons.`);

const outPath = path.join(rootDir, 'supabase', 'seed_menu.sql');
fs.writeFileSync(outPath, lines.join('\n'), 'utf8');
console.log(`Generated ${outPath}: ${MENU_CATEGORIES.length} categories, ${totalItems} items, ${totalVariants} variants, ${totalAddons} add-ons.`);
