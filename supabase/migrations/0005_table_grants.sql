-- ============================================================================
-- Chill-In Tenali — Explicit Schema & Table Grants (Fixes 42501 on Supabase)
-- ============================================================================
-- In newer Supabase projects, newly created tables may NOT have automatic
-- SELECT/INSERT/UPDATE/DELETE grants for `anon` or `authenticated`.
-- Row Level Security (RLS) ALWAYS remains enabled and enforces row-level roles!
-- ============================================================================

GRANT USAGE ON SCHEMA public TO anon, authenticated;

-- 1. Explicitly revoke direct access from `anon` on ALL private tables
REVOKE ALL ON TABLE
  public.staff_roles,
  public.profiles,
  public.menu_items,
  public.menu_variants,
  public.restaurant_tables,
  public.orders,
  public.order_items,
  public.order_status_history,
  public.payments,
  public.refunds,
  public.expenses,
  public.inventory_items,
  public.inventory_transactions,
  public.product_recipes,
  public.store_settings,
  public.customer_feedback,
  public.notifications,
  public.audit_logs,
  public.daily_closings
FROM anon;

-- 2. Public read-only access for guest menu browsing (RLS filters rows safely)
GRANT SELECT ON TABLE
  public.categories,
  public.menu_addons,
  public.offers
TO anon, authenticated;

-- Public views (hide cost_price_paise and private settings)
GRANT SELECT ON
  public.public_menu_items,
  public.public_menu_variants,
  public.public_store_settings
TO anon, authenticated;

-- 3. Authenticated role table privileges (STRICTLY gated by RLS policies!)
GRANT SELECT ON TABLE public.staff_roles TO authenticated;
GRANT SELECT, INSERT, UPDATE ON TABLE public.profiles TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
  public.categories,
  public.menu_items,
  public.menu_variants,
  public.menu_addons,
  public.restaurant_tables,
  public.offers,
  public.expenses,
  public.inventory_items,
  public.inventory_transactions,
  public.product_recipes,
  public.customer_feedback,
  public.notifications,
  public.daily_closings
TO authenticated;

GRANT SELECT, INSERT, UPDATE ON TABLE public.orders TO authenticated;
GRANT SELECT, INSERT ON TABLE public.order_items TO authenticated;
GRANT SELECT, INSERT ON TABLE public.order_status_history TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.payments TO authenticated;
GRANT SELECT, INSERT ON TABLE public.refunds TO authenticated;
GRANT SELECT, UPDATE ON TABLE public.store_settings TO authenticated;
GRANT SELECT ON TABLE public.audit_logs TO authenticated;

-- Sequence usage for order numbers (RPC is SECURITY DEFINER, keep safe)
GRANT USAGE, SELECT ON SEQUENCE public.order_daily_seq TO authenticated;
-- Keep execute permissions explicit on audit helper (only active staff can invoke)
REVOKE ALL ON FUNCTION public.write_audit_log(TEXT, TEXT, TEXT, JSONB, JSONB) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.write_audit_log(TEXT, TEXT, TEXT, JSONB, JSONB) TO authenticated;
