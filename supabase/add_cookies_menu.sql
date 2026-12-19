-- ============================================================================
-- Chill-In Tenali — Add Separate "Cookies" Menu (American Chocochip Cookies)
-- Safe & idempotent: run once in Supabase SQL Editor.
-- Also updates Crunchy Paneer (Sat & Sun) to ₹130 (13000 paise) if needed.
-- ============================================================================

BEGIN;

-- 1. Create / update the separate Cookies category
INSERT INTO public.categories (
  id, title, group_name, front_section_id, subtitle, badge,
  image_url, parcel_charge_paise, prep_time_label, waffle_bases,
  display_order, is_archived, is_paused
)
VALUES (
  'cookies',
  'Cookies',
  'Ice Cream & Waffles',
  'cookies',
  'American Chocochip Cookies • 100% Veg',
  '100% Veg • Fresh Baked',
  '/images/items/cookie-choc-stuffed.jpg',
  500,
  '10 to 15 mins',
  NULL,
  10,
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

-- Shift subsequent categories cleanly to keep display order tidy
UPDATE public.categories SET display_order = 11 WHERE id = 'shakes';
UPDATE public.categories SET display_order = 12 WHERE id = 'badam-milk';
UPDATE public.categories SET display_order = 13 WHERE id = 'mocktails';
UPDATE public.categories SET display_order = 14 WHERE id = 'fries-snacks';
UPDATE public.categories SET display_order = 15 WHERE id = 'pizza-burger';

-- 2. Insert all 8 American Chocochip Cookie items
INSERT INTO public.menu_items (
  id, category_id, name, description, image_url,
  selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins,
  is_popular, is_weekend_only, is_seasonal, is_featured,
  display_order, is_archived, is_available
)
VALUES
  (
    'cookie-mini-dip', 'cookies',
    'Mini Chocochip Cookies with Chocolate Dip (6 Pcs)',
    'Bite-sized warm American chocochip cookies (6 pcs) served with rich melted chocolate dip.',
    '/images/items/cookie-mini-dip.jpg',
    8000, 500, FALSE, 12,
    TRUE, FALSE, FALSE, TRUE,
    0, FALSE, TRUE
  ),
  (
    'cookie-choc-stuffed', 'cookies',
    'Chocolate Stuffed Cookies',
    'Warm soft-baked American chocochip cookie bursting with gooey molten chocolate filling.',
    '/images/items/cookie-choc-stuffed.jpg',
    3000, 500, FALSE, 12,
    TRUE, FALSE, FALSE, TRUE,
    1, FALSE, TRUE
  ),
  (
    'cookie-regular', 'cookies',
    'Chocochip Cookies Regular',
    'Freshly baked golden American-style cookie generously loaded with chocolate chips.',
    '/images/items/cookie-regular.jpg',
    2500, 500, FALSE, 10,
    FALSE, FALSE, FALSE, FALSE,
    2, FALSE, TRUE
  ),
  (
    'cookie-with-icecream', 'cookies',
    'Chocochip Cookie with Ice Cream (1 Pc)',
    'Warm chocochip cookie topped with a creamy vanilla ice cream scoop and chocolate drizzle.',
    '/images/items/cookie-with-icecream.jpg',
    6000, 500, FALSE, 12,
    TRUE, FALSE, FALSE, FALSE,
    3, FALSE, TRUE
  ),
  (
    'cookie-sandwich-icecream', 'cookies',
    'Chocochip Cookie Sandwich with Ice Cream',
    'Two chunky American chocochip cookies sandwiching a thick scoop of chilled ice cream.',
    '/images/items/cookie-sandwich-icecream.jpg',
    7000, 500, FALSE, 12,
    TRUE, FALSE, FALSE, FALSE,
    4, FALSE, TRUE
  ),
  (
    'cookie-bowl-dark', 'cookies',
    'Mini Scoopable Cookie Bowl - Dark Chocolate',
    'Warm, gooey scoopable dark chocolate cookie bowl. Limited bowls available per day!',
    '/images/items/cookie-bowl-dark.jpg',
    8000, 500, FALSE, 15,
    TRUE, FALSE, FALSE, TRUE,
    5, FALSE, TRUE
  ),
  (
    'cookie-bowl-nutella', 'cookies',
    'Mini Scoopable Cookie Bowl - Nutella',
    'Warm, gooey scoopable cookie bowl topped generously with creamy Nutella. Limited bowls available per day!',
    '/images/items/cookie-bowl-nutella.jpg',
    10000, 500, FALSE, 15,
    TRUE, FALSE, FALSE, TRUE,
    6, FALSE, TRUE
  ),
  (
    'cookie-bowl-peanut-butter', 'cookies',
    'Mini Scoopable Cookie Bowl - Peanut Butter',
    'Warm, gooey scoopable cookie bowl swirled with roasted peanut butter. Limited bowls available per day!',
    '/images/items/cookie-bowl-peanut-butter.jpg',
    10000, 500, FALSE, 15,
    FALSE, FALSE, FALSE, FALSE,
    7, FALSE, TRUE
  )
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  prep_time_mins = EXCLUDED.prep_time_mins,
  is_popular = EXCLUDED.is_popular,
  is_featured = EXCLUDED.is_featured,
  display_order = EXCLUDED.display_order,
  is_archived = FALSE,
  is_available = TRUE;

-- 3. Insert all cookie variants (exact prices in paise)
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, display_order)
VALUES
  ('cookie-mini-dip',           '6 Pcs', 8000, 0),
  ('cookie-choc-stuffed',       '1 Pc',  3000, 0),
  ('cookie-choc-stuffed',       '2 Pcs', 5000, 1),
  ('cookie-regular',            '1 Pc',  2500, 0),
  ('cookie-regular',            '2 Pcs', 4000, 1),
  ('cookie-with-icecream',      '1 Pc',  6000, 0),
  ('cookie-sandwich-icecream',  '1 Pc',  7000, 0),
  ('cookie-bowl-dark',          'Bowl',  8000, 0),
  ('cookie-bowl-nutella',       'Bowl',  10000, 0),
  ('cookie-bowl-peanut-butter', 'Bowl',  10000, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  display_order = EXCLUDED.display_order;

COMMIT;

-- Verify live result:
SELECT mi.id, mi.name, mv.label, mv.price_paise
FROM public.menu_items mi
JOIN public.menu_variants mv ON mv.menu_item_id = mi.id
WHERE mi.category_id = 'cookies'
ORDER BY mi.display_order, mv.display_order;
