-- ============================================================================
-- Migration 0009: ₹500 Loyalty Stamp Minimum + Tables 1..10 + Complete Table RPC
-- Strictly additive & idempotent. Does NOT delete any existing records.
-- ============================================================================

-- 1. Update loyalty program reward & minimum qualifying order to ₹500 (50000 paise)
--    Keeps is_active untouched until Owner explicitly enables it.
UPDATE public.loyalty_programs
SET min_order_paise = 50000,
    reward_title = 'Free Sizzling Brownie',
    updated_at = NOW();

-- 2. Seed Dine-In Tables 1 to 10 (idempotent)
INSERT INTO public.restaurant_tables (table_number, display_label, seating_capacity, is_active)
VALUES
  ('1',  'Table 1',  4, TRUE),
  ('2',  'Table 2',  4, TRUE),
  ('3',  'Table 3',  4, TRUE),
  ('4',  'Table 4',  4, TRUE),
  ('5',  'Table 5',  4, TRUE),
  ('6',  'Table 6',  4, TRUE),
  ('7',  'Table 7',  4, TRUE),
  ('8',  'Table 8',  4, TRUE),
  ('9',  'Table 9',  4, TRUE),
  ('10', 'Table 10', 4, TRUE)
ON CONFLICT (table_number) DO NOTHING;

-- 3. Staff RPC: Complete all active dine-in orders for a table & close session
CREATE OR REPLACE FUNCTION public.complete_table_orders(p_table_number TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_clean TEXT := TRIM(COALESCE(p_table_number, ''));
  v_count INTEGER := 0;
  v_total BIGINT := 0;
BEGIN
  IF NOT public.has_staff_role(ARRAY['owner', 'manager', 'cashier']) THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;
  IF v_clean = '' THEN
    RAISE EXCEPTION 'Table number is required';
  END IF;

  SELECT COUNT(*), COALESCE(SUM(total_paise), 0)
  INTO v_count, v_total
  FROM public.orders
  WHERE table_number = v_clean
    AND order_type = 'dine_in'
    AND order_status NOT IN ('completed', 'cancelled', 'rejected');

  UPDATE public.orders
  SET order_status = 'completed',
      updated_at = NOW()
  WHERE table_number = v_clean
    AND order_type = 'dine_in'
    AND order_status NOT IN ('completed', 'cancelled', 'rejected');

  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'table_sessions') THEN
    UPDATE public.table_sessions
    SET status = 'closed',
        closed_at = NOW(),
        closed_by = auth.uid()
    WHERE table_number = v_clean
      AND status IN ('open', 'bill_requested');
  END IF;

  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'table_service_requests') THEN
    UPDATE public.table_service_requests
    SET status = 'resolved',
        handled_by = auth.uid(),
        handled_at = NOW()
    WHERE table_number = v_clean
      AND status <> 'resolved';
  END IF;

  RETURN jsonb_build_object(
    'ok', TRUE,
    'table_number', v_clean,
    'completed_orders', v_count,
    'combined_total_paise', v_total
  );
END;
$$;

REVOKE ALL ON FUNCTION public.complete_table_orders(TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.complete_table_orders(TEXT) TO authenticated;

NOTIFY pgrst, 'reload schema';
