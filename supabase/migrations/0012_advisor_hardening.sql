-- ============================================================================
-- Migration 0012: Safe Supabase Security Advisor Hardening
-- Strictly additive & non-breaking.
--
-- NOTE on remaining Advisor notices (intentional by design):
--   * public_menu_items / public_menu_variants / public_store_settings views
--     INTENTIONALLY use definer privileges so anon customers can browse public
--     menu columns without ever having SELECT access to cost_price_paise or
--     private store_settings columns (e.g. wa_report_phone).
--   * submit_guest_order, validate_table_token, validate_coupon_code,
--     get_order_status_by_token, open_or_get_table_session,
--     create_table_service_request, create_guest_membership,
--     get_membership_by_token, submit_customer_feedback are intentionally
--     public-callable SECURITY DEFINER RPCs (no customer login required).
--   * Multiple Permissive Policies & Auth RLS Init Plan notices are Postgres
--     performance hints (not vulnerabilities) for very large tables.
-- ============================================================================

-- 1. Fix Function Search Path Mutable on public.set_updated_at()
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_proc p
    JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public' AND p.proname = 'set_updated_at'
  ) THEN
    ALTER FUNCTION public.set_updated_at() SET search_path = public, extensions;
  END IF;
END $$;

-- 2. Switch staff-only kitchen_orders_view to security_invoker = true
--    (authenticated staff already pass RLS on orders & order_items)
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_views
    WHERE schemaname = 'public' AND viewname = 'kitchen_orders_view'
  ) THEN
    ALTER VIEW public.kitchen_orders_view SET (security_invoker = true);
  END IF;
END $$;

NOTIFY pgrst, 'reload schema';
