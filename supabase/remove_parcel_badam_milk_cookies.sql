-- Remove parcel charges (set to ₹0) for Badam Milk and Cookies categories & items.
-- Safe & idempotent: run once in Supabase SQL Editor.

BEGIN;

UPDATE public.categories
SET parcel_charge_paise = 0
WHERE id IN ('badam-milk', 'cookies');

UPDATE public.menu_items
SET parcel_charge_paise = 0,
    updated_at = NOW()
WHERE category_id IN ('badam-milk', 'cookies');

UPDATE public.menu_variants
SET parcel_charge_paise = NULL
WHERE menu_item_id IN (
  SELECT id FROM public.menu_items WHERE category_id IN ('badam-milk', 'cookies')
);

COMMIT;

-- Verify:
SELECT c.id, c.parcel_charge_paise AS cat_parcel, m.name, m.parcel_charge_paise AS item_parcel
FROM public.categories c
LEFT JOIN public.menu_items m ON m.category_id = c.id
WHERE c.id IN ('badam-milk', 'cookies')
ORDER BY c.id, m.display_order;
