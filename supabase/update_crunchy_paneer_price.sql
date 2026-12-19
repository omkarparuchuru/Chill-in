-- Standalone price update: Crunchy Paneer (Sat & Sun) -> ₹130 (13000 paise)
-- Safe to run multiple times in Supabase SQL Editor.

BEGIN;

UPDATE public.menu_items
SET selling_price_paise = 13000,
    updated_at = NOW()
WHERE id = 'snack-crunchy-paneer';

UPDATE public.menu_variants
SET price_paise = 13000
WHERE menu_item_id = 'snack-crunchy-paneer'
  AND label = 'Regular';

COMMIT;

-- Verify:
SELECT mi.id, mi.name, mi.selling_price_paise, mv.label, mv.price_paise
FROM public.menu_items mi
LEFT JOIN public.menu_variants mv ON mv.menu_item_id = mi.id
WHERE mi.id = 'snack-crunchy-paneer';
