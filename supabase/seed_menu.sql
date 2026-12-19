-- ============================================================================
-- Chill-In Tenali — Idempotent Menu Migration SQL
-- Generated from src/data/menuData.js
-- Safe to run multiple times: uses ON CONFLICT upserts (no duplicates).
-- Currency: INR stored in integer paise (₹1 = 100 paise).
-- ============================================================================

BEGIN;

-- Category: Combo Ice Cream Rolls (8 items)
INSERT INTO public.categories (id, title, group_name, front_section_id, subtitle, badge, image_url, parcel_charge_paise, prep_time_label, waffle_bases, display_order)
VALUES ('combo-rolls', 'Combo Ice Cream Rolls', 'Ice Cream Rolls', 'ice-cream-rolls', 'Made with Milk • Signature Mixes', 'Best Sellers', '/images/cat-combo-rolls.jpg', 500, '15 to 20 mins', NULL, 0)
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  group_name = EXCLUDED.group_name,
  front_section_id = EXCLUDED.front_section_id,
  subtitle = EXCLUDED.subtitle,
  badge = EXCLUDED.badge,
  image_url = EXCLUDED.image_url,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  prep_time_label = EXCLUDED.prep_time_label,
  waffle_bases = EXCLUDED.waffle_bases,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('combo-oreo-gems', 'combo-rolls', 'Oreo Gems Ice Cream Rolls', NULL, 'Crunchy Oreo cookies rolled in creamy milk ice cream and topped with colourful Gems.', '/images/cat-combo-rolls.jpg', 12000, 500, FALSE, 15, NULL, NULL, TRUE, FALSE, FALSE, TRUE, 0)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('combo-oreo-gems', 'Standard', 12000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('combo-nutella-banana', 'combo-rolls', 'Nutella Banana Ice Cream Rolls', NULL, 'Rich hazelnut Nutella swirled with ripe banana slices on the cold stone.', '/images/items/nutella-rolls-real.jpg', 12000, 500, FALSE, 15, NULL, NULL, TRUE, FALSE, FALSE, TRUE, 1)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('combo-nutella-banana', 'Standard', 12000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('combo-pb-banana', 'combo-rolls', 'Peanut Butter Banana Ice Cream Rolls', NULL, 'Creamy roasted peanut butter paired with fresh sweet banana rolls.', '/images/cat-chocolate-rolls.jpg', 12000, 500, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 2)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('combo-pb-banana', 'Standard', 12000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('combo-caramel-banana', 'combo-rolls', 'Caramel Banana Ice Cream Rolls', NULL, 'Velvety salted caramel ribboned through fresh banana ice cream rolls.', '/images/items/caramel-banana.jpg', 12000, 500, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 3)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('combo-caramel-banana', 'Standard', 12000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('combo-nutella-brownie', 'combo-rolls', 'Nutella Brownie Ice Cream Rolls', NULL, 'Warm fudgy chocolate brownie chunks blended with pure Nutella.', '/images/items/combo-nutella-brownie.jpg', 12000, 500, FALSE, 15, NULL, NULL, TRUE, FALSE, FALSE, TRUE, 4)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('combo-nutella-brownie', 'Standard', 12000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('combo-nutella-kalakand', 'combo-rolls', 'Nutella Kalakand Ice Cream Rolls', NULL, 'Signature fusion of traditional Indian milk kalakand and luscious Nutella.', '/images/cat-sweet-dryfruit-rolls.jpg', 12000, 500, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 5)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('combo-nutella-kalakand', 'Standard', 12000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('combo-nutella-kitkat', 'combo-rolls', 'Nutella Kit-kat Ice Cream Rolls', NULL, 'Crispy wafer Kit-Kat fingers crushed and rolled with creamy Nutella.', '/images/items/combo-nutella-kitkat.jpg', 12000, 500, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 6)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('combo-nutella-kitkat', 'Standard', 12000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('combo-brownie-kitkat', 'combo-rolls', 'Brownie Kit-kat Ice Cream Rolls', NULL, 'Double-texture indulgence combining fudgy brownie and crunchy Kit-Kat.', '/images/items/combo-brownie-kitkat.jpg', 12000, 500, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 7)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('combo-brownie-kitkat', 'Standard', 12000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

-- Category: Chocolate Ice Cream Rolls (11 items)
INSERT INTO public.categories (id, title, group_name, front_section_id, subtitle, badge, image_url, parcel_charge_paise, prep_time_label, waffle_bases, display_order)
VALUES ('chocolate-rolls', 'Chocolate Ice Cream Rolls', 'Ice Cream Rolls', 'ice-cream-rolls', 'Thailand Ice Cream Rolls • Made with Milk', 'Fan Favourite', '/images/cat-chocolate-rolls.jpg', 500, '15 to 20 mins', NULL, 1)
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  group_name = EXCLUDED.group_name,
  front_section_id = EXCLUDED.front_section_id,
  subtitle = EXCLUDED.subtitle,
  badge = EXCLUDED.badge,
  image_url = EXCLUDED.image_url,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  prep_time_label = EXCLUDED.prep_time_label,
  waffle_bases = EXCLUDED.waffle_bases,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('choc-gems', 'chocolate-rolls', 'Gems', NULL, 'Playful milk ice cream rolls studded with crunchy colourful chocolate Gems.', '/images/items/gems.jpg', 6000, 500, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 0)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('choc-gems', 'Small', 6000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('choc-gems', 'Large', 10000, NULL, NULL, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('choc-munch', 'chocolate-rolls', 'Munch', NULL, 'Light crisp wafer chocolate bar chopped into silky milk ice cream rolls.', '/images/items/munch.jpg', 6000, 500, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 1)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('choc-munch', 'Small', 6000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('choc-munch', 'Large', 10000, NULL, NULL, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('choc-5star', 'chocolate-rolls', '5-Star', NULL, 'Chewy caramel and nougat 5-Star chocolate blended into creamy rolls.', '/images/items/5-star.jpg', 6000, 500, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 2)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('choc-5star', 'Small', 6000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('choc-5star', 'Large', 10000, NULL, NULL, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('choc-kitkat', 'chocolate-rolls', 'Kit-Kat', NULL, 'Crispy wafer crunch in every spiral, finished with chocolate drizzle.', '/images/items/kitkat.jpg', 7000, 500, FALSE, 15, NULL, NULL, TRUE, FALSE, FALSE, TRUE, 3)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('choc-kitkat', 'Small', 7000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('choc-kitkat', 'Large', 11000, NULL, NULL, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('choc-snickers', 'chocolate-rolls', 'Snickers', NULL, 'Roasted peanuts, caramel, and nougat folded into chilled milk rolls.', '/images/items/snickers.jpg', 7000, 500, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 4)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('choc-snickers', 'Small', 7000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('choc-snickers', 'Large', 11000, NULL, NULL, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('choc-dairy-milk', 'chocolate-rolls', 'Dairy Milk', NULL, 'Classic smooth Cadbury Dairy Milk melted and rolled fresh.', '/images/items/dairy-milk.jpg', 7000, 500, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 5)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('choc-dairy-milk', 'Small', 7000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('choc-dairy-milk', 'Large', 11000, NULL, NULL, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('choc-peanut-butter', 'chocolate-rolls', 'Peanut Butter', NULL, 'Nutty, velvety peanut butter churned into rich cold-stone rolls.', '/images/items/peanut-butter.jpg', 8000, 500, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 6)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('choc-peanut-butter', 'Small', 8000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('choc-peanut-butter', 'Large', 12000, NULL, NULL, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('choc-choco-chips', 'chocolate-rolls', 'Choco Chips', NULL, 'Generous dark chocolate chips layered inside smooth milk rolls.', '/images/frozen-choco-chips.jpg', 8000, 500, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 7)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('choc-choco-chips', 'Small', 8000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('choc-choco-chips', 'Large', 12000, NULL, NULL, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('choc-brownie', 'chocolate-rolls', 'Choco-Brownie', NULL, 'Decadent fudge brownie bits rolled into deep cocoa cream.', '/images/items/choc-brownie-roll.jpg', 8000, 500, FALSE, 15, NULL, NULL, TRUE, FALSE, FALSE, TRUE, 8)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('choc-brownie', 'Small', 8000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('choc-brownie', 'Large', 12000, NULL, NULL, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('choc-nutella', 'chocolate-rolls', 'Nutella', NULL, 'Pure roasted hazelnut cocoa spread swirled into velvety ice cream rolls.', '/images/items/nutella-rolls-real.jpg', 10000, 500, FALSE, 15, NULL, NULL, TRUE, FALSE, FALSE, TRUE, 9)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('choc-nutella', 'Small', 10000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('choc-nutella', 'Large', 15000, NULL, NULL, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('choc-lotus-biscoff', 'chocolate-rolls', 'Lotus Biscoff', NULL, 'Caramelized Belgian Biscoff biscuit spread rolled into creamy perfection.', '/images/items/lotus-biscoff.jpg', 8000, 500, FALSE, 15, NULL, NULL, TRUE, FALSE, FALSE, TRUE, 10)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('choc-lotus-biscoff', 'Small', 8000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('choc-lotus-biscoff', 'Large', 12000, NULL, NULL, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

-- Category: Biscuit Ice Cream Rolls (4 items)
INSERT INTO public.categories (id, title, group_name, front_section_id, subtitle, badge, image_url, parcel_charge_paise, prep_time_label, waffle_bases, display_order)
VALUES ('biscuit-rolls', 'Biscuit Ice Cream Rolls', 'Ice Cream Rolls', 'ice-cream-rolls', 'Thailand Ice Cream Rolls • Made with Milk', 'Crispy & Creamy', '/images/cat-biscuit-rolls.jpg', 500, '15 to 20 mins', NULL, 2)
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  group_name = EXCLUDED.group_name,
  front_section_id = EXCLUDED.front_section_id,
  subtitle = EXCLUDED.subtitle,
  badge = EXCLUDED.badge,
  image_url = EXCLUDED.image_url,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  prep_time_label = EXCLUDED.prep_time_label,
  waffle_bases = EXCLUDED.waffle_bases,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('biscuit-oreo', 'biscuit-rolls', 'Oreo', NULL, 'Classic cookies & cream rolled fresh with whole crushed Oreo biscuits.', '/images/items/oreo.jpg', 6000, 500, FALSE, 15, NULL, NULL, TRUE, FALSE, FALSE, TRUE, 0)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('biscuit-oreo', 'Small', 6000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('biscuit-oreo', 'Large', 10000, NULL, NULL, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('biscuit-dark-fantasy', 'biscuit-rolls', 'Dark Fantasy', NULL, 'Molten choco-filled Dark Fantasy cookies smashed into creamy milk rolls.', '/images/items/dark-fantasy.jpg', 6000, 500, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 1)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('biscuit-dark-fantasy', 'Small', 6000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('biscuit-dark-fantasy', 'Large', 10000, NULL, NULL, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('biscuit-bourbon', 'biscuit-rolls', 'Bourbon', NULL, 'Rich chocolate Bourbon biscuits rolled with sugar-crystal crunch.', '/images/cat-biscuit-rolls.jpg', 6000, 500, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 2)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('biscuit-bourbon', 'Small', 6000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('biscuit-bourbon', 'Large', 10000, NULL, NULL, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('biscuit-hide-seek', 'biscuit-rolls', 'Hide & Seek', NULL, 'Choco-chip loaded Hide & Seek biscuits turned into frosty rolls.', '/images/items/hide-seek.jpg', 6000, 500, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 3)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('biscuit-hide-seek', 'Small', 6000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('biscuit-hide-seek', 'Large', 10000, NULL, NULL, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

-- Category: Fruit Ice Cream Rolls (16 items)
INSERT INTO public.categories (id, title, group_name, front_section_id, subtitle, badge, image_url, parcel_charge_paise, prep_time_label, waffle_bases, display_order)
VALUES ('fruit-rolls', 'Fruit Ice Cream Rolls', 'Ice Cream Rolls', 'ice-cream-rolls', 'Made with Milk • Choose Fresh Fruit or Fruit Crush', 'Fresh & Natural', '/images/cat-fruit-rolls.jpg', 500, '15 to 20 mins', NULL, 3)
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  group_name = EXCLUDED.group_name,
  front_section_id = EXCLUDED.front_section_id,
  subtitle = EXCLUDED.subtitle,
  badge = EXCLUDED.badge,
  image_url = EXCLUDED.image_url,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  prep_time_label = EXCLUDED.prep_time_label,
  waffle_bases = EXCLUDED.waffle_bases,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('fruit-kiwi', 'fruit-rolls', 'Kiwi (Fruit / Crush)', NULL, 'Tangy green kiwi chopped or crushed on the icy pan with fresh milk.', '/images/items/kiwi.jpg', 9000, 500, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 0)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('fruit-kiwi', 'Small • Fruit', 9000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('fruit-kiwi', 'Small • Crush', 7000, NULL, NULL, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('fruit-kiwi', 'Large • Fruit', 12000, NULL, NULL, NULL, 2)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('fruit-kiwi', 'Large • Crush', 10000, NULL, NULL, NULL, 3)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('fruit-pineapple', 'fruit-rolls', 'Pineapple (Fruit / Crush)', NULL, 'Bright tropical pineapple rolled into refreshing milk ice cream.', '/images/items/pineapple.jpg', 9000, 500, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 1)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('fruit-pineapple', 'Small • Fruit', 9000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('fruit-pineapple', 'Small • Crush', 7000, NULL, NULL, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('fruit-pineapple', 'Large • Fruit', 12000, NULL, NULL, NULL, 2)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('fruit-pineapple', 'Large • Crush', 10000, NULL, NULL, NULL, 3)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('fruit-orange', 'fruit-rolls', 'Orange (Fruit / Crush)', NULL, 'Zesty citrus orange sweetness spun into creamy ice cream rolls.', '/images/items/orange.jpg', 9000, 500, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 2)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('fruit-orange', 'Small • Fruit', 9000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('fruit-orange', 'Small • Crush', 7000, NULL, NULL, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('fruit-orange', 'Large • Fruit', 12000, NULL, NULL, NULL, 2)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('fruit-orange', 'Large • Crush', 10000, NULL, NULL, NULL, 3)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('fruit-apple', 'fruit-rolls', 'Apple', NULL, 'Crisp sweet apple diced and rolled fresh with creamy milk.', '/images/items/apple.jpg', 9000, 500, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 3)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('fruit-apple', 'Small', 9000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('fruit-apple', 'Large', 12000, NULL, NULL, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('fruit-guava', 'fruit-rolls', 'Guava (Fruit / Crush)', NULL, 'Fragrant tropical guava with its unmistakable sweet-tart aroma.', '/images/items/guava.jpg', 9000, 500, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 4)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('fruit-guava', 'Small • Fruit', 9000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('fruit-guava', 'Small • Crush', 7000, NULL, NULL, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('fruit-guava', 'Large • Fruit', 12000, NULL, NULL, NULL, 2)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('fruit-guava', 'Large • Crush', 10000, NULL, NULL, NULL, 3)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('fruit-grapes', 'fruit-rolls', 'Grapes (Fruit / Crush)', NULL, 'Juicy grapes blended smooth into cool, vibrant ice cream rolls.', '/images/items/grapes.jpg', 9000, 500, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 5)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('fruit-grapes', 'Small • Fruit', 9000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('fruit-grapes', 'Small • Crush', 7000, NULL, NULL, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('fruit-grapes', 'Large • Fruit', 12000, NULL, NULL, NULL, 2)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('fruit-grapes', 'Large • Crush', 10000, NULL, NULL, NULL, 3)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('fruit-banana', 'fruit-rolls', 'Banana', NULL, 'Naturally sweet ripe banana whipped into silky cold-stone rolls.', '/images/items/banana.jpg', 9000, 500, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 6)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('fruit-banana', 'Small', 9000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('fruit-banana', 'Large', 12000, NULL, NULL, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('fruit-watermelon', 'fruit-rolls', 'Watermelon (Fruit / Crush)', NULL, 'Cool summer watermelon spun into light, refreshing rolls.', '/images/items/watermelon.jpg', 9000, 500, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 7)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('fruit-watermelon', 'Small • Fruit', 9000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('fruit-watermelon', 'Small • Crush', 7000, NULL, NULL, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('fruit-watermelon', 'Large • Fruit', 12000, NULL, NULL, NULL, 2)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('fruit-watermelon', 'Large • Crush', 10000, NULL, NULL, NULL, 3)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('fruit-mango', 'fruit-rolls', 'Mango (Fruit / Crush)', NULL, 'Luscious golden mango rolled fresh into tropical milk spirals.', '/images/items/mango.jpg', 9000, 500, FALSE, 15, NULL, NULL, TRUE, FALSE, FALSE, TRUE, 8)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('fruit-mango', 'Small • Fruit', 9000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('fruit-mango', 'Small • Crush', 7000, NULL, NULL, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('fruit-mango', 'Large • Fruit', 12000, NULL, NULL, NULL, 2)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('fruit-mango', 'Large • Crush', 10000, NULL, NULL, NULL, 3)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('fruit-strawberry', 'fruit-rolls', 'Strawberry (Fruit / Crush)', NULL, 'Vibrant pink strawberry rolls bursting with berry sweetness.', '/images/items/strawberry.jpg', 9000, 500, FALSE, 15, NULL, NULL, TRUE, FALSE, FALSE, TRUE, 9)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('fruit-strawberry', 'Small • Fruit', 9000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('fruit-strawberry', 'Small • Crush', 7000, NULL, NULL, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('fruit-strawberry', 'Large • Fruit', 12000, NULL, NULL, NULL, 2)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('fruit-strawberry', 'Large • Crush', 10000, NULL, NULL, NULL, 3)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('fruit-dragon-fruit', 'fruit-rolls', 'Dragon Fruit (Seasonal)', NULL, 'Exotic seasonal dragon fruit rolled into striking speckled spirals.', '/images/items/dragon-fruit.jpg', 9000, 500, FALSE, 15, NULL, NULL, FALSE, FALSE, TRUE, FALSE, 10)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('fruit-dragon-fruit', 'Small', 9000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('fruit-dragon-fruit', 'Large', 12000, NULL, NULL, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('fruit-jack-fruit', 'fruit-rolls', 'Jack Fruit (Fruit / Crush)', NULL, 'Sweet aromatic jackfruit crafted into a unique regional delight.', '/images/items/jackfruit.jpg', 9000, 500, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 11)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('fruit-jack-fruit', 'Small • Fruit', 9000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('fruit-jack-fruit', 'Small • Crush', 7000, NULL, NULL, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('fruit-jack-fruit', 'Large • Fruit', 12000, NULL, NULL, NULL, 2)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('fruit-jack-fruit', 'Large • Crush', 10000, NULL, NULL, NULL, 3)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('fruit-sapota', 'fruit-rolls', 'Sapota (Fruit / Crush)', NULL, 'Caramel-sweet chikoo (sapota) blended seamlessly with milk.', '/images/items/sapota.jpg', 9000, 500, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 12)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('fruit-sapota', 'Small • Fruit', 9000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('fruit-sapota', 'Small • Crush', 7000, NULL, NULL, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('fruit-sapota', 'Large • Fruit', 12000, NULL, NULL, NULL, 2)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('fruit-sapota', 'Large • Crush', 10000, NULL, NULL, NULL, 3)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('fruit-blueberry', 'fruit-rolls', 'Blue Berry (Fruit / Crush)', NULL, 'Antioxidant-rich plump blueberries rolled into deep violet ribbons.', '/images/items/blueberry.jpg', 13000, 500, FALSE, 15, NULL, NULL, TRUE, FALSE, FALSE, TRUE, 13)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('fruit-blueberry', 'Small • Fruit', 13000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('fruit-blueberry', 'Small • Crush', 8000, NULL, NULL, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('fruit-blueberry', 'Large • Fruit', 20000, NULL, NULL, NULL, 2)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('fruit-blueberry', 'Large • Crush', 11000, NULL, NULL, NULL, 3)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('fruit-neredu-pandu', 'fruit-rolls', 'Neredu Pandu (Fruit / Crush)', NULL, 'Authentic jamun (Neredu Pandu) with a delightful sweet-tangy punch.', '/images/items/neredu-pandu.jpg', 9000, 500, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 14)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('fruit-neredu-pandu', 'Small • Fruit', 9000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('fruit-neredu-pandu', 'Small • Crush', 7000, NULL, NULL, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('fruit-neredu-pandu', 'Large • Fruit', 12000, NULL, NULL, NULL, 2)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('fruit-neredu-pandu', 'Large • Crush', 10000, NULL, NULL, NULL, 3)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('fruit-sithafal', 'fruit-rolls', 'Sithafal (Fruit / Crush)', NULL, 'Creamy custard apple (Sithafal) hand-rolled into rich velvety swirls.', '/images/items/sithafal.jpg', 10000, 500, FALSE, 15, NULL, NULL, TRUE, FALSE, FALSE, TRUE, 15)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('fruit-sithafal', 'Small • Fruit', 10000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('fruit-sithafal', 'Small • Crush', 8000, NULL, NULL, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('fruit-sithafal', 'Large • Fruit', 15000, NULL, NULL, NULL, 2)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('fruit-sithafal', 'Large • Crush', 11000, NULL, NULL, NULL, 3)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

-- Category: Sweet Ice Cream Rolls (3 items)
INSERT INTO public.categories (id, title, group_name, front_section_id, subtitle, badge, image_url, parcel_charge_paise, prep_time_label, waffle_bases, display_order)
VALUES ('sweet-rolls', 'Sweet Ice Cream Rolls', 'Ice Cream Rolls', 'ice-cream-rolls', 'Made with Milk • Classic Indian Mithai Fusion', 'Desi Mithai', '/images/cat-sweet-dryfruit-rolls.jpg', 500, '15 to 20 mins', NULL, 4)
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  group_name = EXCLUDED.group_name,
  front_section_id = EXCLUDED.front_section_id,
  subtitle = EXCLUDED.subtitle,
  badge = EXCLUDED.badge,
  image_url = EXCLUDED.image_url,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  prep_time_label = EXCLUDED.prep_time_label,
  waffle_bases = EXCLUDED.waffle_bases,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('sweet-kalakand', 'sweet-rolls', 'Kalakand', NULL, 'Granular caramelized milk-cake Kalakand mashed into silky ice cream rolls.', '/images/items/kalakand.jpg', 7000, 500, FALSE, 15, NULL, NULL, TRUE, FALSE, FALSE, TRUE, 0)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('sweet-kalakand', 'Small', 7000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('sweet-kalakand', 'Large', 11000, NULL, NULL, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('sweet-gulab-jam', 'sweet-rolls', 'Gulab Jam', NULL, 'Warm syrup-soaked gulab jamun folded into chilled creamy rolls.', '/images/items/gulab-jamun.jpg', 7000, 500, FALSE, 15, NULL, NULL, TRUE, FALSE, FALSE, TRUE, 1)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('sweet-gulab-jam', 'Small', 7000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('sweet-gulab-jam', 'Large', 11000, NULL, NULL, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('sweet-rasgulla', 'sweet-rolls', 'Rasgulla', NULL, 'Soft spongy rasgulla delicately blended into sweet milk ice cream rolls.', '/images/items/rasgulla.jpg', 7000, 500, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 2)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('sweet-rasgulla', 'Small', 7000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('sweet-rasgulla', 'Large', 11000, NULL, NULL, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

-- Category: Dry Fruit Ice Cream Rolls (6 items)
INSERT INTO public.categories (id, title, group_name, front_section_id, subtitle, badge, image_url, parcel_charge_paise, prep_time_label, waffle_bases, display_order)
VALUES ('dry-fruit-rolls', 'Dry Fruit Ice Cream Rolls', 'Ice Cream Rolls', 'ice-cream-rolls', 'Made with Milk • Rich Roasted Nuts & Dates', 'Royal Nuts', '/images/cat-sweet-dryfruit-rolls.jpg', 500, '15 to 20 mins', NULL, 5)
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  group_name = EXCLUDED.group_name,
  front_section_id = EXCLUDED.front_section_id,
  subtitle = EXCLUDED.subtitle,
  badge = EXCLUDED.badge,
  image_url = EXCLUDED.image_url,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  prep_time_label = EXCLUDED.prep_time_label,
  waffle_bases = EXCLUDED.waffle_bases,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('dry-cashew', 'dry-fruit-rolls', 'Cashew Nuts', NULL, 'Crunchy golden cashew nuts chopped and rolled in creamy milk base.', '/images/items/cashew.jpg', 10000, 500, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 0)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('dry-cashew', 'Small', 10000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('dry-cashew', 'Large', 13000, NULL, NULL, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('dry-kissmiss', 'dry-fruit-rolls', 'Kiss Miss', NULL, 'Sweet plump golden raisins (kishmish) folded into chilled spirals.', '/images/items/raisins.jpg', 10000, 500, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 1)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('dry-kissmiss', 'Small', 10000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('dry-kissmiss', 'Large', 13000, NULL, NULL, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('dry-badham', 'dry-fruit-rolls', 'Badham', NULL, 'Slivered roasted almonds blended for a nutty, aromatic crunch.', '/images/items/almonds.jpg', 10000, 500, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 2)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('dry-badham', 'Small', 10000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('dry-badham', 'Large', 13000, NULL, NULL, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('dry-pista', 'dry-fruit-rolls', 'Pista', NULL, 'Fragrant green pistachios crushed on the freezing plate.', '/images/items/pistachio.jpg', 10000, 500, FALSE, 15, NULL, NULL, TRUE, FALSE, FALSE, TRUE, 3)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('dry-pista', 'Small', 10000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('dry-pista', 'Large', 13000, NULL, NULL, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('dry-dates', 'dry-fruit-rolls', 'Dates', NULL, 'Naturally sweet soft dates rolled into rich caramel-toned cream.', '/images/items/dates.jpg', 9000, 500, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 4)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('dry-dates', 'Small', 9000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('dry-dates', 'Large', 12000, NULL, NULL, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('dry-mixed', 'dry-fruit-rolls', 'Mixed Dry Fruits', NULL, 'A royal medley of cashews, almonds, pistachios, raisins, and dates.', '/images/items/mixed-dry-fruits.jpg', 14000, 500, FALSE, 15, NULL, NULL, TRUE, FALSE, FALSE, TRUE, 5)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('dry-mixed', 'Large', 14000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

-- Category: Chill-In Special Ice Cream Rolls (3 items)
INSERT INTO public.categories (id, title, group_name, front_section_id, subtitle, badge, image_url, parcel_charge_paise, prep_time_label, waffle_bases, display_order)
VALUES ('special-rolls', 'Chill-In Special Ice Cream Rolls', 'Ice Cream Rolls', 'ice-cream-rolls', 'Made with Milk • House Signatures', 'House Special', '/images/hero-rolls.jpg', 500, '15 to 20 mins', NULL, 6)
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  group_name = EXCLUDED.group_name,
  front_section_id = EXCLUDED.front_section_id,
  subtitle = EXCLUDED.subtitle,
  badge = EXCLUDED.badge,
  image_url = EXCLUDED.image_url,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  prep_time_label = EXCLUDED.prep_time_label,
  waffle_bases = EXCLUDED.waffle_bases,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('spec-red-chilli', 'special-rolls', 'Red Chilli (Seasonal)', NULL, 'Bold sweet-and-spicy seasonal signature for adventurous palates.', '/images/items/red-chilli.jpg', 6000, 500, FALSE, 15, NULL, NULL, FALSE, FALSE, TRUE, FALSE, 0)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('spec-red-chilli', 'Small', 6000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('spec-red-chilli', 'Large', 9000, NULL, NULL, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('spec-boost', 'special-rolls', 'Boost', NULL, 'Nostalgic chocolaty Boost malt whipped into frosty milk rolls.', '/images/items/boost-malt.jpg', 7000, 500, FALSE, 15, NULL, NULL, TRUE, FALSE, FALSE, TRUE, 1)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('spec-boost', 'Small', 7000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('spec-boost', 'Large', 11000, NULL, NULL, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('spec-horlicks', 'special-rolls', 'Horlicks', NULL, 'Classic creamy Horlicks malt folded into smooth cold-stone rolls.', '/images/items/horlicks-malt.jpg', 7000, 500, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 2)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('spec-horlicks', 'Small', 7000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('spec-horlicks', 'Large', 11000, NULL, NULL, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

-- Category: Scoops Menu (9 items)
INSERT INTO public.categories (id, title, group_name, front_section_id, subtitle, badge, image_url, parcel_charge_paise, prep_time_label, waffle_bases, display_order)
VALUES ('scoops', 'Scoops Menu', 'Ice Cream & Waffles', 'scoops', 'Classic Single, Double & Triple Scoops • Pick Your Own Flavours', 'Classic Scoops', '/images/scoops-user.jpg', 500, '15 to 20 mins', NULL, 7)
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  group_name = EXCLUDED.group_name,
  front_section_id = EXCLUDED.front_section_id,
  subtitle = EXCLUDED.subtitle,
  badge = EXCLUDED.badge,
  image_url = EXCLUDED.image_url,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  prep_time_label = EXCLUDED.prep_time_label,
  waffle_bases = EXCLUDED.waffle_bases,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('scoop-vanilla', 'scoops', 'Vanilla', NULL, 'Smooth, fragrant classic vanilla bean scoop.', '/images/items/scoop-vanilla.jpg', 6000, 500, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 0)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('scoop-vanilla', 'Single Scoop', 6000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('scoop-chocolate', 'scoops', 'Chocolate', NULL, 'Deep, velvety rich cocoa ice cream scoop.', '/images/items/scoop-chocolate.jpg', 7000, 500, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 1)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('scoop-chocolate', 'Single Scoop', 7000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('scoop-butter-scotch', 'scoops', 'Butter Scotch', NULL, 'Creamy butterscotch loaded with crunchy golden praline bits.', '/images/items/scoop-butterscotch.jpg', 7000, 500, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 2)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('scoop-butter-scotch', 'Single Scoop', 7000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('scoop-mango', 'scoops', 'Mango', NULL, 'Lush tropical mango ice cream scoop.', '/images/items/scoop-mango.jpg', 7000, 500, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 3)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('scoop-mango', 'Single Scoop', 7000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('scoop-black-currant', 'scoops', 'Black Currant', NULL, 'Fruity black currant ice cream studded with tangy berries.', '/images/items/scoop-blackcurrant.jpg', 7000, 500, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 4)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('scoop-black-currant', 'Single Scoop', 7000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('scoop-strawberry', 'scoops', 'Strawberry', NULL, 'Sweet pastel pink strawberry ice cream scoop.', '/images/items/scoop-strawberry.jpg', 6000, 500, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 5)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('scoop-strawberry', 'Single Scoop', 6000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('scoop-pista', 'scoops', 'Pista', NULL, 'Nutty green pistachio scoop topped with delicate nut slivers.', '/images/items/scoop-pista.jpg', 7000, 500, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 6)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('scoop-pista', 'Single Scoop', 7000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('scoop-double', 'scoops', 'Double Scoop (Any Flavour)', NULL, 'Pick any 2 flavours from Vanilla, Chocolate, Butter Scotch, Mango, Black Currant, Strawberry, or Pista.', '/images/scoops-user.jpg', 10000, 500, FALSE, 15, 2, ARRAY['Vanilla', 'Chocolate', 'Butter Scotch', 'Mango', 'Black Currant', 'Strawberry', 'Pista']::text[], TRUE, FALSE, FALSE, TRUE, 7)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('scoop-double', 'Double Scoop', 10000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('scoop-triple', 'scoops', 'Triple Scoop (Any Flavour)', NULL, 'Mix and match any 3 scoop flavours in one generous bowl.', '/images/scoops-user.jpg', 14000, 500, FALSE, 15, 3, ARRAY['Vanilla', 'Chocolate', 'Butter Scotch', 'Mango', 'Black Currant', 'Strawberry', 'Pista']::text[], TRUE, FALSE, FALSE, TRUE, 8)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('scoop-triple', 'Triple Scoop', 14000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

-- Category: Stick Waffles (14 items)
INSERT INTO public.categories (id, title, group_name, front_section_id, subtitle, badge, image_url, parcel_charge_paise, prep_time_label, waffle_bases, display_order)
VALUES ('stick-waffles', 'Stick Waffles', 'Ice Cream & Waffles', 'stick-waffles', 'Choose Waffle Base (Vanilla / Chocolate) & Chocolate Dip (Dark / Milk / White, except Plain)', 'Warm & Crispy', '/images/waffle-conical.jpg', 500, '15 to 20 mins', ARRAY['Vanilla', 'Chocolate']::text[], 8)
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  group_name = EXCLUDED.group_name,
  front_section_id = EXCLUDED.front_section_id,
  subtitle = EXCLUDED.subtitle,
  badge = EXCLUDED.badge,
  image_url = EXCLUDED.image_url,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  prep_time_label = EXCLUDED.prep_time_label,
  waffle_bases = EXCLUDED.waffle_bases,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('waffle-plain-dark', 'stick-waffles', 'Plain Dark Chocolate', NULL, 'Crisp freshly baked stick waffle glazed in rich dark chocolate.', '/images/waffle-conical.jpg', 8000, 500, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 0)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('waffle-plain-dark', 'Conical Waffle', 8000, NULL, NULL, '/images/waffle-conical.jpg', 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('waffle-plain-dark', 'Mini Waffle Popsicle', 5000, NULL, NULL, '/images/waffle-mini-popsicle.jpg', 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
VALUES ('extra-chocolate', 'waffle-plain-dark', NULL, 'Extra Chocolate', 1000, 0)
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('waffle-plain-milk', 'stick-waffles', 'Plain Milk Chocolate', NULL, 'Warm waffle dipped in silky smooth classic milk chocolate.', '/images/waffle-conical.jpg', 9000, 500, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 1)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('waffle-plain-milk', 'Conical Waffle', 9000, NULL, NULL, '/images/waffle-conical.jpg', 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('waffle-plain-milk', 'Mini Waffle Popsicle', 6000, NULL, NULL, '/images/waffle-mini-popsicle.jpg', 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
VALUES ('extra-chocolate', 'waffle-plain-milk', NULL, 'Extra Chocolate', 1000, 0)
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('waffle-plain-white', 'stick-waffles', 'Plain White Chocolate', NULL, 'Golden waffle coated in sweet creamy white chocolate.', '/images/waffle-conical.jpg', 9000, 500, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 2)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('waffle-plain-white', 'Conical Waffle', 9000, NULL, NULL, '/images/waffle-conical.jpg', 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('waffle-plain-white', 'Mini Waffle Popsicle', 6000, NULL, NULL, '/images/waffle-mini-popsicle.jpg', 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
VALUES ('extra-chocolate', 'waffle-plain-white', NULL, 'Extra Chocolate', 1000, 0)
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('waffle-triple-choc', 'stick-waffles', 'Triple Chocolate', NULL, 'Layered with dark, milk, and white chocolate drizzles.', '/images/waffle-conical.jpg', 10000, 500, FALSE, 15, NULL, NULL, TRUE, FALSE, FALSE, TRUE, 3)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('waffle-triple-choc', 'Conical Waffle', 10000, NULL, NULL, '/images/waffle-conical.jpg', 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('waffle-triple-choc', 'Mini Waffle Popsicle', 7000, NULL, NULL, '/images/waffle-mini-popsicle.jpg', 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
VALUES ('extra-chocolate', 'waffle-triple-choc', NULL, 'Extra Chocolate', 1000, 0)
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('waffle-oreo-overload', 'stick-waffles', 'Oreo Overload', NULL, 'Chocolate-dipped waffle generously crusted with crushed Oreo cookies.', '/images/waffle-conical.jpg', 10000, 500, FALSE, 15, NULL, NULL, TRUE, FALSE, FALSE, TRUE, 4)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('waffle-oreo-overload', 'Conical Waffle', 10000, NULL, NULL, '/images/waffle-conical.jpg', 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('waffle-oreo-overload', 'Mini Waffle Popsicle', 7000, NULL, NULL, '/images/waffle-mini-popsicle.jpg', 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
VALUES ('extra-chocolate', 'waffle-oreo-overload', NULL, 'Extra Chocolate', 1000, 0)
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('waffle-kitkat-crunch', 'stick-waffles', 'Kit-Kat Crunch', NULL, 'Topped with crunchy Kit-Kat wafer pieces and chocolate glaze.', '/images/waffle-conical.jpg', 11000, 500, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 5)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('waffle-kitkat-crunch', 'Conical Waffle', 11000, NULL, NULL, '/images/waffle-conical.jpg', 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('waffle-kitkat-crunch', 'Mini Waffle Popsicle', 8000, NULL, NULL, '/images/waffle-mini-popsicle.jpg', 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
VALUES ('extra-chocolate', 'waffle-kitkat-crunch', NULL, 'Extra Chocolate', 1000, 0)
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('waffle-gems', 'stick-waffles', 'Gems', NULL, 'Chocolate-coated stick waffle topped with vibrant candy Gems.', '/images/waffle-conical.jpg', 11000, 500, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 6)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('waffle-gems', 'Conical Waffle', 11000, NULL, NULL, '/images/waffle-conical.jpg', 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('waffle-gems', 'Mini Waffle Popsicle', 8000, NULL, NULL, '/images/waffle-mini-popsicle.jpg', 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
VALUES ('extra-chocolate', 'waffle-gems', NULL, 'Extra Chocolate', 1000, 0)
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('waffle-brownie-blast', 'stick-waffles', 'Brownie Blast', NULL, 'Loaded with fudgy chocolate brownie crumbles over warm waffle.', '/images/waffle-conical.jpg', 11000, 500, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 7)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('waffle-brownie-blast', 'Conical Waffle', 11000, NULL, NULL, '/images/waffle-conical.jpg', 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('waffle-brownie-blast', 'Mini Waffle Popsicle', 8000, NULL, NULL, '/images/waffle-mini-popsicle.jpg', 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
VALUES ('extra-chocolate', 'waffle-brownie-blast', NULL, 'Extra Chocolate', 1000, 0)
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('waffle-nutella', 'stick-waffles', 'Nutella', NULL, 'Smothered in luscious hazelnut Nutella spread.', '/images/waffle-conical.jpg', 11000, 500, FALSE, 15, NULL, NULL, TRUE, FALSE, FALSE, TRUE, 8)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('waffle-nutella', 'Conical Waffle', 11000, NULL, NULL, '/images/waffle-conical.jpg', 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('waffle-nutella', 'Mini Waffle Popsicle', 8000, NULL, NULL, '/images/waffle-mini-popsicle.jpg', 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
VALUES ('extra-chocolate', 'waffle-nutella', NULL, 'Extra Chocolate', 1000, 0)
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('waffle-lotus-biscoff', 'stick-waffles', 'Lotus Biscoff', NULL, 'Warm spiced caramelized Biscoff spread & biscuit crumbs.', '/images/waffle-conical.jpg', 11000, 500, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 9)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('waffle-lotus-biscoff', 'Conical Waffle', 11000, NULL, NULL, '/images/waffle-conical.jpg', 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('waffle-lotus-biscoff', 'Mini Waffle Popsicle', 8000, NULL, NULL, '/images/waffle-mini-popsicle.jpg', 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
VALUES ('extra-chocolate', 'waffle-lotus-biscoff', NULL, 'Extra Chocolate', 1000, 0)
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('waffle-nutella-brownie', 'stick-waffles', 'Nutella Brownie', NULL, 'Pure Nutella meets soft fudge brownie chunks on a crispy stick waffle.', '/images/waffle-conical.jpg', 12000, 500, FALSE, 15, NULL, NULL, TRUE, FALSE, FALSE, TRUE, 10)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('waffle-nutella-brownie', 'Conical Waffle', 12000, NULL, NULL, '/images/waffle-conical.jpg', 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('waffle-nutella-brownie', 'Mini Waffle Popsicle', 9000, NULL, NULL, '/images/waffle-mini-popsicle.jpg', 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
VALUES ('extra-chocolate', 'waffle-nutella-brownie', NULL, 'Extra Chocolate', 1000, 0)
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('waffle-nutella-kitkat', 'stick-waffles', 'Nutella Kit Kat', NULL, 'Creamy Nutella paired with crisp Kit-Kat crunch.', '/images/waffle-conical.jpg', 12000, 500, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 11)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('waffle-nutella-kitkat', 'Conical Waffle', 12000, NULL, NULL, '/images/waffle-conical.jpg', 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('waffle-nutella-kitkat', 'Mini Waffle Popsicle', 9000, NULL, NULL, '/images/waffle-mini-popsicle.jpg', 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
VALUES ('extra-chocolate', 'waffle-nutella-kitkat', NULL, 'Extra Chocolate', 1000, 0)
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('waffle-nutella-oreo', 'stick-waffles', 'Nutella Oreo', NULL, 'Hazelnut Nutella and crushed Oreo cookies over a fresh waffle.', '/images/waffle-conical.jpg', 12000, 500, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 12)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('waffle-nutella-oreo', 'Conical Waffle', 12000, NULL, NULL, '/images/waffle-conical.jpg', 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('waffle-nutella-oreo', 'Mini Waffle Popsicle', 9000, NULL, NULL, '/images/waffle-mini-popsicle.jpg', 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
VALUES ('extra-chocolate', 'waffle-nutella-oreo', NULL, 'Extra Chocolate', 1000, 0)
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('waffle-brownie-kitkat', 'stick-waffles', 'Brownie Kit Kat', NULL, 'Fudgy brownie chunks and Kit-Kat bits with rich chocolate drizzle.', '/images/waffle-conical.jpg', 12000, 500, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 13)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('waffle-brownie-kitkat', 'Conical Waffle', 12000, NULL, NULL, '/images/waffle-conical.jpg', 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('waffle-brownie-kitkat', 'Mini Waffle Popsicle', 9000, NULL, NULL, '/images/waffle-mini-popsicle.jpg', 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
VALUES ('extra-chocolate', 'waffle-brownie-kitkat', NULL, 'Extra Chocolate', 1000, 0)
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;

-- Category: Desserts (5 items)
INSERT INTO public.categories (id, title, group_name, front_section_id, subtitle, badge, image_url, parcel_charge_paise, prep_time_label, waffle_bases, display_order)
VALUES ('desserts', 'Desserts', 'Ice Cream & Waffles', 'desserts', 'Warm Sizzling Brownies & Chilled Fruit Salads', 'Decadent Treats', '/images/cat-desserts.jpg', 500, '15 to 20 mins', NULL, 9)
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  group_name = EXCLUDED.group_name,
  front_section_id = EXCLUDED.front_section_id,
  subtitle = EXCLUDED.subtitle,
  badge = EXCLUDED.badge,
  image_url = EXCLUDED.image_url,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  prep_time_label = EXCLUDED.prep_time_label,
  waffle_bases = EXCLUDED.waffle_bases,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('des-brownie-choc-top', 'desserts', 'Brownie Chocolate Topping', NULL, 'Warm, fudgy chocolate brownie square drizzled generously with hot chocolate sauce.', '/images/des-brownie-top.jpg', 6000, 500, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 0)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('des-brownie-choc-top', 'Regular', 6000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('des-brownie-scoop', 'desserts', 'Brownie with Ice Cream Scoop', NULL, 'Warm chocolate brownie topped with your choice of Vanilla or Chocolate scoop.', '/images/des-brownie-scoop.jpg', 8000, 500, FALSE, 15, NULL, NULL, TRUE, FALSE, FALSE, TRUE, 1)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('des-brownie-scoop', 'Vanilla Scoop', 8000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('des-brownie-scoop', 'Chocolate Scoop', 9000, NULL, NULL, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('des-sizzling-brownie', 'desserts', 'Sizzling Brownie', NULL, 'Served hot on a sizzling platter with melted chocolate sauce & vanilla ice cream.', '/images/cat-desserts.jpg', 13000, 0, TRUE, 15, NULL, NULL, TRUE, FALSE, FALSE, TRUE, 2)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('des-sizzling-brownie', 'Small', 13000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('des-sizzling-brownie', 'Large', 17000, NULL, NULL, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
VALUES ('with-nuts', 'des-sizzling-brownie', NULL, 'With Nuts', 3000, 0)
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('des-creamy-fruit-salad', 'desserts', 'Creamy Fruit Salad (Sat & Sun)', NULL, 'Weekend special chilled seasonal fruits folded in rich sweetened cream.', '/images/des-creamy-salad.jpg', 8000, 500, FALSE, 15, NULL, NULL, FALSE, TRUE, FALSE, FALSE, 3)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('des-creamy-fruit-salad', 'Regular', 8000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('des-custard-fruit-salad', 'desserts', 'Custard Fruit Salad', NULL, 'Silky vanilla custard tossed with fresh diced fruits; optional vanilla ice cream.', '/images/des-custard-salad.jpg', 8000, 500, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 4)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('des-custard-fruit-salad', 'Regular', 8000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('des-custard-fruit-salad', 'With Vanilla Ice Cream', 12000, NULL, NULL, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

-- Category: Cookies (8 items)
INSERT INTO public.categories (id, title, group_name, front_section_id, subtitle, badge, image_url, parcel_charge_paise, prep_time_label, waffle_bases, display_order)
VALUES ('cookies', 'Cookies', 'Ice Cream & Waffles', 'cookies', 'American Chocochip Cookies • 100% Veg', '100% Veg • Fresh Baked', '/images/items/cookie-choc-stuffed.jpg', 500, '10 to 15 mins', NULL, 10)
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  group_name = EXCLUDED.group_name,
  front_section_id = EXCLUDED.front_section_id,
  subtitle = EXCLUDED.subtitle,
  badge = EXCLUDED.badge,
  image_url = EXCLUDED.image_url,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  prep_time_label = EXCLUDED.prep_time_label,
  waffle_bases = EXCLUDED.waffle_bases,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('cookie-mini-dip', 'cookies', 'Mini Chocochip Cookies with Chocolate Dip (6 Pcs)', NULL, 'Bite-sized warm American chocochip cookies (6 pcs) served with rich melted chocolate dip.', '/images/items/cookie-mini-dip.jpg', 8000, 500, FALSE, 10, NULL, NULL, TRUE, FALSE, FALSE, TRUE, 0)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('cookie-mini-dip', '6 Pcs', 8000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('cookie-choc-stuffed', 'cookies', 'Chocolate Stuffed Cookies', NULL, 'Warm soft-baked American chocochip cookie bursting with gooey molten chocolate filling.', '/images/items/cookie-choc-stuffed.jpg', 3000, 500, FALSE, 10, NULL, NULL, TRUE, FALSE, FALSE, TRUE, 1)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('cookie-choc-stuffed', '1 Pc', 3000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('cookie-choc-stuffed', '2 Pcs', 5000, NULL, NULL, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('cookie-regular', 'cookies', 'Chocochip Cookies Regular', NULL, 'Freshly baked golden American-style cookie generously loaded with chocolate chips.', '/images/items/cookie-regular.jpg', 2500, 500, FALSE, 10, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 2)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('cookie-regular', '1 Pc', 2500, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('cookie-regular', '2 Pcs', 4000, NULL, NULL, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('cookie-with-icecream', 'cookies', 'Chocochip Cookie with Ice Cream (1 Pc)', NULL, 'Warm chocochip cookie topped with a creamy vanilla ice cream scoop and chocolate drizzle.', '/images/items/cookie-with-icecream.jpg', 6000, 500, FALSE, 10, NULL, NULL, TRUE, FALSE, FALSE, TRUE, 3)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('cookie-with-icecream', '1 Pc', 6000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('cookie-sandwich-icecream', 'cookies', 'Chocochip Cookie Sandwich with Ice Cream', NULL, 'Two chunky American chocochip cookies sandwiching a thick scoop of chilled ice cream.', '/images/items/cookie-sandwich-icecream.jpg', 7000, 500, FALSE, 10, NULL, NULL, TRUE, FALSE, FALSE, TRUE, 4)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('cookie-sandwich-icecream', '1 Pc', 7000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('cookie-bowl-dark', 'cookies', 'Mini Scoopable Cookie Bowl - Dark Chocolate', NULL, 'Warm, gooey scoopable dark chocolate cookie bowl. Limited bowls available per day!', '/images/items/cookie-bowl-dark.jpg', 8000, 500, FALSE, 10, NULL, NULL, TRUE, FALSE, FALSE, TRUE, 5)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('cookie-bowl-dark', 'Bowl', 8000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('cookie-bowl-nutella', 'cookies', 'Mini Scoopable Cookie Bowl - Nutella', NULL, 'Warm, gooey scoopable cookie bowl topped generously with creamy Nutella. Limited bowls available per day!', '/images/items/cookie-bowl-nutella.jpg', 10000, 500, FALSE, 10, NULL, NULL, TRUE, FALSE, FALSE, TRUE, 6)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('cookie-bowl-nutella', 'Bowl', 10000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('cookie-bowl-peanut-butter', 'cookies', 'Mini Scoopable Cookie Bowl - Peanut Butter', NULL, 'Warm, gooey scoopable cookie bowl swirled with roasted peanut butter. Limited bowls available per day!', '/images/items/cookie-bowl-peanut-butter.jpg', 10000, 500, FALSE, 10, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 7)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('cookie-bowl-peanut-butter', 'Bowl', 10000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

-- Category: Shakes (22 items)
INSERT INTO public.categories (id, title, group_name, front_section_id, subtitle, badge, image_url, parcel_charge_paise, prep_time_label, waffle_bases, display_order)
VALUES ('shakes', 'Shakes', 'Beverages', 'shakes', 'Milk Shakes & Extra-Creamy Thick Shakes • Add Vanilla Ice Cream (+₹30)', 'Chilled & Thick', '/images/shakes-sample.jpg', 1000, '15 to 20 mins', NULL, 11)
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  group_name = EXCLUDED.group_name,
  front_section_id = EXCLUDED.front_section_id,
  subtitle = EXCLUDED.subtitle,
  badge = EXCLUDED.badge,
  image_url = EXCLUDED.image_url,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  prep_time_label = EXCLUDED.prep_time_label,
  waffle_bases = EXCLUDED.waffle_bases,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('shake-vanilla', 'shakes', 'Vanilla', NULL, 'Classic creamy vanilla shake.', '/images/items/shake-vanilla.jpg', 9000, 1000, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 0)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('shake-vanilla', 'Milk Shake', 9000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('shake-vanilla', 'Thick Shake', 15000, NULL, NULL, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
VALUES ('ice-cream-vanilla', 'shake-vanilla', NULL, 'With Vanilla Ice Cream', 3000, 0)
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('shake-chocolate', 'shakes', 'Chocolate', NULL, 'Rich double-cocoa chilled chocolate shake.', '/images/items/shake-chocolate.jpg', 9000, 1000, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 1)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('shake-chocolate', 'Milk Shake', 9000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('shake-chocolate', 'Thick Shake', 15000, NULL, NULL, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
VALUES ('ice-cream-vanilla', 'shake-chocolate', NULL, 'With Vanilla Ice Cream', 3000, 0)
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('shake-butter-scotch', 'shakes', 'Butter Scotch', NULL, 'Caramelized butterscotch shake with golden crunch.', '/images/items/shake-butterscotch.jpg', 10000, 1000, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 2)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('shake-butter-scotch', 'Milk Shake', 10000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('shake-butter-scotch', 'Thick Shake', 16000, NULL, NULL, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
VALUES ('ice-cream-vanilla', 'shake-butter-scotch', NULL, 'With Vanilla Ice Cream', 3000, 0)
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('shake-mango', 'shakes', 'Mango', NULL, 'Sweet tropical mango blended creamy and cold.', '/images/cat-shakes.jpg', 9000, 1000, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 3)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('shake-mango', 'Milk Shake', 9000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('shake-mango', 'Thick Shake', 15000, NULL, NULL, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
VALUES ('ice-cream-vanilla', 'shake-mango', NULL, 'With Vanilla Ice Cream', 3000, 0)
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('shake-black-currant', 'shakes', 'Black Currant', NULL, 'Berry-forward black currant shake.', '/images/items/shake-blackcurrant.jpg', 10000, 1000, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 4)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('shake-black-currant', 'Milk Shake', 10000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('shake-black-currant', 'Thick Shake', 16000, NULL, NULL, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
VALUES ('ice-cream-vanilla', 'shake-black-currant', NULL, 'With Vanilla Ice Cream', 3000, 0)
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('shake-strawberry', 'shakes', 'Strawberry', NULL, 'Velvety pink strawberry shake.', '/images/items/strawberry-shake.jpg', 9000, 1000, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 5)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('shake-strawberry', 'Milk Shake', 9000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('shake-strawberry', 'Thick Shake', 15000, NULL, NULL, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
VALUES ('ice-cream-vanilla', 'shake-strawberry', NULL, 'With Vanilla Ice Cream', 3000, 0)
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('shake-pineapple', 'shakes', 'Pineapple', NULL, 'Bright pineapple-infused chilled shake.', '/images/cat-shakes.jpg', 9000, 1000, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 6)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('shake-pineapple', 'Milk Shake', 9000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('shake-pineapple', 'Thick Shake', 15000, NULL, NULL, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
VALUES ('ice-cream-vanilla', 'shake-pineapple', NULL, 'With Vanilla Ice Cream', 3000, 0)
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('shake-orange', 'shakes', 'Orange', NULL, 'Creamy citrus orange dream shake.', '/images/cat-shakes.jpg', 9000, 1000, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 7)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('shake-orange', 'Milk Shake', 9000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('shake-orange', 'Thick Shake', 15000, NULL, NULL, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
VALUES ('ice-cream-vanilla', 'shake-orange', NULL, 'With Vanilla Ice Cream', 3000, 0)
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('shake-blueberry', 'shakes', 'Blue Berry', NULL, 'Vibrant blueberry shake blended thick and cold.', '/images/items/shake-blueberry.jpg', 10000, 1000, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 8)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('shake-blueberry', 'Milk Shake', 10000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('shake-blueberry', 'Thick Shake', 16000, NULL, NULL, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
VALUES ('ice-cream-vanilla', 'shake-blueberry', NULL, 'With Vanilla Ice Cream', 3000, 0)
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('shake-neredu-pandu', 'shakes', 'Neredu Pandu', NULL, 'Unique Jamun (Neredu Pandu) milk or thick shake.', '/images/items/shake-jamun.jpg', 10000, 1000, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 9)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('shake-neredu-pandu', 'Milk Shake', 10000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('shake-neredu-pandu', 'Thick Shake', 16000, NULL, NULL, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
VALUES ('ice-cream-vanilla', 'shake-neredu-pandu', NULL, 'With Vanilla Ice Cream', 3000, 0)
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('shake-watermelon', 'shakes', 'Water Melon', NULL, 'Refreshing sweet watermelon shake.', '/images/items/shake-watermelon.jpg', 9000, 1000, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 10)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('shake-watermelon', 'Milk Shake', 9000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('shake-watermelon', 'Thick Shake', 15000, NULL, NULL, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
VALUES ('ice-cream-vanilla', 'shake-watermelon', NULL, 'With Vanilla Ice Cream', 3000, 0)
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('shake-kiwi', 'shakes', 'Kiwi', NULL, 'Sweet-tangy kiwi smoothie shake.', '/images/items/shake-kiwi.jpg', 9000, 1000, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 11)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('shake-kiwi', 'Milk Shake', 9000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('shake-kiwi', 'Thick Shake', 15000, NULL, NULL, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
VALUES ('ice-cream-vanilla', 'shake-kiwi', NULL, 'With Vanilla Ice Cream', 3000, 0)
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('shake-grapes', 'shakes', 'Grapes', NULL, 'Chilled sweet grape shake.', '/images/items/shake-grapes.jpg', 9000, 1000, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 12)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('shake-grapes', 'Milk Shake', 9000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('shake-grapes', 'Thick Shake', 15000, NULL, NULL, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
VALUES ('ice-cream-vanilla', 'shake-grapes', NULL, 'With Vanilla Ice Cream', 3000, 0)
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('shake-banana', 'shakes', 'Banana', NULL, 'Classic creamy ripe banana shake.', '/images/items/shake-banana.jpg', 9000, 1000, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 13)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('shake-banana', 'Milk Shake', 9000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('shake-banana', 'Thick Shake', 15000, NULL, NULL, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
VALUES ('ice-cream-vanilla', 'shake-banana', NULL, 'With Vanilla Ice Cream', 3000, 0)
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('shake-sapota', 'shakes', 'Sapota', NULL, 'Traditional chikoo (sapota) shake, naturally malty and sweet.', '/images/items/shake-sapota.jpg', 10000, 1000, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 14)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('shake-sapota', 'Milk Shake', 10000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('shake-sapota', 'Thick Shake', 16000, NULL, NULL, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
VALUES ('ice-cream-vanilla', 'shake-sapota', NULL, 'With Vanilla Ice Cream', 3000, 0)
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('shake-coffee', 'shakes', 'Coffee', NULL, 'Chilled frothy cold coffee shake.', '/images/items/shake-coffee.jpg', 9000, 1000, FALSE, 15, NULL, NULL, TRUE, FALSE, FALSE, TRUE, 15)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('shake-coffee', 'Milk Shake', 9000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('shake-coffee', 'Thick Shake', 15000, NULL, NULL, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
VALUES ('ice-cream-vanilla', 'shake-coffee', NULL, 'With Vanilla Ice Cream', 3000, 0)
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('shake-sithafal', 'shakes', 'Sithafal', NULL, 'Rich creamy custard apple (Sithafal) shake.', '/images/items/shake-sithafal.jpg', 10000, 1000, FALSE, 15, NULL, NULL, TRUE, FALSE, FALSE, TRUE, 16)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('shake-sithafal', 'Milk Shake', 10000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('shake-sithafal', 'Thick Shake', 20000, NULL, NULL, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
VALUES ('ice-cream-vanilla', 'shake-sithafal', NULL, 'With Vanilla Ice Cream', 3000, 0)
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('shake-oreo', 'shakes', 'Oreo', NULL, 'Loaded Oreo cookie crunch blended into a creamy shake.', '/images/items/shake-oreo.jpg', 12000, 1000, FALSE, 15, NULL, NULL, TRUE, FALSE, FALSE, TRUE, 17)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('shake-oreo', 'Milk Shake', 12000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('shake-oreo', 'Thick Shake', 20000, NULL, NULL, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
VALUES ('ice-cream-vanilla', 'shake-oreo', NULL, 'With Vanilla Ice Cream', 3000, 0)
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('shake-kitkat', 'shakes', 'Kitkat', NULL, 'Wafer chocolate Kit-Kat shake topped with cocoa drizzle.', '/images/items/shake-kitkat.jpg', 13000, 1000, FALSE, 15, NULL, NULL, TRUE, FALSE, FALSE, TRUE, 18)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('shake-kitkat', 'Milk Shake', 13000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('shake-kitkat', 'Thick Shake', 20000, NULL, NULL, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
VALUES ('ice-cream-vanilla', 'shake-kitkat', NULL, 'With Vanilla Ice Cream', 3000, 0)
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('shake-nutella', 'shakes', 'Nutella', NULL, 'Ultra-indulgent hazelnut Nutella shake.', '/images/items/shake-nutella.jpg', 15000, 1000, FALSE, 15, NULL, NULL, TRUE, FALSE, FALSE, TRUE, 19)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('shake-nutella', 'Milk Shake', 15000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('shake-nutella', 'Thick Shake', 20000, NULL, NULL, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
VALUES ('ice-cream-vanilla', 'shake-nutella', NULL, 'With Vanilla Ice Cream', 3000, 0)
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('shake-brownie', 'shakes', 'Brownie', NULL, 'Whole chocolate brownie blended into a decadent shake.', '/images/items/shake-brownie.jpg', 15000, 1000, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 20)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('shake-brownie', 'Milk Shake', 15000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('shake-brownie', 'Thick Shake', 20000, NULL, NULL, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
VALUES ('ice-cream-vanilla', 'shake-brownie', NULL, 'With Vanilla Ice Cream', 3000, 0)
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('shake-choco-chips', 'shakes', 'Choco Chips', NULL, 'Rich chocolate shake packed with crunchy choco chips.', '/images/items/shake-chocolate.jpg', 15000, 1000, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 21)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('shake-choco-chips', 'Milk Shake', 15000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('shake-choco-chips', 'Thick Shake', 20000, NULL, NULL, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
VALUES ('ice-cream-vanilla', 'shake-choco-chips', NULL, 'With Vanilla Ice Cream', 3000, 0)
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;

-- Category: Badam Milk (1 items)
INSERT INTO public.categories (id, title, group_name, front_section_id, subtitle, badge, image_url, parcel_charge_paise, prep_time_label, waffle_bases, display_order)
VALUES ('badam-milk', 'Badam Milk', 'Beverages', 'badam-milk', 'Fresh Homemade Almond Milk • Rich Kesar & Cardamom', 'Homemade', '/images/items/badam-milk.jpg', 1000, '5 to 10 mins', NULL, 12)
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  group_name = EXCLUDED.group_name,
  front_section_id = EXCLUDED.front_section_id,
  subtitle = EXCLUDED.subtitle,
  badge = EXCLUDED.badge,
  image_url = EXCLUDED.image_url,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  prep_time_label = EXCLUDED.prep_time_label,
  waffle_bases = EXCLUDED.waffle_bases,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('badam-milk-homemade', 'badam-milk', 'Homemade Badam Milk', NULL, 'Rich homemade chilled almond milk slow-simmered with kesar, cardamom & crushed badam.', '/images/items/badam-milk.jpg', 5000, 1000, FALSE, 5, NULL, NULL, TRUE, FALSE, FALSE, TRUE, 0)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('badam-milk-homemade', 'Regular', 5000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

-- Category: Mocktails (9 items)
INSERT INTO public.categories (id, title, group_name, front_section_id, subtitle, badge, image_url, parcel_charge_paise, prep_time_label, waffle_bases, display_order)
VALUES ('mocktails', 'Mocktails', 'Beverages', 'mocktails', 'Sparkling Coolers & Refreshers', 'Refreshing Fizz', '/images/cat-mocktails.jpg', 1000, '15 to 20 mins', NULL, 13)
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  group_name = EXCLUDED.group_name,
  front_section_id = EXCLUDED.front_section_id,
  subtitle = EXCLUDED.subtitle,
  badge = EXCLUDED.badge,
  image_url = EXCLUDED.image_url,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  prep_time_label = EXCLUDED.prep_time_label,
  waffle_bases = EXCLUDED.waffle_bases,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('mock-masala-thumsup', 'mocktails', 'Masala Thums Up', NULL, 'Fizzy Thums Up spiced with zesty chaat masala, lime, and ice.', '/images/items/mocktail-cola.jpg', 8000, 1000, FALSE, 15, NULL, NULL, TRUE, FALSE, FALSE, TRUE, 0)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('mock-masala-thumsup', 'Glass', 8000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('mock-mojito-mint', 'mocktails', 'Mojito Mint', NULL, 'Crushed fresh mint leaves, tangy lime juice, and sparkling soda.', '/images/items/mojito-mint.jpg', 10000, 1000, FALSE, 15, NULL, NULL, TRUE, FALSE, FALSE, TRUE, 1)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('mock-mojito-mint', 'Glass', 10000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('mock-watermelon-lemonade', 'mocktails', 'Watermelon Lemonade', NULL, 'Sweet watermelon juice brightened with chilled lemon fizz.', '/images/items/watermelon-lemonade.jpg', 8000, 1000, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 2)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('mock-watermelon-lemonade', 'Glass', 8000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('mock-kiwi', 'mocktails', 'Kiwi', NULL, 'Tangy emerald kiwi cooler served ice-cold.', '/images/items/shake-kiwi.jpg', 8000, 1000, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 3)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('mock-kiwi', 'Glass', 8000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('mock-pineapple', 'mocktails', 'Pineapple', NULL, 'Tropical sparkling pineapple cooler.', '/images/items/pineapple-mocktail.jpg', 8000, 1000, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 4)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('mock-pineapple', 'Glass', 8000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('mock-mango', 'mocktails', 'Mango', NULL, 'Golden mango fizz mocktail.', '/images/items/mocktail-mango.jpg', 8000, 1000, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 5)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('mock-mango', 'Glass', 8000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('mock-strawberry', 'mocktails', 'Strawberry', NULL, 'Ruby strawberry sparkling refresher.', '/images/items/mocktail-strawberry.jpg', 8000, 1000, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 6)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('mock-strawberry', 'Glass', 8000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('mock-blueberry', 'mocktails', 'Blueberry', NULL, 'Vibrant chilled blueberry sparkle cooler.', '/images/items/blueberry-mocktail.jpg', 10000, 1000, FALSE, 15, NULL, NULL, TRUE, FALSE, FALSE, TRUE, 7)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('mock-blueberry', 'Glass', 10000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('mock-neredupandu', 'mocktails', 'Neredupandu', NULL, 'Tangy jamun (Neredupandu) spiced sparkling cooler.', '/images/items/mocktail-purple.jpg', 10000, 1000, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 8)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('mock-neredupandu', 'Glass', 10000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

-- Category: French Fries & Snacks (13 items)
INSERT INTO public.categories (id, title, group_name, front_section_id, subtitle, badge, image_url, parcel_charge_paise, prep_time_label, waffle_bases, display_order)
VALUES ('fries-snacks', 'French Fries & Snacks', 'Savory Café', 'fries-snacks', 'Crispy Bites & Hot Golden French Fries', 'Hot & Crispy', '/images/cat-fries-snacks.jpg', 500, '15 to 20 mins', NULL, 14)
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  group_name = EXCLUDED.group_name,
  front_section_id = EXCLUDED.front_section_id,
  subtitle = EXCLUDED.subtitle,
  badge = EXCLUDED.badge,
  image_url = EXCLUDED.image_url,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  prep_time_label = EXCLUDED.prep_time_label,
  waffle_bases = EXCLUDED.waffle_bases,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('snack-aloo-tikki', 'fries-snacks', 'Aloo Tikki (4 pcs)', NULL, 'Golden-fried spiced potato patties, crispy outside and tender inside.', '/images/items/aloo-tikki.jpg', 8000, 500, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 0)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('snack-aloo-tikki', '4 pcs', 8000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('snack-chilli-garlic-pops', 'fries-snacks', 'Chilli Garlic Potato Pops', NULL, 'Bite-sized crispy potato pops tossed in aromatic chilli-garlic seasoning.', '/images/items/potato-pops.jpg', 8000, 500, FALSE, 15, NULL, NULL, TRUE, FALSE, FALSE, TRUE, 1)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('snack-chilli-garlic-pops', 'Regular', 8000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('snack-corn-samosa', 'fries-snacks', 'Corn Samosa (6 pcs)', NULL, 'Crunchy mini samosas stuffed with sweet corn and mild spices.', '/images/items/corn-samosa.jpg', 9000, 500, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 2)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('snack-corn-samosa', '6 pcs', 9000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('snack-veggie-fingers', 'fries-snacks', 'Veggie Fingers (6 pcs)', NULL, 'Crispy breadcrumb-coated mixed vegetable fingers.', '/images/items/veggie-fingers.jpg', 9000, 500, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 3)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('snack-veggie-fingers', '6 pcs', 9000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('snack-corn-spring-rolls', 'fries-snacks', 'Corn Spring Rolls (6 pcs)', NULL, 'Flaky golden rolls filled with sweet corn and seasoned veggies.', '/images/items/spring-rolls.jpg', 9000, 500, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 4)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('snack-corn-spring-rolls', '6 pcs', 9000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('snack-potato-wedges', 'fries-snacks', 'Potato Wedges', NULL, 'Thick-cut seasoned potato wedges fried to crisp perfection.', '/images/items/potato-wedges.jpg', 9000, 500, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 5)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('snack-potato-wedges', 'Regular', 9000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('snack-onion-rings', 'fries-snacks', 'Onion Rings', NULL, 'Crunchy batter-fried golden onion rings.', '/images/items/onion-rings.jpg', 10000, 500, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 6)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('snack-onion-rings', 'Regular', 10000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('snack-crunchy-paneer', 'fries-snacks', 'Crunchy Paneer (Sat & Sun)', NULL, 'Weekend special crispy fried paneer strips with house spice.', '/images/items/crunchy-paneer.jpg', 13000, 500, FALSE, 15, NULL, NULL, TRUE, TRUE, FALSE, TRUE, 7)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('snack-crunchy-paneer', 'Regular', 13000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('fries-salted', 'fries-snacks', 'Salted French Fries', NULL, 'Classic crisp golden fries lightly tossed with sea salt.', '/images/items/salted-fries.jpg', 6000, 500, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 8)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('fries-salted', 'Half', 6000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('fries-salted', 'Full', 9000, NULL, NULL, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
VALUES ('extra-cheese', 'fries-salted', NULL, 'Extra Cheese', 2000, 0)
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('fries-chat-masala', 'fries-snacks', 'Chat Masala French Fries', NULL, 'Crispy fries dusted with tangy street-style chaat masala.', '/images/items/masala-fries.jpg', 6000, 500, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 9)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('fries-chat-masala', 'Half', 6000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('fries-chat-masala', 'Full', 9000, NULL, NULL, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
VALUES ('extra-cheese', 'fries-chat-masala', NULL, 'Extra Cheese', 2000, 0)
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('fries-spicy', 'fries-snacks', 'Spicy French Fries', NULL, 'Hot chilli-spiced golden fries for spice lovers.', '/images/items/spicy-fries.jpg', 6000, 500, FALSE, 15, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 10)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('fries-spicy', 'Half', 6000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('fries-spicy', 'Full', 9000, NULL, NULL, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
VALUES ('extra-cheese', 'fries-spicy', NULL, 'Extra Cheese', 2000, 0)
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('fries-peri-peri', 'fries-snacks', 'Peri Peri French Fries', NULL, 'Zesty fiery peri-peri seasoned fries.', '/images/items/peri-peri-fries.jpg', 7000, 500, FALSE, 15, NULL, NULL, TRUE, FALSE, FALSE, TRUE, 11)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('fries-peri-peri', 'Half', 7000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('fries-peri-peri', 'Full', 10000, NULL, NULL, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
VALUES ('extra-cheese', 'fries-peri-peri', NULL, 'Extra Cheese', 2000, 0)
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('fries-cheese', 'fries-snacks', 'Cheese French Fries', NULL, 'Full portion of crispy fries drizzled generously with warm melted cheese.', '/images/items/cheese-fries.jpg', 12000, 500, FALSE, 15, NULL, NULL, TRUE, FALSE, FALSE, TRUE, 12)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('fries-cheese', 'Full', 12000, NULL, NULL, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
VALUES ('extra-cheese', 'fries-cheese', NULL, 'Extra Cheese', 2000, 0)
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;

-- Category: Pizza & Burger (17 items)
INSERT INTO public.categories (id, title, group_name, front_section_id, subtitle, badge, image_url, parcel_charge_paise, prep_time_label, waffle_bases, display_order)
VALUES ('pizza-burger', 'Pizza & Burger', 'Savory Café', 'pizza-burger', '2 Slices or Full Pizza (4 Pcs) • Any number of slices can be ordered beyond 2 slices', '15–25 Mins Fresh', '/images/cat-pizza-burger.jpg', 1000, '15 to 25 mins', NULL, 15)
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  group_name = EXCLUDED.group_name,
  front_section_id = EXCLUDED.front_section_id,
  subtitle = EXCLUDED.subtitle,
  badge = EXCLUDED.badge,
  image_url = EXCLUDED.image_url,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  prep_time_label = EXCLUDED.prep_time_label,
  waffle_bases = EXCLUDED.waffle_bases,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('pizza-spl-paneer', 'pizza-burger', 'SPL Paneer Pizza', NULL, 'House special loaded marinated paneer pizza with extra herbs and mozzarella.', '/images/items/spl-paneer-pizza.jpg', 10000, NULL, FALSE, 20, NULL, NULL, TRUE, FALSE, FALSE, TRUE, 0)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('pizza-spl-paneer', '2 Slices', 10000, NULL, 500, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
SELECT 'extra-cheese', 'pizza-spl-paneer', mv.id, 'Extra Cheese', 2000, 0
FROM public.menu_variants mv WHERE mv.menu_item_id = 'pizza-spl-paneer' AND mv.label = '2 Slices'
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
SELECT 'extra-toppings', 'pizza-spl-paneer', mv.id, 'Extra Toppings', 1000, 1
FROM public.menu_variants mv WHERE mv.menu_item_id = 'pizza-spl-paneer' AND mv.label = '2 Slices'
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('pizza-spl-paneer', 'Full Pizza (4 Pcs)', 16000, NULL, 1000, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
SELECT 'extra-cheese', 'pizza-spl-paneer', mv.id, 'Extra Cheese', 4000, 0
FROM public.menu_variants mv WHERE mv.menu_item_id = 'pizza-spl-paneer' AND mv.label = 'Full Pizza (4 Pcs)'
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
SELECT 'extra-toppings', 'pizza-spl-paneer', mv.id, 'Extra Toppings', 2000, 1
FROM public.menu_variants mv WHERE mv.menu_item_id = 'pizza-spl-paneer' AND mv.label = 'Full Pizza (4 Pcs)'
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('pizza-paneer', 'pizza-burger', 'Paneer Pizza', NULL, 'Soft paneer cubes on tangy tomato sauce and melted cheese.', '/images/items/paneer-pizza.jpg', 9000, NULL, FALSE, 20, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 1)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('pizza-paneer', '2 Slices', 9000, NULL, 500, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
SELECT 'extra-cheese', 'pizza-paneer', mv.id, 'Extra Cheese', 2000, 0
FROM public.menu_variants mv WHERE mv.menu_item_id = 'pizza-paneer' AND mv.label = '2 Slices'
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
SELECT 'extra-toppings', 'pizza-paneer', mv.id, 'Extra Toppings', 1000, 1
FROM public.menu_variants mv WHERE mv.menu_item_id = 'pizza-paneer' AND mv.label = '2 Slices'
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('pizza-paneer', 'Full Pizza (4 Pcs)', 14000, NULL, 1000, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
SELECT 'extra-cheese', 'pizza-paneer', mv.id, 'Extra Cheese', 4000, 0
FROM public.menu_variants mv WHERE mv.menu_item_id = 'pizza-paneer' AND mv.label = 'Full Pizza (4 Pcs)'
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
SELECT 'extra-toppings', 'pizza-paneer', mv.id, 'Extra Toppings', 2000, 1
FROM public.menu_variants mv WHERE mv.menu_item_id = 'pizza-paneer' AND mv.label = 'Full Pizza (4 Pcs)'
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('pizza-peri-peri-paneer', 'pizza-burger', 'Peri Peri Paneer Pizza', NULL, 'Spicy peri-peri tossed paneer cubes with gooey mozzarella.', '/images/items/peri-peri-paneer-pizza.jpg', 10000, NULL, FALSE, 20, NULL, NULL, TRUE, FALSE, FALSE, TRUE, 2)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('pizza-peri-peri-paneer', '2 Slices', 10000, NULL, 500, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
SELECT 'extra-cheese', 'pizza-peri-peri-paneer', mv.id, 'Extra Cheese', 2000, 0
FROM public.menu_variants mv WHERE mv.menu_item_id = 'pizza-peri-peri-paneer' AND mv.label = '2 Slices'
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
SELECT 'extra-toppings', 'pizza-peri-peri-paneer', mv.id, 'Extra Toppings', 1000, 1
FROM public.menu_variants mv WHERE mv.menu_item_id = 'pizza-peri-peri-paneer' AND mv.label = '2 Slices'
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('pizza-peri-peri-paneer', 'Full Pizza (4 Pcs)', 16000, NULL, 1000, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
SELECT 'extra-cheese', 'pizza-peri-peri-paneer', mv.id, 'Extra Cheese', 4000, 0
FROM public.menu_variants mv WHERE mv.menu_item_id = 'pizza-peri-peri-paneer' AND mv.label = 'Full Pizza (4 Pcs)'
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
SELECT 'extra-toppings', 'pizza-peri-peri-paneer', mv.id, 'Extra Toppings', 2000, 1
FROM public.menu_variants mv WHERE mv.menu_item_id = 'pizza-peri-peri-paneer' AND mv.label = 'Full Pizza (4 Pcs)'
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('pizza-sweet-corn', 'pizza-burger', 'Sweet Corn Pizza', NULL, 'Golden sweet corn kernels over bubbling mozzarella cheese.', '/images/items/sweet-corn-pizza.jpg', 9000, NULL, FALSE, 20, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 3)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('pizza-sweet-corn', '2 Slices', 9000, NULL, 500, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
SELECT 'extra-cheese', 'pizza-sweet-corn', mv.id, 'Extra Cheese', 2000, 0
FROM public.menu_variants mv WHERE mv.menu_item_id = 'pizza-sweet-corn' AND mv.label = '2 Slices'
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
SELECT 'extra-toppings', 'pizza-sweet-corn', mv.id, 'Extra Toppings', 1000, 1
FROM public.menu_variants mv WHERE mv.menu_item_id = 'pizza-sweet-corn' AND mv.label = '2 Slices'
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('pizza-sweet-corn', 'Full Pizza (4 Pcs)', 15000, NULL, 1000, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
SELECT 'extra-cheese', 'pizza-sweet-corn', mv.id, 'Extra Cheese', 4000, 0
FROM public.menu_variants mv WHERE mv.menu_item_id = 'pizza-sweet-corn' AND mv.label = 'Full Pizza (4 Pcs)'
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
SELECT 'extra-toppings', 'pizza-sweet-corn', mv.id, 'Extra Toppings', 2000, 1
FROM public.menu_variants mv WHERE mv.menu_item_id = 'pizza-sweet-corn' AND mv.label = 'Full Pizza (4 Pcs)'
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('pizza-peri-peri-corn', 'pizza-burger', 'Peri Peri Sweet Corn Pizza', NULL, 'Sweet corn with fiery peri-peri seasoning and rich cheese.', '/images/items/peri-peri-corn-pizza.jpg', 10000, NULL, FALSE, 20, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 4)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('pizza-peri-peri-corn', '2 Slices', 10000, NULL, 500, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
SELECT 'extra-cheese', 'pizza-peri-peri-corn', mv.id, 'Extra Cheese', 2000, 0
FROM public.menu_variants mv WHERE mv.menu_item_id = 'pizza-peri-peri-corn' AND mv.label = '2 Slices'
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
SELECT 'extra-toppings', 'pizza-peri-peri-corn', mv.id, 'Extra Toppings', 1000, 1
FROM public.menu_variants mv WHERE mv.menu_item_id = 'pizza-peri-peri-corn' AND mv.label = '2 Slices'
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('pizza-peri-peri-corn', 'Full Pizza (4 Pcs)', 16000, NULL, 1000, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
SELECT 'extra-cheese', 'pizza-peri-peri-corn', mv.id, 'Extra Cheese', 4000, 0
FROM public.menu_variants mv WHERE mv.menu_item_id = 'pizza-peri-peri-corn' AND mv.label = 'Full Pizza (4 Pcs)'
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
SELECT 'extra-toppings', 'pizza-peri-peri-corn', mv.id, 'Extra Toppings', 2000, 1
FROM public.menu_variants mv WHERE mv.menu_item_id = 'pizza-peri-peri-corn' AND mv.label = 'Full Pizza (4 Pcs)'
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('pizza-baby-corn', 'pizza-burger', 'Baby Corn Pizza', NULL, 'Tender roasted baby corn slices with melted cheese.', '/images/items/baby-corn-pizza.jpg', 10000, NULL, FALSE, 20, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 5)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('pizza-baby-corn', '2 Slices', 10000, NULL, 500, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
SELECT 'extra-cheese', 'pizza-baby-corn', mv.id, 'Extra Cheese', 2000, 0
FROM public.menu_variants mv WHERE mv.menu_item_id = 'pizza-baby-corn' AND mv.label = '2 Slices'
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
SELECT 'extra-toppings', 'pizza-baby-corn', mv.id, 'Extra Toppings', 1000, 1
FROM public.menu_variants mv WHERE mv.menu_item_id = 'pizza-baby-corn' AND mv.label = '2 Slices'
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('pizza-baby-corn', 'Full Pizza (4 Pcs)', 15000, NULL, 1000, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
SELECT 'extra-cheese', 'pizza-baby-corn', mv.id, 'Extra Cheese', 4000, 0
FROM public.menu_variants mv WHERE mv.menu_item_id = 'pizza-baby-corn' AND mv.label = 'Full Pizza (4 Pcs)'
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
SELECT 'extra-toppings', 'pizza-baby-corn', mv.id, 'Extra Toppings', 2000, 1
FROM public.menu_variants mv WHERE mv.menu_item_id = 'pizza-baby-corn' AND mv.label = 'Full Pizza (4 Pcs)'
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('pizza-mushroom', 'pizza-burger', 'Mushroom Pizza', NULL, 'Savory sautéed mushrooms with Italian herbs and cheese.', '/images/items/mushroom-pizza.jpg', 10000, NULL, FALSE, 20, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 6)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('pizza-mushroom', '2 Slices', 10000, NULL, 500, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
SELECT 'extra-cheese', 'pizza-mushroom', mv.id, 'Extra Cheese', 2000, 0
FROM public.menu_variants mv WHERE mv.menu_item_id = 'pizza-mushroom' AND mv.label = '2 Slices'
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
SELECT 'extra-toppings', 'pizza-mushroom', mv.id, 'Extra Toppings', 1000, 1
FROM public.menu_variants mv WHERE mv.menu_item_id = 'pizza-mushroom' AND mv.label = '2 Slices'
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('pizza-mushroom', 'Full Pizza (4 Pcs)', 15000, NULL, 1000, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
SELECT 'extra-cheese', 'pizza-mushroom', mv.id, 'Extra Cheese', 4000, 0
FROM public.menu_variants mv WHERE mv.menu_item_id = 'pizza-mushroom' AND mv.label = 'Full Pizza (4 Pcs)'
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
SELECT 'extra-toppings', 'pizza-mushroom', mv.id, 'Extra Toppings', 2000, 1
FROM public.menu_variants mv WHERE mv.menu_item_id = 'pizza-mushroom' AND mv.label = 'Full Pizza (4 Pcs)'
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('pizza-cheese', 'pizza-burger', 'Cheese Pizza', NULL, 'Classic Margherita-style double mozzarella cheese pizza.', '/images/items/cheese-pizza.jpg', 8000, NULL, FALSE, 20, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 7)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('pizza-cheese', '2 Slices', 8000, NULL, 500, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
SELECT 'extra-cheese', 'pizza-cheese', mv.id, 'Extra Cheese', 2000, 0
FROM public.menu_variants mv WHERE mv.menu_item_id = 'pizza-cheese' AND mv.label = '2 Slices'
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
SELECT 'extra-toppings', 'pizza-cheese', mv.id, 'Extra Toppings', 1000, 1
FROM public.menu_variants mv WHERE mv.menu_item_id = 'pizza-cheese' AND mv.label = '2 Slices'
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('pizza-cheese', 'Full Pizza (4 Pcs)', 14000, NULL, 1000, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
SELECT 'extra-cheese', 'pizza-cheese', mv.id, 'Extra Cheese', 4000, 0
FROM public.menu_variants mv WHERE mv.menu_item_id = 'pizza-cheese' AND mv.label = 'Full Pizza (4 Pcs)'
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
SELECT 'extra-toppings', 'pizza-cheese', mv.id, 'Extra Toppings', 2000, 1
FROM public.menu_variants mv WHERE mv.menu_item_id = 'pizza-cheese' AND mv.label = 'Full Pizza (4 Pcs)'
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('pizza-peri-peri-cheese', 'pizza-burger', 'Peri Peri Cheese Pizza', NULL, 'Spiced peri-peri glaze baked into bubbly mozzarella cheese.', '/images/items/peri-peri-cheese-pizza.jpg', 10000, NULL, FALSE, 20, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 8)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('pizza-peri-peri-cheese', '2 Slices', 10000, NULL, 500, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
SELECT 'extra-cheese', 'pizza-peri-peri-cheese', mv.id, 'Extra Cheese', 2000, 0
FROM public.menu_variants mv WHERE mv.menu_item_id = 'pizza-peri-peri-cheese' AND mv.label = '2 Slices'
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
SELECT 'extra-toppings', 'pizza-peri-peri-cheese', mv.id, 'Extra Toppings', 1000, 1
FROM public.menu_variants mv WHERE mv.menu_item_id = 'pizza-peri-peri-cheese' AND mv.label = '2 Slices'
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('pizza-peri-peri-cheese', 'Full Pizza (4 Pcs)', 16000, NULL, 1000, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
SELECT 'extra-cheese', 'pizza-peri-peri-cheese', mv.id, 'Extra Cheese', 4000, 0
FROM public.menu_variants mv WHERE mv.menu_item_id = 'pizza-peri-peri-cheese' AND mv.label = 'Full Pizza (4 Pcs)'
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
SELECT 'extra-toppings', 'pizza-peri-peri-cheese', mv.id, 'Extra Toppings', 2000, 1
FROM public.menu_variants mv WHERE mv.menu_item_id = 'pizza-peri-peri-cheese' AND mv.label = 'Full Pizza (4 Pcs)'
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('pizza-tomato-slice', 'pizza-burger', 'Tomato Slice Pizza', NULL, 'Fresh juicy tomato slices baked over herbed pizza cheese.', '/images/items/tomato-pizza.jpg', 9000, NULL, FALSE, 20, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 9)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('pizza-tomato-slice', '2 Slices', 9000, NULL, 500, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
SELECT 'extra-cheese', 'pizza-tomato-slice', mv.id, 'Extra Cheese', 2000, 0
FROM public.menu_variants mv WHERE mv.menu_item_id = 'pizza-tomato-slice' AND mv.label = '2 Slices'
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
SELECT 'extra-toppings', 'pizza-tomato-slice', mv.id, 'Extra Toppings', 1000, 1
FROM public.menu_variants mv WHERE mv.menu_item_id = 'pizza-tomato-slice' AND mv.label = '2 Slices'
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('pizza-tomato-slice', 'Full Pizza (4 Pcs)', 14000, NULL, 1000, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
SELECT 'extra-cheese', 'pizza-tomato-slice', mv.id, 'Extra Cheese', 4000, 0
FROM public.menu_variants mv WHERE mv.menu_item_id = 'pizza-tomato-slice' AND mv.label = 'Full Pizza (4 Pcs)'
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
SELECT 'extra-toppings', 'pizza-tomato-slice', mv.id, 'Extra Toppings', 2000, 1
FROM public.menu_variants mv WHERE mv.menu_item_id = 'pizza-tomato-slice' AND mv.label = 'Full Pizza (4 Pcs)'
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('pizza-pineapple', 'pizza-burger', 'Pineapple Pizza', NULL, 'Sweet golden pineapple chunks balanced with savory cheese.', '/images/items/pineapple-pizza.jpg', 9000, NULL, FALSE, 20, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 10)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('pizza-pineapple', '2 Slices', 9000, NULL, 500, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
SELECT 'extra-cheese', 'pizza-pineapple', mv.id, 'Extra Cheese', 2000, 0
FROM public.menu_variants mv WHERE mv.menu_item_id = 'pizza-pineapple' AND mv.label = '2 Slices'
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
SELECT 'extra-toppings', 'pizza-pineapple', mv.id, 'Extra Toppings', 1000, 1
FROM public.menu_variants mv WHERE mv.menu_item_id = 'pizza-pineapple' AND mv.label = '2 Slices'
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('pizza-pineapple', 'Full Pizza (4 Pcs)', 14000, NULL, 1000, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
SELECT 'extra-cheese', 'pizza-pineapple', mv.id, 'Extra Cheese', 4000, 0
FROM public.menu_variants mv WHERE mv.menu_item_id = 'pizza-pineapple' AND mv.label = 'Full Pizza (4 Pcs)'
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
SELECT 'extra-toppings', 'pizza-pineapple', mv.id, 'Extra Toppings', 2000, 1
FROM public.menu_variants mv WHERE mv.menu_item_id = 'pizza-pineapple' AND mv.label = 'Full Pizza (4 Pcs)'
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('pizza-peri-peri-pineapple', 'pizza-burger', 'Peri Peri Pineapple Pizza', NULL, 'Sweet pineapple meets fiery peri-peri spice and melted cheese.', '/images/items/peri-peri-pineapple-pizza.jpg', 10000, NULL, FALSE, 20, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 11)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('pizza-peri-peri-pineapple', '2 Slices', 10000, NULL, 500, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
SELECT 'extra-cheese', 'pizza-peri-peri-pineapple', mv.id, 'Extra Cheese', 2000, 0
FROM public.menu_variants mv WHERE mv.menu_item_id = 'pizza-peri-peri-pineapple' AND mv.label = '2 Slices'
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
SELECT 'extra-toppings', 'pizza-peri-peri-pineapple', mv.id, 'Extra Toppings', 1000, 1
FROM public.menu_variants mv WHERE mv.menu_item_id = 'pizza-peri-peri-pineapple' AND mv.label = '2 Slices'
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('pizza-peri-peri-pineapple', 'Full Pizza (4 Pcs)', 16000, NULL, 1000, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
SELECT 'extra-cheese', 'pizza-peri-peri-pineapple', mv.id, 'Extra Cheese', 4000, 0
FROM public.menu_variants mv WHERE mv.menu_item_id = 'pizza-peri-peri-pineapple' AND mv.label = 'Full Pizza (4 Pcs)'
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
SELECT 'extra-toppings', 'pizza-peri-peri-pineapple', mv.id, 'Extra Toppings', 2000, 1
FROM public.menu_variants mv WHERE mv.menu_item_id = 'pizza-peri-peri-pineapple' AND mv.label = 'Full Pizza (4 Pcs)'
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('pizza-onion', 'pizza-burger', 'Onion Pizza', NULL, 'Crisp caramelized onion rings over tangy marinara and cheese.', '/images/items/onion-pizza.jpg', 9000, NULL, FALSE, 20, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 12)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('pizza-onion', '2 Slices', 9000, NULL, 500, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
SELECT 'extra-cheese', 'pizza-onion', mv.id, 'Extra Cheese', 2000, 0
FROM public.menu_variants mv WHERE mv.menu_item_id = 'pizza-onion' AND mv.label = '2 Slices'
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
SELECT 'extra-toppings', 'pizza-onion', mv.id, 'Extra Toppings', 1000, 1
FROM public.menu_variants mv WHERE mv.menu_item_id = 'pizza-onion' AND mv.label = '2 Slices'
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('pizza-onion', 'Full Pizza (4 Pcs)', 14000, NULL, 1000, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
SELECT 'extra-cheese', 'pizza-onion', mv.id, 'Extra Cheese', 4000, 0
FROM public.menu_variants mv WHERE mv.menu_item_id = 'pizza-onion' AND mv.label = 'Full Pizza (4 Pcs)'
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
SELECT 'extra-toppings', 'pizza-onion', mv.id, 'Extra Toppings', 2000, 1
FROM public.menu_variants mv WHERE mv.menu_item_id = 'pizza-onion' AND mv.label = 'Full Pizza (4 Pcs)'
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('pizza-capsicum', 'pizza-burger', 'Capsicum Pizza', NULL, 'Fresh crunchy green capsicum strips with melted mozzarella.', '/images/items/capsicum-pizza.jpg', 9000, NULL, FALSE, 20, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 13)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('pizza-capsicum', '2 Slices', 9000, NULL, 500, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
SELECT 'extra-cheese', 'pizza-capsicum', mv.id, 'Extra Cheese', 2000, 0
FROM public.menu_variants mv WHERE mv.menu_item_id = 'pizza-capsicum' AND mv.label = '2 Slices'
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
SELECT 'extra-toppings', 'pizza-capsicum', mv.id, 'Extra Toppings', 1000, 1
FROM public.menu_variants mv WHERE mv.menu_item_id = 'pizza-capsicum' AND mv.label = '2 Slices'
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('pizza-capsicum', 'Full Pizza (4 Pcs)', 14000, NULL, 1000, NULL, 1)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
SELECT 'extra-cheese', 'pizza-capsicum', mv.id, 'Extra Cheese', 4000, 0
FROM public.menu_variants mv WHERE mv.menu_item_id = 'pizza-capsicum' AND mv.label = 'Full Pizza (4 Pcs)'
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
SELECT 'extra-toppings', 'pizza-capsicum', mv.id, 'Extra Toppings', 2000, 1
FROM public.menu_variants mv WHERE mv.menu_item_id = 'pizza-capsicum' AND mv.label = 'Full Pizza (4 Pcs)'
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('burger-aloo-tikki', 'pizza-burger', 'Aloo Tikki Burger', NULL, 'Crispy spiced aloo tikki patty, fresh lettuce, tomatoes & house burger sauce.', '/images/items/aloo-tikki-burger.jpg', 11000, NULL, FALSE, 20, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 14)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('burger-aloo-tikki', 'Burger', 11000, NULL, 1000, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('burger-mixed-veg', 'pizza-burger', 'Mixed Veg Burger', NULL, 'Crunchy mixed vegetable patty layered with fresh veggies and creamy dressing.', '/images/items/veg-burger.jpg', 11000, NULL, FALSE, 20, NULL, NULL, FALSE, FALSE, FALSE, FALSE, 15)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('burger-mixed-veg', 'Burger', 11000, NULL, 1000, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_items (id, category_id, name, local_name, description, image_url, selling_price_paise, parcel_charge_paise, no_parcel, prep_time_mins, scoop_slots, scoop_options, is_popular, is_weekend_only, is_seasonal, is_featured, display_order)
VALUES ('burger-pizza', 'pizza-burger', 'Burger Pizza', NULL, 'Best of both worlds — pizza herbs, melted cheese & veggies inside toasted burger buns.', '/images/items/burger-pizza.jpg', 11000, NULL, FALSE, 20, NULL, NULL, TRUE, FALSE, FALSE, TRUE, 16)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  local_name = EXCLUDED.local_name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  selling_price_paise = EXCLUDED.selling_price_paise,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  no_parcel = EXCLUDED.no_parcel,
  prep_time_mins = EXCLUDED.prep_time_mins,
  scoop_slots = EXCLUDED.scoop_slots,
  scoop_options = EXCLUDED.scoop_options,
  is_popular = EXCLUDED.is_popular,
  is_weekend_only = EXCLUDED.is_weekend_only,
  is_seasonal = EXCLUDED.is_seasonal,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_variants (menu_item_id, label, price_paise, price_label, parcel_charge_paise, image_url, display_order)
VALUES ('burger-pizza', 'Burger Pizza', 11000, NULL, 1000, NULL, 0)
ON CONFLICT (menu_item_id, label) DO UPDATE SET
  price_paise = EXCLUDED.price_paise,
  price_label = EXCLUDED.price_label,
  parcel_charge_paise = EXCLUDED.parcel_charge_paise,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;
INSERT INTO public.menu_addons (addon_key, menu_item_id, variant_id, name, price_paise, display_order)
SELECT 'extra-cheese', 'burger-pizza', mv.id, 'Extra Cheese', 2000, 0
FROM public.menu_variants mv WHERE mv.menu_item_id = 'burger-pizza' AND mv.label = 'Burger Pizza'
ON CONFLICT (menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key) DO UPDATE SET name = EXCLUDED.name, price_paise = EXCLUDED.price_paise, display_order = EXCLUDED.display_order;

COMMIT;

-- Summary: 16 categories, 149 menu items, 276 variants, 99 add-ons.