-- Add '5 Pcs' (₹130 = 13000 paise) variant to Chocolate Stuffed Cookies
INSERT INTO public.menu_variants (
  menu_item_id,
  label,
  price_paise,
  is_available,
  sort_order
)
VALUES (
  'cookie-choc-stuffed',
  '5 Pcs',
  13000,
  TRUE,
  3
)
ON CONFLICT (menu_item_id, label) DO UPDATE
SET price_paise = 13000,
    is_available = TRUE,
    sort_order = 3;

NOTIFY pgrst, 'reload schema';
