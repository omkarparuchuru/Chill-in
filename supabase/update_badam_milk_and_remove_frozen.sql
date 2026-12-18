-- ============================================================================
-- Chill-In Tenali — Remove Frozen Items & Add Separate Badam Milk Menu
-- Safe & idempotent: run once in Supabase SQL Editor.
-- ============================================================================

BEGIN;

-- 1. Remove Frozen Items menu completely (variants cascade, then items, then category)
--    If any historical order referenced an item, its order_items snapshot is preserved
--    because order_items.menu_item_id uses ON DELETE SET NULL.
DELETE FROM public.menu_items WHERE category_id = 'frozen-items';
DELETE FROM public.categories WHERE id = 'frozen-items';

-- Clean up old temporary item id if previously inserted inside Shakes
DELETE FROM public.menu_items WHERE id = 'shake-badam-milk';

-- 2. Add Badam Milk as its own separate menu category (right after Shakes)
INSERT INTO public.categories (
  id, title, group_name, front_section_id, subtitle, badge,
  image_url, parcel_charge_paise, prep_time_label, waffle_bases,
  display_order, is_archived, is_paused
)
VALUES (
  'badam-milk',
  'Badam Milk',
  'Beverages',
  'badam-milk',
  'Fresh Homemade Almond Milk • Rich Kesar & Cardamom',
  'Homemade',
  '/images/items/badam-milk.jpg',
  1000,
  '5 to 10 mins',
  NULL,
  11,
  FALSE,
  FALSE
)
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  group_name = EXCLUDED.group_name,
  front_section_id = EXCLUDED.front_section_id,
  subtitle = EXCLUDED.subtitle,
  badge = EXCLUDED.badge,
  image_url = EXCLUDED.image_url,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  prep_time_label = EXCLUDED.prep_time_label,
  display_order = EXCLUDED.display_order,
  is_archived = FALSE,
  is_paused = FALSE;

-- 3. Add Homemade Badam Milk item (₹50/- = 5000 paise)
INSERT INTO public.menu_items (
  id, category_id, name, description, image_url,
  selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins,
  is_popular, is_weekend_only, is_seasonal, is_featured,
  display_order, is_archived, is_available
)
VALUES (
  'badam-milk-homemade',
  'badam-milk',
  'Homemade Badam Milk',
  'Rich homemade chilled almond milk slow-simmered with kesar, cardamom & crushed badam.',
  '/images/items/badam-milk.jpg',
  5000,
  1000,
  FALSE,
  5,
  TRUE,
  FALSE,
  FALSE,
  TRUE,
  0,
  FALSE,
  TRUE
)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  prep_time_mins = EXCLUDED.prep_time_mins,
  is_archived = FALSE,
  is_available = TRUE;

-- 4. Add Regular variant (₹50/- = 5000 paise)
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, display_order)
VALUES ('badam-milk-homemade', 'Regular', 5000, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise;

-- 5. Keep ordering consistent after Shakes (mocktails/fries-snacks/pizza-burger shift clean)
UPDATE public.categories SET display_order = 12 WHERE id = 'mocktails';
UPDATE public.categories SET display_order = 13 WHERE id = 'fries-snacks';
UPDATE public.categories SET display_order = 14 WHERE id = 'pizza-burger';

COMMIT;

-- Verify live result:
SELECT c.id, c.title, c.display_order, COUNT(m.id) AS items
FROM public.categories c
LEFT JOIN public.menu_items m ON m.category_id = c.id AND m.is_archived = FALSE
WHERE c.is_archived = FALSE
GROUP BY c.id, c.title, c.display_order
ORDER BY c.display_order;
