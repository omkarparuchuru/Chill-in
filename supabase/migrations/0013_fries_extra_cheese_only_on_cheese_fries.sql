-- ============================================================================
-- Migration 0013: Keep "Extra Cheese" add-on ONLY on Cheese French Fries
-- Removes extra-cheese from Salted, Chat Masala, Spicy & Peri Peri fries.
-- ============================================================================

DELETE FROM public.menu_addons
WHERE addon_key = 'extra-cheese'
  AND menu_item_id IN (
    'fries-salted',
    'fries-chat-masala',
    'fries-spicy',
    'fries-peri-peri'
  );

NOTIFY pgrst, 'reload schema';
