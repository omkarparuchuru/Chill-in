-- ============================================================================
-- CHILL-IN TENALI — COMPREHENSIVE PERMISSIONS, RLS & RPC MASTER MIGRATION
-- File: supabase/migrations/fix_all_permissions.sql
-- ============================================================================
-- Safe to run on an existing database:
--   • Deletes ZERO data.
--   • Keeps Row Level Security (RLS) ENABLED on ALL 22 tables.
--   • Uses strict least-privilege GRANTs (NO unrestricted GRANT ALL).
--   • Fixes `42501 permission denied` for profiles, staff_roles, categories,
--     menu_addons, offers, and all other admin/customer modules.
--   • Fixes PostgreSQL `NULL NOT IN (...)` role guard in POS & payment RPCs.
--   • Ensures helper functions are executable during RLS evaluation.
-- ============================================================================

BEGIN;

-- ----------------------------------------------------------------------------
-- 1. SCHEMA USAGE & SEQUENCE PRIVILEGES
-- ----------------------------------------------------------------------------
GRANT USAGE ON SCHEMA public TO anon, authenticated;

REVOKE ALL ON SEQUENCE public.order_daily_seq FROM PUBLIC, anon;
GRANT USAGE, SELECT ON SEQUENCE public.order_daily_seq TO authenticated;

-- ----------------------------------------------------------------------------
-- 2. ENABLE RLS ON ALL 22 TABLES (Safety guarantee)
-- ----------------------------------------------------------------------------
ALTER TABLE public.staff_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_addons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.restaurant_tables ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.offers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.refunds ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_recipes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.store_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customer_feedback ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_closings ENABLE ROW LEVEL SECURITY;

-- ----------------------------------------------------------------------------
-- 3. RESET & RE-APPLY LEAST-PRIVILEGE TABLE GRANTS (No GRANT ALL)
-- ----------------------------------------------------------------------------
REVOKE ALL ON TABLE
  public.staff_roles,
  public.profiles,
  public.categories,
  public.menu_items,
  public.menu_variants,
  public.menu_addons,
  public.restaurant_tables,
  public.offers,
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
FROM PUBLIC, anon, authenticated;

-- Public (anon) read-only access ONLY to non-sensitive public menu catalog
-- (RLS further restricts categories to non-archived and offers to active+public)
GRANT SELECT ON TABLE
  public.categories,
  public.menu_addons,
  public.offers
TO anon;

-- Public safe views (explicitly exclude cost_price_paise and private settings)
REVOKE ALL ON public.public_menu_items, public.public_menu_variants, public.public_store_settings FROM PUBLIC;
GRANT SELECT ON
  public.public_menu_items,
  public.public_menu_variants,
  public.public_store_settings
TO anon, authenticated;

-- Kitchen view: NEVER accessible to anon/public
REVOKE ALL ON public.kitchen_orders_view FROM PUBLIC, anon;
GRANT SELECT ON public.kitchen_orders_view TO authenticated;

-- Authenticated staff table privileges (strictly filtered by RLS role policies)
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
  public.product_recipes
TO authenticated;

GRANT SELECT, INSERT ON TABLE public.inventory_transactions TO authenticated;
GRANT SELECT, UPDATE ON TABLE public.orders TO authenticated;
GRANT SELECT ON TABLE public.order_items TO authenticated;
GRANT SELECT ON TABLE public.order_status_history TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.payments TO authenticated;
GRANT SELECT, INSERT ON TABLE public.refunds TO authenticated;
GRANT SELECT, UPDATE ON TABLE public.store_settings TO authenticated;
GRANT SELECT, UPDATE ON TABLE public.customer_feedback TO authenticated;
GRANT SELECT, UPDATE ON TABLE public.notifications TO authenticated;
GRANT SELECT ON TABLE public.audit_logs TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.daily_closings TO authenticated;

-- ----------------------------------------------------------------------------
-- 4. RLS HELPER FUNCTIONS (SECURITY DEFINER to avoid profiles recursion)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.current_staff_role()
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT p.role_key
  FROM public.profiles p
  WHERE p.id = auth.uid()
    AND p.is_active = TRUE
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.is_active_staff()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.current_staff_role() IS NOT NULL;
$$;

CREATE OR REPLACE FUNCTION public.has_staff_role(allowed_roles TEXT[])
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(public.current_staff_role() = ANY(allowed_roles), FALSE);
$$;

-- Required so anon RLS policies (e.g. categories, offers) can evaluate cleanly
GRANT EXECUTE ON FUNCTION public.current_staff_role() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.is_active_staff() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.has_staff_role(TEXT[]) TO anon, authenticated;

-- ----------------------------------------------------------------------------
-- 5. DROP & RECREATE CLEAN, CONFLICT-FREE RLS POLICIES FOR ALL 22 TABLES
-- ----------------------------------------------------------------------------

-- [1] staff_roles
DROP POLICY IF EXISTS "staff_roles_read" ON public.staff_roles;
CREATE POLICY "staff_roles_read" ON public.staff_roles
  FOR SELECT TO authenticated
  USING (public.is_active_staff());

-- [2] profiles (self read, owner/manager list, owner insert/update OTHERS only)
DROP POLICY IF EXISTS "profiles_read_self_or_owner" ON public.profiles;
CREATE POLICY "profiles_read_self_or_owner" ON public.profiles
  FOR SELECT TO authenticated
  USING (id = auth.uid() OR public.has_staff_role(ARRAY['owner', 'manager']));

DROP POLICY IF EXISTS "profiles_owner_insert" ON public.profiles;
CREATE POLICY "profiles_owner_insert" ON public.profiles
  FOR INSERT TO authenticated
  WITH CHECK (public.has_staff_role(ARRAY['owner']));

DROP POLICY IF EXISTS "profiles_owner_update_others" ON public.profiles;
CREATE POLICY "profiles_owner_update_others" ON public.profiles
  FOR UPDATE TO authenticated
  USING (public.has_staff_role(ARRAY['owner']) AND id <> auth.uid())
  WITH CHECK (public.has_staff_role(ARRAY['owner']) AND id <> auth.uid());

-- [3] categories
DROP POLICY IF EXISTS "categories_public_read" ON public.categories;
DROP POLICY IF EXISTS "categories_staff_write" ON public.categories;
DROP POLICY IF EXISTS "categories_staff_insert" ON public.categories;
DROP POLICY IF EXISTS "categories_staff_update" ON public.categories;
DROP POLICY IF EXISTS "categories_staff_delete" ON public.categories;
CREATE POLICY "categories_public_read" ON public.categories
  FOR SELECT TO anon, authenticated
  USING (is_archived = FALSE OR public.has_staff_role(ARRAY['owner', 'manager']));
CREATE POLICY "categories_staff_insert" ON public.categories
  FOR INSERT TO authenticated
  WITH CHECK (public.has_staff_role(ARRAY['owner', 'manager']));
CREATE POLICY "categories_staff_update" ON public.categories
  FOR UPDATE TO authenticated
  USING (public.has_staff_role(ARRAY['owner', 'manager']))
  WITH CHECK (public.has_staff_role(ARRAY['owner', 'manager']));
CREATE POLICY "categories_staff_delete" ON public.categories
  FOR DELETE TO authenticated
  USING (public.has_staff_role(ARRAY['owner', 'manager']));

-- [4] menu_items (anon uses public_menu_items view so cost_price_paise never leaks)
DROP POLICY IF EXISTS "menu_items_staff_read" ON public.menu_items;
DROP POLICY IF EXISTS "menu_items_staff_write" ON public.menu_items;
DROP POLICY IF EXISTS "menu_items_staff_insert" ON public.menu_items;
DROP POLICY IF EXISTS "menu_items_staff_update" ON public.menu_items;
DROP POLICY IF EXISTS "menu_items_staff_delete" ON public.menu_items;
CREATE POLICY "menu_items_staff_read" ON public.menu_items
  FOR SELECT TO authenticated
  USING (public.has_staff_role(ARRAY['owner', 'manager', 'cashier']));
CREATE POLICY "menu_items_staff_insert" ON public.menu_items
  FOR INSERT TO authenticated
  WITH CHECK (public.has_staff_role(ARRAY['owner', 'manager']));
CREATE POLICY "menu_items_staff_update" ON public.menu_items
  FOR UPDATE TO authenticated
  USING (public.has_staff_role(ARRAY['owner', 'manager']))
  WITH CHECK (public.has_staff_role(ARRAY['owner', 'manager']));
CREATE POLICY "menu_items_staff_delete" ON public.menu_items
  FOR DELETE TO authenticated
  USING (public.has_staff_role(ARRAY['owner', 'manager']));

-- [5] menu_variants (anon uses public_menu_variants view)
DROP POLICY IF EXISTS "menu_variants_staff_read" ON public.menu_variants;
DROP POLICY IF EXISTS "menu_variants_staff_write" ON public.menu_variants;
DROP POLICY IF EXISTS "menu_variants_staff_insert" ON public.menu_variants;
DROP POLICY IF EXISTS "menu_variants_staff_update" ON public.menu_variants;
DROP POLICY IF EXISTS "menu_variants_staff_delete" ON public.menu_variants;
CREATE POLICY "menu_variants_staff_read" ON public.menu_variants
  FOR SELECT TO authenticated
  USING (public.has_staff_role(ARRAY['owner', 'manager', 'cashier']));
CREATE POLICY "menu_variants_staff_insert" ON public.menu_variants
  FOR INSERT TO authenticated
  WITH CHECK (public.has_staff_role(ARRAY['owner', 'manager']));
CREATE POLICY "menu_variants_staff_update" ON public.menu_variants
  FOR UPDATE TO authenticated
  USING (public.has_staff_role(ARRAY['owner', 'manager']))
  WITH CHECK (public.has_staff_role(ARRAY['owner', 'manager']));
CREATE POLICY "menu_variants_staff_delete" ON public.menu_variants
  FOR DELETE TO authenticated
  USING (public.has_staff_role(ARRAY['owner', 'manager']));

-- [6] menu_addons
DROP POLICY IF EXISTS "menu_addons_public_read" ON public.menu_addons;
DROP POLICY IF EXISTS "menu_addons_staff_write" ON public.menu_addons;
DROP POLICY IF EXISTS "menu_addons_staff_insert" ON public.menu_addons;
DROP POLICY IF EXISTS "menu_addons_staff_update" ON public.menu_addons;
DROP POLICY IF EXISTS "menu_addons_staff_delete" ON public.menu_addons;
CREATE POLICY "menu_addons_public_read" ON public.menu_addons
  FOR SELECT TO anon, authenticated
  USING (is_available = TRUE OR public.has_staff_role(ARRAY['owner', 'manager']));
CREATE POLICY "menu_addons_staff_insert" ON public.menu_addons
  FOR INSERT TO authenticated
  WITH CHECK (public.has_staff_role(ARRAY['owner', 'manager']));
CREATE POLICY "menu_addons_staff_update" ON public.menu_addons
  FOR UPDATE TO authenticated
  USING (public.has_staff_role(ARRAY['owner', 'manager']))
  WITH CHECK (public.has_staff_role(ARRAY['owner', 'manager']));
CREATE POLICY "menu_addons_staff_delete" ON public.menu_addons
  FOR DELETE TO authenticated
  USING (public.has_staff_role(ARRAY['owner', 'manager']));

-- [7] restaurant_tables (anon validates QR token ONLY via validate_table_token RPC)
DROP POLICY IF EXISTS "tables_staff_read" ON public.restaurant_tables;
DROP POLICY IF EXISTS "tables_staff_write" ON public.restaurant_tables;
DROP POLICY IF EXISTS "tables_staff_insert" ON public.restaurant_tables;
DROP POLICY IF EXISTS "tables_staff_update" ON public.restaurant_tables;
DROP POLICY IF EXISTS "tables_staff_delete" ON public.restaurant_tables;
CREATE POLICY "tables_staff_read" ON public.restaurant_tables
  FOR SELECT TO authenticated
  USING (public.has_staff_role(ARRAY['owner', 'manager', 'cashier']));
CREATE POLICY "tables_staff_insert" ON public.restaurant_tables
  FOR INSERT TO authenticated
  WITH CHECK (public.has_staff_role(ARRAY['owner', 'manager']));
CREATE POLICY "tables_staff_update" ON public.restaurant_tables
  FOR UPDATE TO authenticated
  USING (public.has_staff_role(ARRAY['owner', 'manager']))
  WITH CHECK (public.has_staff_role(ARRAY['owner', 'manager']));
CREATE POLICY "tables_staff_delete" ON public.restaurant_tables
  FOR DELETE TO authenticated
  USING (public.has_staff_role(ARRAY['owner', 'manager']));

-- [8] offers
DROP POLICY IF EXISTS "offers_public_read" ON public.offers;
DROP POLICY IF EXISTS "offers_staff_write" ON public.offers;
DROP POLICY IF EXISTS "offers_staff_insert" ON public.offers;
DROP POLICY IF EXISTS "offers_staff_update" ON public.offers;
DROP POLICY IF EXISTS "offers_staff_delete" ON public.offers;
CREATE POLICY "offers_public_read" ON public.offers
  FOR SELECT TO anon, authenticated
  USING (
    (is_active = TRUE AND show_on_menu = TRUE AND (starts_at IS NULL OR starts_at <= NOW()) AND (ends_at IS NULL OR ends_at >= NOW()))
    OR public.has_staff_role(ARRAY['owner', 'manager', 'cashier'])
  );
CREATE POLICY "offers_staff_insert" ON public.offers
  FOR INSERT TO authenticated
  WITH CHECK (public.has_staff_role(ARRAY['owner', 'manager']));
CREATE POLICY "offers_staff_update" ON public.offers
  FOR UPDATE TO authenticated
  USING (public.has_staff_role(ARRAY['owner', 'manager']))
  WITH CHECK (public.has_staff_role(ARRAY['owner', 'manager']));
CREATE POLICY "offers_staff_delete" ON public.offers
  FOR DELETE TO authenticated
  USING (public.has_staff_role(ARRAY['owner', 'manager']));

-- [9] orders (kitchen reads strictly via get_kitchen_orders RPC; no anon access)
DROP POLICY IF EXISTS "orders_staff_read" ON public.orders;
DROP POLICY IF EXISTS "orders_staff_update" ON public.orders;
CREATE POLICY "orders_staff_read" ON public.orders
  FOR SELECT TO authenticated
  USING (public.has_staff_role(ARRAY['owner', 'manager', 'cashier']));
CREATE POLICY "orders_staff_update" ON public.orders
  FOR UPDATE TO authenticated
  USING (public.has_staff_role(ARRAY['owner', 'manager', 'cashier']))
  WITH CHECK (public.has_staff_role(ARRAY['owner', 'manager', 'cashier']));

-- [10] order_items (kitchen excluded)
DROP POLICY IF EXISTS "order_items_staff_read" ON public.order_items;
CREATE POLICY "order_items_staff_read" ON public.order_items
  FOR SELECT TO authenticated
  USING (public.has_staff_role(ARRAY['owner', 'manager', 'cashier']));

-- [11] order_status_history (kitchen excluded)
DROP POLICY IF EXISTS "order_status_history_staff" ON public.order_status_history;
CREATE POLICY "order_status_history_staff" ON public.order_status_history
  FOR SELECT TO authenticated
  USING (public.has_staff_role(ARRAY['owner', 'manager', 'cashier']));

-- [12] payments (kitchen excluded; only owner can delete)
DROP POLICY IF EXISTS "payments_finance_read" ON public.payments;
DROP POLICY IF EXISTS "payments_finance_write" ON public.payments;
DROP POLICY IF EXISTS "payments_finance_insert" ON public.payments;
DROP POLICY IF EXISTS "payments_finance_update" ON public.payments;
DROP POLICY IF EXISTS "payments_finance_delete" ON public.payments;
CREATE POLICY "payments_finance_read" ON public.payments
  FOR SELECT TO authenticated
  USING (public.has_staff_role(ARRAY['owner', 'manager', 'cashier']));
CREATE POLICY "payments_finance_insert" ON public.payments
  FOR INSERT TO authenticated
  WITH CHECK (public.has_staff_role(ARRAY['owner', 'manager', 'cashier']));
CREATE POLICY "payments_finance_update" ON public.payments
  FOR UPDATE TO authenticated
  USING (public.has_staff_role(ARRAY['owner', 'manager', 'cashier']))
  WITH CHECK (public.has_staff_role(ARRAY['owner', 'manager', 'cashier']));
CREATE POLICY "payments_finance_delete" ON public.payments
  FOR DELETE TO authenticated
  USING (public.has_staff_role(ARRAY['owner']));

-- [13] refunds (owner & manager only)
DROP POLICY IF EXISTS "refunds_finance" ON public.refunds;
DROP POLICY IF EXISTS "refunds_finance_read" ON public.refunds;
DROP POLICY IF EXISTS "refunds_finance_insert" ON public.refunds;
CREATE POLICY "refunds_finance_read" ON public.refunds
  FOR SELECT TO authenticated
  USING (public.has_staff_role(ARRAY['owner', 'manager']));
CREATE POLICY "refunds_finance_insert" ON public.refunds
  FOR INSERT TO authenticated
  WITH CHECK (public.has_staff_role(ARRAY['owner', 'manager']));

-- [14] expenses (owner & manager only)
DROP POLICY IF EXISTS "expenses_finance" ON public.expenses;
DROP POLICY IF EXISTS "expenses_finance_read" ON public.expenses;
DROP POLICY IF EXISTS "expenses_finance_insert" ON public.expenses;
DROP POLICY IF EXISTS "expenses_finance_update" ON public.expenses;
DROP POLICY IF EXISTS "expenses_finance_delete" ON public.expenses;
CREATE POLICY "expenses_finance_read" ON public.expenses
  FOR SELECT TO authenticated
  USING (public.has_staff_role(ARRAY['owner', 'manager']));
CREATE POLICY "expenses_finance_insert" ON public.expenses
  FOR INSERT TO authenticated
  WITH CHECK (public.has_staff_role(ARRAY['owner', 'manager']));
CREATE POLICY "expenses_finance_update" ON public.expenses
  FOR UPDATE TO authenticated
  USING (public.has_staff_role(ARRAY['owner', 'manager']))
  WITH CHECK (public.has_staff_role(ARRAY['owner', 'manager']));
CREATE POLICY "expenses_finance_delete" ON public.expenses
  FOR DELETE TO authenticated
  USING (public.has_staff_role(ARRAY['owner', 'manager']));

-- [15] inventory_items (owner & manager only)
DROP POLICY IF EXISTS "inventory_items_staff" ON public.inventory_items;
DROP POLICY IF EXISTS "inventory_items_read" ON public.inventory_items;
DROP POLICY IF EXISTS "inventory_items_write" ON public.inventory_items;
CREATE POLICY "inventory_items_staff" ON public.inventory_items
  FOR ALL TO authenticated
  USING (public.has_staff_role(ARRAY['owner', 'manager']))
  WITH CHECK (public.has_staff_role(ARRAY['owner', 'manager']));

-- [16] inventory_transactions (owner & manager read/insert only — append-only ledger)
DROP POLICY IF EXISTS "inventory_tx_staff" ON public.inventory_transactions;
DROP POLICY IF EXISTS "inventory_tx_read" ON public.inventory_transactions;
DROP POLICY IF EXISTS "inventory_tx_insert" ON public.inventory_transactions;
CREATE POLICY "inventory_tx_read" ON public.inventory_transactions
  FOR SELECT TO authenticated
  USING (public.has_staff_role(ARRAY['owner', 'manager']));
CREATE POLICY "inventory_tx_insert" ON public.inventory_transactions
  FOR INSERT TO authenticated
  WITH CHECK (public.has_staff_role(ARRAY['owner', 'manager']));

-- [17] product_recipes (owner & manager only)
DROP POLICY IF EXISTS "product_recipes_staff" ON public.product_recipes;
CREATE POLICY "product_recipes_staff" ON public.product_recipes
  FOR ALL TO authenticated
  USING (public.has_staff_role(ARRAY['owner', 'manager']))
  WITH CHECK (public.has_staff_role(ARRAY['owner', 'manager']));

-- [18] store_settings (anon uses public_store_settings view; only owner updates)
DROP POLICY IF EXISTS "store_settings_staff_read" ON public.store_settings;
DROP POLICY IF EXISTS "store_settings_owner_write" ON public.store_settings;
CREATE POLICY "store_settings_staff_read" ON public.store_settings
  FOR SELECT TO authenticated
  USING (public.is_active_staff());
CREATE POLICY "store_settings_owner_write" ON public.store_settings
  FOR UPDATE TO authenticated
  USING (public.has_staff_role(ARRAY['owner']))
  WITH CHECK (public.has_staff_role(ARRAY['owner']));

-- [19] customer_feedback (submissions via submit_customer_feedback RPC only)
DROP POLICY IF EXISTS "feedback_read" ON public.customer_feedback;
DROP POLICY IF EXISTS "feedback_moderate" ON public.customer_feedback;
CREATE POLICY "feedback_read" ON public.customer_feedback
  FOR SELECT TO authenticated
  USING (public.has_staff_role(ARRAY['owner', 'manager']));
CREATE POLICY "feedback_moderate" ON public.customer_feedback
  FOR UPDATE TO authenticated
  USING (public.has_staff_role(ARRAY['owner', 'manager']))
  WITH CHECK (public.has_staff_role(ARRAY['owner', 'manager']));

-- [20] notifications (role-targeted read & mark-read only)
DROP POLICY IF EXISTS "notifications_staff" ON public.notifications;
DROP POLICY IF EXISTS "notifications_staff_read" ON public.notifications;
DROP POLICY IF EXISTS "notifications_staff_update" ON public.notifications;
CREATE POLICY "notifications_staff_read" ON public.notifications
  FOR SELECT TO authenticated
  USING (public.is_active_staff() AND (public.current_staff_role() = ANY(target_roles)));
CREATE POLICY "notifications_staff_update" ON public.notifications
  FOR UPDATE TO authenticated
  USING (public.is_active_staff() AND (public.current_staff_role() = ANY(target_roles)))
  WITH CHECK (public.is_active_staff() AND (public.current_staff_role() = ANY(target_roles)));

-- [21] audit_logs (owner read-only; writes strictly via write_audit_log RPC)
DROP POLICY IF EXISTS "audit_logs_owner_read" ON public.audit_logs;
CREATE POLICY "audit_logs_owner_read" ON public.audit_logs
  FOR SELECT TO authenticated
  USING (public.has_staff_role(ARRAY['owner']));

-- [22] daily_closings (cashier reads/creates closing; manager updates; owner deletes)
DROP POLICY IF EXISTS "daily_closings_finance" ON public.daily_closings;
DROP POLICY IF EXISTS "daily_closings_read" ON public.daily_closings;
DROP POLICY IF EXISTS "daily_closings_insert" ON public.daily_closings;
DROP POLICY IF EXISTS "daily_closings_manage" ON public.daily_closings;
DROP POLICY IF EXISTS "daily_closings_delete" ON public.daily_closings;
CREATE POLICY "daily_closings_read" ON public.daily_closings
  FOR SELECT TO authenticated
  USING (public.has_staff_role(ARRAY['owner', 'manager', 'cashier']));
CREATE POLICY "daily_closings_insert" ON public.daily_closings
  FOR INSERT TO authenticated
  WITH CHECK (public.has_staff_role(ARRAY['owner', 'manager', 'cashier']));
CREATE POLICY "daily_closings_manage" ON public.daily_closings
  FOR UPDATE TO authenticated
  USING (public.has_staff_role(ARRAY['owner', 'manager']))
  WITH CHECK (public.has_staff_role(ARRAY['owner', 'manager']));
CREATE POLICY "daily_closings_delete" ON public.daily_closings
  FOR DELETE TO authenticated
  USING (public.has_staff_role(ARRAY['owner']));

-- ----------------------------------------------------------------------------
-- 6. NULL-SAFE ROLE CHECKS IN create_pos_order & record_payment
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.create_pos_order(
  p_items JSONB,
  p_order_type TEXT,
  p_table_number TEXT DEFAULT NULL,
  p_customer_name TEXT DEFAULT NULL,
  p_customer_phone TEXT DEFAULT NULL,
  p_special_instructions TEXT DEFAULT NULL,
  p_manual_discount_paise INTEGER DEFAULT 0,
  p_coupon_code TEXT DEFAULT NULL,
  p_payments JSONB DEFAULT '[]'::jsonb,
  p_idempotency_key TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_role TEXT := public.current_staff_role();
  v_settings public.store_settings%ROWTYPE;
  v_existing public.orders%ROWTYPE;
  v_order_type TEXT := LOWER(TRIM(COALESCE(p_order_type, 'counter')));
  v_item_in JSONB;
  v_menu_item public.menu_items%ROWTYPE;
  v_category public.categories%ROWTYPE;
  v_variant public.menu_variants%ROWTYPE;
  v_qty INTEGER;
  v_addon_rec public.menu_addons%ROWTYPE;
  v_addon_total INTEGER;
  v_addons_snapshot JSONB;
  v_unit_price INTEGER;
  v_parcel_each INTEGER;
  v_line_subtotal INTEGER;
  v_line_parcel INTEGER;
  v_subtotal INTEGER := 0;
  v_parcel_total INTEGER := 0;
  v_discount INTEGER := 0;
  v_offer_id UUID := NULL;
  v_tax INTEGER := 0;
  v_total INTEGER := 0;
  v_order_id UUID;
  v_order_number TEXT;
  v_prepared_lines JSONB := '[]'::jsonb;
  v_eval_items JSONB := '[]'::jsonb;
  v_line JSONB;
  v_pay JSONB;
  v_paid_total INTEGER := 0;
  v_cost_paise INTEGER;
  v_offer_res RECORD;
BEGIN
  IF NOT public.has_staff_role(ARRAY['owner', 'manager', 'cashier']) THEN
    RAISE EXCEPTION 'Not authorized to create POS orders' USING ERRCODE = '42501';
  END IF;

  IF p_idempotency_key IS NOT NULL AND TRIM(p_idempotency_key) <> '' THEN
    SELECT * INTO v_existing FROM public.orders WHERE idempotency_key = TRIM(p_idempotency_key) LIMIT 1;
    IF v_existing.id IS NOT NULL THEN
      RETURN jsonb_build_object('order_id', v_existing.id, 'order_number', v_existing.order_number, 'total_paise', v_existing.total_paise, 'duplicate', TRUE);
    END IF;
  END IF;

  SELECT * INTO v_settings FROM public.store_settings WHERE id = 1;
  IF v_order_type NOT IN ('dine_in', 'takeaway', 'counter', 'delivery') THEN
    v_order_type := 'counter';
  END IF;

  IF p_items IS NULL OR jsonb_array_length(p_items) = 0 THEN
    RAISE EXCEPTION 'POS cart is empty';
  END IF;

  FOR v_item_in IN SELECT * FROM jsonb_array_elements(p_items)
  LOOP
    v_qty := GREATEST(1, COALESCE((v_item_in->>'quantity')::INTEGER, 1));
    SELECT * INTO v_menu_item FROM public.menu_items WHERE id = v_item_in->>'menu_item_id';
    IF v_menu_item.id IS NULL THEN
      RAISE EXCEPTION 'Invalid menu item in POS cart';
    END IF;
    SELECT * INTO v_category FROM public.categories WHERE id = v_menu_item.category_id;

    v_variant := NULL;
    IF v_item_in->>'variant_label' IS NOT NULL THEN
      SELECT * INTO v_variant FROM public.menu_variants WHERE menu_item_id = v_menu_item.id AND label = v_item_in->>'variant_label' LIMIT 1;
    END IF;
    IF v_variant.id IS NULL THEN
      SELECT * INTO v_variant FROM public.menu_variants WHERE menu_item_id = v_menu_item.id ORDER BY display_order ASC LIMIT 1;
    END IF;
    IF v_variant.price_paise IS NULL THEN
      RAISE EXCEPTION '"%" has no configured selling price', v_menu_item.name;
    END IF;

    v_addon_total := 0;
    v_addons_snapshot := '[]'::jsonb;
    IF v_item_in ? 'addon_keys' AND jsonb_typeof(v_item_in->'addon_keys') = 'array' THEN
      FOR v_addon_rec IN
        SELECT * FROM public.menu_addons ma
        WHERE ma.menu_item_id = v_menu_item.id
          AND (ma.variant_id IS NULL OR ma.variant_id = v_variant.id)
          AND ma.addon_key IN (SELECT jsonb_array_elements_text(v_item_in->'addon_keys'))
      LOOP
        v_addon_total := v_addon_total + v_addon_rec.price_paise;
        v_addons_snapshot := v_addons_snapshot || jsonb_build_array(jsonb_build_object('id', v_addon_rec.addon_key, 'name', v_addon_rec.name, 'price_paise', v_addon_rec.price_paise));
      END LOOP;
    END IF;

    v_unit_price := v_variant.price_paise + v_addon_total;
    v_parcel_each := CASE WHEN v_order_type = 'takeaway' AND NOT v_menu_item.no_parcel
      THEN COALESCE(v_variant.parcel_charge_paise, v_menu_item.parcel_charge_paise, v_category.parcel_charge_paise, 0)
      ELSE 0 END;

    v_line_subtotal := v_unit_price * v_qty;
    v_line_parcel := v_parcel_each * v_qty;
    v_subtotal := v_subtotal + v_line_subtotal;
    v_parcel_total := v_parcel_total + v_line_parcel;
    v_cost_paise := public.calculate_item_unit_cost_paise(v_menu_item.id, v_variant.id);

    v_prepared_lines := v_prepared_lines || jsonb_build_array(jsonb_build_object(
      'menu_item_id', v_menu_item.id,
      'variant_id', v_variant.id,
      'item_name_snapshot', v_menu_item.name,
      'category_title_snapshot', v_category.title,
      'variant_label_snapshot', v_variant.label,
      'unit_price_paise', v_unit_price,
      'cost_price_paise', v_cost_paise,
      'parcel_charge_paise', v_parcel_each,
      'quantity', v_qty,
      'waffle_base', NULLIF(TRIM(COALESCE(v_item_in->>'waffle_base', '')), ''),
      'selected_scoops', CASE WHEN v_item_in ? 'selected_scoops' AND jsonb_typeof(v_item_in->'selected_scoops') = 'array' THEN v_item_in->'selected_scoops' ELSE NULL END,
      'addons_snapshot', v_addons_snapshot,
      'line_total_paise', v_line_subtotal + v_line_parcel
    ));
    v_eval_items := v_eval_items || jsonb_build_array(jsonb_build_object('menu_item_id', v_menu_item.id, 'category_id', v_category.id, 'line_subtotal_paise', v_line_subtotal));
  END LOOP;

  IF COALESCE(p_manual_discount_paise, 0) > 0 THEN
    IF v_role = 'cashier' AND p_manual_discount_paise > ROUND(v_subtotal * 0.15) THEN
      RAISE EXCEPTION 'Cashier manual discount cannot exceed 15%% of subtotal';
    END IF;
    v_discount := LEAST(p_manual_discount_paise, v_subtotal);
  ELSIF p_coupon_code IS NOT NULL AND TRIM(p_coupon_code) <> '' THEN
    SELECT * INTO v_offer_res FROM public.evaluate_offer_discount(p_coupon_code, v_subtotal, v_eval_items);
    IF NOT v_offer_res.is_valid THEN
      RAISE EXCEPTION '%', v_offer_res.message;
    END IF;
    v_offer_id := v_offer_res.offer_id;
    v_discount := v_offer_res.discount_paise;
  END IF;

  IF v_settings.gst_enabled AND v_settings.gst_percent > 0 THEN
    v_tax := ROUND(GREATEST(0, v_subtotal - v_discount) * (v_settings.gst_percent / 100.0))::INTEGER;
  END IF;
  v_total := GREATEST(0, v_subtotal - v_discount) + v_parcel_total + v_tax;
  v_order_number := public.generate_order_number();

  INSERT INTO public.orders (
    order_number, idempotency_key, source, order_type, table_number,
    customer_name, customer_phone, special_instructions, offer_id, coupon_code,
    subtotal_paise, parcel_paise, discount_paise, tax_paise, total_paise,
    order_status, payment_status, accepted_at, created_by
  )
  VALUES (
    v_order_number, NULLIF(TRIM(COALESCE(p_idempotency_key, '')), ''), 'pos', v_order_type,
    NULLIF(TRIM(COALESCE(p_table_number, '')), ''),
    NULLIF(TRIM(COALESCE(p_customer_name, '')), ''),
    NULLIF(TRIM(COALESCE(p_customer_phone, '')), ''),
    NULLIF(TRIM(COALESCE(p_special_instructions, '')), ''),
    v_offer_id,
    CASE WHEN v_offer_id IS NOT NULL THEN UPPER(TRIM(p_coupon_code)) ELSE NULL END,
    v_subtotal, v_parcel_total, v_discount, v_tax, v_total,
    'accepted', 'unpaid', NOW(), auth.uid()
  )
  RETURNING id INTO v_order_id;

  FOR v_line IN SELECT * FROM jsonb_array_elements(v_prepared_lines)
  LOOP
    INSERT INTO public.order_items (
      order_id, menu_item_id, variant_id, item_name_snapshot, category_title_snapshot,
      variant_label_snapshot, unit_price_paise, cost_price_paise, parcel_charge_paise,
      quantity, waffle_base, selected_scoops, addons_snapshot, line_total_paise
    )
    VALUES (
      v_order_id, v_line->>'menu_item_id', (v_line->>'variant_id')::UUID,
      v_line->>'item_name_snapshot', v_line->>'category_title_snapshot',
      v_line->>'variant_label_snapshot', (v_line->>'unit_price_paise')::INTEGER,
      NULLIF(v_line->>'cost_price_paise', '')::INTEGER,
      (v_line->>'parcel_charge_paise')::INTEGER, (v_line->>'quantity')::INTEGER,
      NULLIF(v_line->>'waffle_base', ''),
      CASE WHEN v_line->'selected_scoops' IS NOT NULL AND jsonb_typeof(v_line->'selected_scoops') = 'array'
        THEN ARRAY(SELECT jsonb_array_elements_text(v_line->'selected_scoops'))
        ELSE NULL END,
      v_line->'addons_snapshot', (v_line->>'line_total_paise')::INTEGER
    );

    UPDATE public.menu_items SET sold_today = sold_today + (v_line->>'quantity')::INTEGER
    WHERE id = v_line->>'menu_item_id';
  END LOOP;

  IF v_offer_id IS NOT NULL THEN
    UPDATE public.offers SET usage_count = usage_count + 1 WHERE id = v_offer_id;
  END IF;

  INSERT INTO public.order_status_history (order_id, from_status, to_status, notes, changed_by)
  VALUES (v_order_id, NULL, 'accepted', 'POS Counter order created', auth.uid());

  IF v_settings.inventory_deduction_stage = 'accepted' THEN
    PERFORM public.deduct_order_inventory_once(v_order_id);
  END IF;

  IF p_payments IS NOT NULL AND jsonb_typeof(p_payments) = 'array' THEN
    FOR v_pay IN SELECT * FROM jsonb_array_elements(p_payments)
    LOOP
      IF COALESCE((v_pay->>'amount_paise')::INTEGER, 0) > 0
         AND (v_pay->>'method') IN ('cash', 'upi', 'card') THEN
        INSERT INTO public.payments (
          order_id, method, amount_paise, status, reference_no, confirmed_by, confirmed_at, created_by
        )
        VALUES (
          v_order_id, v_pay->>'method', (v_pay->>'amount_paise')::INTEGER, 'confirmed',
          NULLIF(TRIM(COALESCE(v_pay->>'reference_no', '')), ''), auth.uid(), NOW(), auth.uid()
        );
        v_paid_total := v_paid_total + (v_pay->>'amount_paise')::INTEGER;
      END IF;
    END LOOP;
  END IF;

  IF v_paid_total > 0 THEN
    UPDATE public.orders
    SET
      paid_paise = v_paid_total,
      payment_status = CASE WHEN v_paid_total >= v_total THEN 'paid' ELSE 'partial' END,
      preferred_payment_method = CASE WHEN jsonb_array_length(p_payments) > 1 THEN 'split' ELSE p_payments->0->>'method' END
    WHERE id = v_order_id;
  END IF;

  RETURN jsonb_build_object(
    'order_id', v_order_id,
    'order_number', v_order_number,
    'subtotal_paise', v_subtotal,
    'parcel_paise', v_parcel_total,
    'discount_paise', v_discount,
    'tax_paise', v_tax,
    'total_paise', v_total,
    'paid_paise', v_paid_total,
    'duplicate', FALSE
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.record_payment(
  p_order_id UUID,
  p_method TEXT,
  p_amount_paise INTEGER,
  p_reference_no TEXT DEFAULT NULL,
  p_notes TEXT DEFAULT NULL,
  p_idempotency_key TEXT DEFAULT NULL,
  p_confirm_now BOOLEAN DEFAULT TRUE
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_order public.orders%ROWTYPE;
  v_existing public.payments%ROWTYPE;
  v_pay_id UUID;
  v_confirmed_total INTEGER;
  v_refunded_total INTEGER;
  v_net_paid INTEGER;
BEGIN
  IF NOT public.has_staff_role(ARRAY['owner', 'manager', 'cashier']) THEN
    RAISE EXCEPTION 'Unauthorized' USING ERRCODE = '42501';
  END IF;

  IF p_method NOT IN ('cash', 'upi', 'card', 'online') THEN
    RAISE EXCEPTION 'Invalid payment method';
  END IF;
  IF COALESCE(p_amount_paise, 0) <= 0 THEN
    RAISE EXCEPTION 'Payment amount must be positive';
  END IF;

  IF p_idempotency_key IS NOT NULL AND TRIM(p_idempotency_key) <> '' THEN
    SELECT * INTO v_existing FROM public.payments WHERE idempotency_key = TRIM(p_idempotency_key) LIMIT 1;
    IF v_existing.id IS NOT NULL THEN
      RETURN jsonb_build_object('payment_id', v_existing.id, 'duplicate', TRUE);
    END IF;
  END IF;

  SELECT * INTO v_order FROM public.orders WHERE id = p_order_id FOR UPDATE;
  IF v_order.id IS NULL THEN
    RAISE EXCEPTION 'Order not found';
  END IF;

  INSERT INTO public.payments (
    order_id, idempotency_key, method, amount_paise, status, reference_no, notes,
    confirmed_by, confirmed_at, created_by
  )
  VALUES (
    p_order_id, NULLIF(TRIM(COALESCE(p_idempotency_key, '')), ''), p_method, p_amount_paise,
    CASE WHEN p_confirm_now THEN 'confirmed' ELSE 'pending' END,
    NULLIF(TRIM(COALESCE(p_reference_no, '')), ''),
    NULLIF(TRIM(COALESCE(p_notes, '')), ''),
    CASE WHEN p_confirm_now THEN auth.uid() ELSE NULL END,
    CASE WHEN p_confirm_now THEN NOW() ELSE NULL END,
    auth.uid()
  )
  RETURNING id INTO v_pay_id;

  SELECT COALESCE(SUM(amount_paise), 0) INTO v_confirmed_total
  FROM public.payments WHERE order_id = p_order_id AND status = 'confirmed';
  SELECT COALESCE(SUM(amount_paise), 0) INTO v_refunded_total
  FROM public.refunds WHERE order_id = p_order_id;
  v_net_paid := GREATEST(0, v_confirmed_total - v_refunded_total);

  UPDATE public.orders
  SET
    paid_paise = v_confirmed_total,
    payment_status = CASE
      WHEN v_refunded_total >= v_confirmed_total AND v_confirmed_total > 0 THEN 'refunded'
      WHEN v_net_paid >= v_order.total_paise THEN 'paid'
      WHEN v_net_paid > 0 THEN 'partial'
      ELSE 'unpaid'
    END
  WHERE id = p_order_id;

  IF p_confirm_now THEN
    PERFORM public.write_audit_log(
      'payment_confirmed', 'payments', v_pay_id::TEXT, NULL,
      jsonb_build_object('order_number', v_order.order_number, 'method', p_method, 'amount_paise', p_amount_paise, 'reference_no', p_reference_no)
    );
  END IF;

  RETURN jsonb_build_object('payment_id', v_pay_id, 'paid_paise', v_confirmed_total, 'duplicate', FALSE);
END;
$$;

-- ----------------------------------------------------------------------------
-- 6B. COUNTER NOTIFICATION WHEN KITCHEN MARKS ORDER READY
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.transition_order_status(
  p_order_id UUID,
  p_next_status TEXT,
  p_notes TEXT DEFAULT NULL,
  p_cancel_reason TEXT DEFAULT NULL,
  p_estimated_prep_mins INTEGER DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_role TEXT := public.current_staff_role();
  v_order public.orders%ROWTYPE;
  v_settings public.store_settings%ROWTYPE;
  v_next TEXT := LOWER(TRIM(p_next_status));
BEGIN
  IF v_role IS NULL THEN
    RAISE EXCEPTION 'Unauthorized' USING ERRCODE = '42501';
  END IF;

  IF v_next NOT IN ('accepted', 'preparing', 'ready', 'served', 'completed', 'rejected', 'cancelled') THEN
    RAISE EXCEPTION 'Invalid target status: %', v_next;
  END IF;

  IF v_role = 'kitchen' AND v_next NOT IN ('accepted', 'preparing', 'ready') THEN
    RAISE EXCEPTION 'Kitchen staff can only update preparation status (accepted, preparing, ready)' USING ERRCODE = '42501';
  END IF;

  IF v_next IN ('cancelled', 'rejected') THEN
    IF v_role NOT IN ('owner', 'manager', 'cashier') THEN
      RAISE EXCEPTION 'Not authorized to cancel or reject orders' USING ERRCODE = '42501';
    END IF;
    IF p_cancel_reason IS NULL OR LENGTH(TRIM(p_cancel_reason)) < 3 THEN
      RAISE EXCEPTION 'A cancellation/rejection reason is required';
    END IF;
  END IF;

  SELECT * INTO v_order FROM public.orders WHERE id = p_order_id FOR UPDATE;
  IF v_order.id IS NULL THEN
    RAISE EXCEPTION 'Order not found';
  END IF;

  SELECT * INTO v_settings FROM public.store_settings WHERE id = 1;

  UPDATE public.orders
  SET
    order_status = v_next,
    cancel_reason = CASE WHEN v_next IN ('cancelled', 'rejected') THEN TRIM(p_cancel_reason) ELSE cancel_reason END,
    estimated_prep_mins = COALESCE(p_estimated_prep_mins, estimated_prep_mins),
    accepted_at = CASE WHEN v_next = 'accepted' AND accepted_at IS NULL THEN NOW() ELSE accepted_at END,
    preparing_at = CASE WHEN v_next = 'preparing' AND preparing_at IS NULL THEN NOW() ELSE preparing_at END,
    ready_at = CASE WHEN v_next = 'ready' AND ready_at IS NULL THEN NOW() ELSE ready_at END,
    completed_at = CASE WHEN v_next = 'completed' AND completed_at IS NULL THEN NOW() ELSE completed_at END,
    cancelled_at = CASE WHEN v_next IN ('cancelled', 'rejected') AND cancelled_at IS NULL THEN NOW() ELSE cancelled_at END
  WHERE id = p_order_id;

  IF (v_settings.inventory_deduction_stage = 'accepted' AND v_next IN ('accepted', 'preparing', 'ready', 'completed'))
     OR (v_settings.inventory_deduction_stage = 'preparing' AND v_next IN ('preparing', 'ready', 'completed')) THEN
    PERFORM public.deduct_order_inventory_once(p_order_id);
  END IF;

  IF v_next = 'completed' AND v_order.order_status <> 'completed' THEN
    UPDATE public.menu_items mi
    SET total_sold = mi.total_sold + agg.qty
    FROM (
      SELECT menu_item_id, SUM(quantity) AS qty
      FROM public.order_items
      WHERE order_id = p_order_id AND menu_item_id IS NOT NULL
      GROUP BY menu_item_id
    ) agg
    WHERE mi.id = agg.menu_item_id;
  END IF;

  INSERT INTO public.order_status_history (order_id, from_status, to_status, notes, changed_by)
  VALUES (
    p_order_id, v_order.order_status, v_next,
    COALESCE(NULLIF(TRIM(COALESCE(p_cancel_reason, '')), ''), NULLIF(TRIM(COALESCE(p_notes, '')), '')),
    auth.uid()
  );

  -- Alert counter/owner/manager instantly when kitchen marks order READY
  IF v_next = 'ready' AND v_order.order_status <> 'ready' THEN
    INSERT INTO public.notifications (type, title, message, reference_id, target_roles)
    VALUES (
      'system',
      'Order Ready: ' || v_order.order_number,
      UPPER(REPLACE(v_order.order_type, '_', '-')) ||
        CASE WHEN v_order.table_number IS NOT NULL THEN ' • Table ' || v_order.table_number ELSE '' END ||
        CASE WHEN v_order.customer_phone IS NOT NULL THEN ' • Notify customer on WhatsApp' ELSE ' • Ready for counter pickup' END,
      v_order.id::TEXT,
      ARRAY['owner', 'manager', 'cashier']
    );
  END IF;

  IF v_next IN ('cancelled', 'rejected') THEN
    PERFORM public.write_audit_log(
      'order_' || v_next,
      'orders',
      p_order_id::TEXT,
      jsonb_build_object('order_number', v_order.order_number, 'from_status', v_order.order_status, 'inventory_deducted', v_order.inventory_deducted),
      jsonb_build_object('to_status', v_next, 'reason', TRIM(p_cancel_reason), 'note', CASE WHEN v_order.preparing_at IS NOT NULL THEN 'Prepared/in-prep — stock NOT auto-restored' ELSE 'Cancelled before preparation' END)
    );
  END IF;

  RETURN jsonb_build_object('ok', TRUE, 'order_id', p_order_id, 'order_status', v_next);
END;
$$;

-- ----------------------------------------------------------------------------
-- 7. STRICT RPC EXECUTE PERMISSION MATRIX
-- ----------------------------------------------------------------------------
-- Internal-only helpers (never callable directly by anon or authenticated)
REVOKE ALL ON FUNCTION public.generate_order_number() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.calculate_item_unit_cost_paise(TEXT, UUID) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.deduct_order_inventory_once(UUID) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.evaluate_offer_discount(TEXT, INTEGER, JSONB) FROM PUBLIC, anon, authenticated;

-- Public guest-safe RPCs
REVOKE ALL ON FUNCTION public.validate_table_token(TEXT) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.validate_coupon_code(TEXT, INTEGER) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.submit_guest_order(JSONB, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.get_order_status_by_token(TEXT) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.submit_customer_feedback(INTEGER, INTEGER, INTEGER, TEXT, TEXT, TEXT) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.validate_table_token(TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.validate_coupon_code(TEXT, INTEGER) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.submit_guest_order(JSONB, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_order_status_by_token(TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.submit_customer_feedback(INTEGER, INTEGER, INTEGER, TEXT, TEXT, TEXT) TO anon, authenticated;

-- Staff-only RPCs (explicitly revoked from PUBLIC and anon!)
REVOKE ALL ON FUNCTION public.write_audit_log(TEXT, TEXT, TEXT, JSONB, JSONB) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.touch_last_login() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.get_kitchen_orders() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.transition_order_status(UUID, TEXT, TEXT, TEXT, INTEGER) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.create_pos_order(JSONB, TEXT, TEXT, TEXT, TEXT, TEXT, INTEGER, TEXT, JSONB, TEXT) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.record_payment(UUID, TEXT, INTEGER, TEXT, TEXT, TEXT, BOOLEAN) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.record_refund(UUID, INTEGER, TEXT, TEXT, UUID) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.record_inventory_transaction(UUID, TEXT, NUMERIC, INTEGER, TEXT) FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION public.write_audit_log(TEXT, TEXT, TEXT, JSONB, JSONB) TO authenticated;
GRANT EXECUTE ON FUNCTION public.touch_last_login() TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_kitchen_orders() TO authenticated;
GRANT EXECUTE ON FUNCTION public.transition_order_status(UUID, TEXT, TEXT, TEXT, INTEGER) TO authenticated;
GRANT EXECUTE ON FUNCTION public.create_pos_order(JSONB, TEXT, TEXT, TEXT, TEXT, TEXT, INTEGER, TEXT, JSONB, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.record_payment(UUID, TEXT, INTEGER, TEXT, TEXT, TEXT, BOOLEAN) TO authenticated;
GRANT EXECUTE ON FUNCTION public.record_refund(UUID, INTEGER, TEXT, TEXT, UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.record_inventory_transaction(UUID, TEXT, NUMERIC, INTEGER, TEXT) TO authenticated;

-- ----------------------------------------------------------------------------
-- 8. STORAGE BUCKETS & POLICIES (Idempotent)
-- ----------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('menu-images', 'menu-images', TRUE, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']),
  ('expense-receipts', 'expense-receipts', FALSE, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf'])
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "menu_images_public_read" ON storage.objects;
DROP POLICY IF EXISTS "menu_images_staff_write" ON storage.objects;
DROP POLICY IF EXISTS "menu_images_staff_update" ON storage.objects;
DROP POLICY IF EXISTS "menu_images_staff_delete" ON storage.objects;
CREATE POLICY "menu_images_public_read" ON storage.objects
  FOR SELECT TO public
  USING (bucket_id = 'menu-images');
CREATE POLICY "menu_images_staff_write" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'menu-images' AND public.has_staff_role(ARRAY['owner', 'manager']));
CREATE POLICY "menu_images_staff_update" ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id = 'menu-images' AND public.has_staff_role(ARRAY['owner', 'manager']))
  WITH CHECK (bucket_id = 'menu-images' AND public.has_staff_role(ARRAY['owner', 'manager']));
CREATE POLICY "menu_images_staff_delete" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'menu-images' AND public.has_staff_role(ARRAY['owner', 'manager']));

DROP POLICY IF EXISTS "expense_receipts_finance_read" ON storage.objects;
DROP POLICY IF EXISTS "expense_receipts_finance_write" ON storage.objects;
DROP POLICY IF EXISTS "expense_receipts_finance_delete" ON storage.objects;
CREATE POLICY "expense_receipts_finance_read" ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id = 'expense-receipts' AND public.has_staff_role(ARRAY['owner', 'manager']));
CREATE POLICY "expense_receipts_finance_write" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'expense-receipts' AND public.has_staff_role(ARRAY['owner', 'manager']));
CREATE POLICY "expense_receipts_finance_delete" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'expense-receipts' AND public.has_staff_role(ARRAY['owner', 'manager']));

-- ----------------------------------------------------------------------------
-- 9. REALTIME PUBLICATIONS (Idempotent)
-- ----------------------------------------------------------------------------
DO $$
DECLARE
  v_table TEXT;
  v_tables TEXT[] := ARRAY[
    'categories',
    'menu_items',
    'menu_variants',
    'store_settings',
    'orders',
    'notifications',
    'inventory_items',
    'offers'
  ];
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
    FOREACH v_table IN ARRAY v_tables LOOP
      BEGIN
        EXECUTE format('ALTER PUBLICATION supabase_realtime ADD TABLE public.%I', v_table);
      EXCEPTION WHEN duplicate_object THEN
        NULL;
      END;
    END LOOP;
  END IF;
END;
$$;

-- ----------------------------------------------------------------------------
-- 10. REFRESH POSTGREST SCHEMA CACHE
-- ----------------------------------------------------------------------------
NOTIFY pgrst, 'reload schema';

COMMIT;
