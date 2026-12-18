-- ============================================================================
-- Chill-In Tenali — Row Level Security & Authorization Helpers (Phase 1)
-- ============================================================================

-- Helper: returns active staff role for current authenticated user (or NULL)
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

-- Helper to record immutable audit log entries
CREATE OR REPLACE FUNCTION public.write_audit_log(
  p_action TEXT,
  p_entity_type TEXT,
  p_entity_id TEXT DEFAULT NULL,
  p_old_data JSONB DEFAULT NULL,
  p_new_data JSONB DEFAULT NULL
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_email TEXT;
  v_role TEXT;
BEGIN
  SELECT p.email, p.role_key INTO v_email, v_role
  FROM public.profiles p
  WHERE p.id = auth.uid();

  INSERT INTO public.audit_logs (actor_id, actor_email, actor_role, action, entity_type, entity_id, old_data, new_data)
  VALUES (auth.uid(), v_email, v_role, p_action, p_entity_type, p_entity_id, p_old_data, p_new_data);
END;
$$;

-- Enable RLS on ALL 22 tables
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

-- ============================================================================
-- STAFF ROLES & PROFILES
-- ============================================================================
DROP POLICY IF EXISTS "staff_roles_read" ON public.staff_roles;
CREATE POLICY "staff_roles_read" ON public.staff_roles
  FOR SELECT TO authenticated
  USING (public.is_active_staff());

DROP POLICY IF EXISTS "profiles_read_self_or_owner" ON public.profiles;
CREATE POLICY "profiles_read_self_or_owner" ON public.profiles
  FOR SELECT TO authenticated
  USING (id = auth.uid() OR public.has_staff_role(ARRAY['owner', 'manager']));

DROP POLICY IF EXISTS "profiles_owner_insert" ON public.profiles;
CREATE POLICY "profiles_owner_insert" ON public.profiles
  FOR INSERT TO authenticated
  WITH CHECK (public.has_staff_role(ARRAY['owner']));

-- Prevent staff from escalating or modifying their own role/permissions/active flag
DROP POLICY IF EXISTS "profiles_owner_update_others" ON public.profiles;
CREATE POLICY "profiles_owner_update_others" ON public.profiles
  FOR UPDATE TO authenticated
  USING (public.has_staff_role(ARRAY['owner']) AND id <> auth.uid())
  WITH CHECK (public.has_staff_role(ARRAY['owner']) AND id <> auth.uid());

-- ============================================================================
-- PUBLIC MENU VIEW (Excludes cost_price_paise!)
-- ============================================================================
CREATE OR REPLACE VIEW public.public_menu_items AS
SELECT
  id,
  category_id,
  name,
  local_name,
  description,
  image_url,
  selling_price_paise,
  parcel_charge_paise,
  no_parcel,
  prep_time_mins,
  daily_limit,
  sold_today,
  scoop_slots,
  scoop_options,
  is_popular,
  is_weekend_only,
  is_seasonal,
  is_featured,
  is_available,
  available_from,
  available_until,
  display_order
FROM public.menu_items
WHERE is_archived = FALSE;

CREATE OR REPLACE VIEW public.public_menu_variants AS
SELECT
  id,
  menu_item_id,
  label,
  price_paise,
  price_label,
  parcel_charge_paise,
  image_url,
  is_available,
  display_order
FROM public.menu_variants;

CREATE OR REPLACE VIEW public.public_store_settings AS
SELECT
  restaurant_name,
  short_name,
  logo_url,
  phone,
  whatsapp_phone,
  address,
  business_hours,
  timezone,
  currency,
  is_store_open,
  orders_paused,
  scheduled_ordering_enabled,
  store_closed_message,
  accepted_order_types,
  gst_enabled,
  gst_percent,
  prep_time_standard_mins,
  prep_time_pizza_mins
FROM public.store_settings
WHERE id = 1;

GRANT SELECT ON public.public_menu_items TO anon, authenticated;
GRANT SELECT ON public.public_menu_variants TO anon, authenticated;
GRANT SELECT ON public.public_store_settings TO anon, authenticated;

-- ============================================================================
-- CATEGORIES, MENU ITEMS, VARIANTS, ADDONS
-- ============================================================================
DROP POLICY IF EXISTS "categories_public_read" ON public.categories;
CREATE POLICY "categories_public_read" ON public.categories
  FOR SELECT TO anon, authenticated
  USING (is_archived = FALSE OR public.has_staff_role(ARRAY['owner', 'manager']));

DROP POLICY IF EXISTS "categories_staff_write" ON public.categories;
CREATE POLICY "categories_staff_write" ON public.categories
  FOR ALL TO authenticated
  USING (public.has_staff_role(ARRAY['owner', 'manager']))
  WITH CHECK (public.has_staff_role(ARRAY['owner', 'manager']));

-- Note: Direct SELECT on menu_items / menu_variants is restricted to staff (because cost_price_paise lives there);
-- public customers read via public_menu_items & public_menu_variants views!
DROP POLICY IF EXISTS "menu_items_staff_read" ON public.menu_items;
CREATE POLICY "menu_items_staff_read" ON public.menu_items
  FOR SELECT TO authenticated
  USING (public.is_active_staff());

DROP POLICY IF EXISTS "menu_items_staff_write" ON public.menu_items;
CREATE POLICY "menu_items_staff_write" ON public.menu_items
  FOR ALL TO authenticated
  USING (public.has_staff_role(ARRAY['owner', 'manager']))
  WITH CHECK (public.has_staff_role(ARRAY['owner', 'manager']));

DROP POLICY IF EXISTS "menu_variants_staff_read" ON public.menu_variants;
CREATE POLICY "menu_variants_staff_read" ON public.menu_variants
  FOR SELECT TO authenticated
  USING (public.is_active_staff());

DROP POLICY IF EXISTS "menu_variants_staff_write" ON public.menu_variants;
CREATE POLICY "menu_variants_staff_write" ON public.menu_variants
  FOR ALL TO authenticated
  USING (public.has_staff_role(ARRAY['owner', 'manager']))
  WITH CHECK (public.has_staff_role(ARRAY['owner', 'manager']));

DROP POLICY IF EXISTS "menu_addons_public_read" ON public.menu_addons;
CREATE POLICY "menu_addons_public_read" ON public.menu_addons
  FOR SELECT TO anon, authenticated
  USING (TRUE);

DROP POLICY IF EXISTS "menu_addons_staff_write" ON public.menu_addons;
CREATE POLICY "menu_addons_staff_write" ON public.menu_addons
  FOR ALL TO authenticated
  USING (public.has_staff_role(ARRAY['owner', 'manager']))
  WITH CHECK (public.has_staff_role(ARRAY['owner', 'manager']));

-- ============================================================================
-- OFFERS & TABLES (Public read limited to active offers; tables via RPC only)
-- ============================================================================
DROP POLICY IF EXISTS "offers_public_read" ON public.offers;
CREATE POLICY "offers_public_read" ON public.offers
  FOR SELECT TO anon, authenticated
  USING (
    (is_active = TRUE AND show_on_menu = TRUE AND (starts_at IS NULL OR starts_at <= NOW()) AND (ends_at IS NULL OR ends_at >= NOW()))
    OR public.has_staff_role(ARRAY['owner', 'manager', 'cashier'])
  );

DROP POLICY IF EXISTS "offers_staff_write" ON public.offers;
CREATE POLICY "offers_staff_write" ON public.offers
  FOR ALL TO authenticated
  USING (public.has_staff_role(ARRAY['owner', 'manager']))
  WITH CHECK (public.has_staff_role(ARRAY['owner', 'manager']));

DROP POLICY IF EXISTS "tables_staff_read" ON public.restaurant_tables;
CREATE POLICY "tables_staff_read" ON public.restaurant_tables
  FOR SELECT TO authenticated
  USING (public.is_active_staff());

DROP POLICY IF EXISTS "tables_staff_write" ON public.restaurant_tables;
CREATE POLICY "tables_staff_write" ON public.restaurant_tables
  FOR ALL TO authenticated
  USING (public.has_staff_role(ARRAY['owner', 'manager']))
  WITH CHECK (public.has_staff_role(ARRAY['owner', 'manager']));

-- ============================================================================
-- ORDERS, ORDER ITEMS, STATUS HISTORY (No direct anon table access!)
-- ============================================================================
DROP POLICY IF EXISTS "orders_staff_read" ON public.orders;
CREATE POLICY "orders_staff_read" ON public.orders
  FOR SELECT TO authenticated
  USING (public.is_active_staff());

DROP POLICY IF EXISTS "orders_staff_update" ON public.orders;
CREATE POLICY "orders_staff_update" ON public.orders
  FOR UPDATE TO authenticated
  USING (public.has_staff_role(ARRAY['owner', 'manager', 'cashier', 'kitchen']))
  WITH CHECK (public.has_staff_role(ARRAY['owner', 'manager', 'cashier', 'kitchen']));

DROP POLICY IF EXISTS "order_items_staff_read" ON public.order_items;
CREATE POLICY "order_items_staff_read" ON public.order_items
  FOR SELECT TO authenticated
  USING (public.is_active_staff());

DROP POLICY IF EXISTS "order_status_history_staff" ON public.order_status_history;
CREATE POLICY "order_status_history_staff" ON public.order_status_history
  FOR SELECT TO authenticated
  USING (public.is_active_staff());

-- ============================================================================
-- FINANCIAL TABLES (Strictly restricted; Kitchen has ZERO access)
-- ============================================================================
DROP POLICY IF EXISTS "payments_finance_read" ON public.payments;
CREATE POLICY "payments_finance_read" ON public.payments
  FOR SELECT TO authenticated
  USING (public.has_staff_role(ARRAY['owner', 'manager', 'cashier']));

DROP POLICY IF EXISTS "payments_finance_write" ON public.payments;
CREATE POLICY "payments_finance_write" ON public.payments
  FOR ALL TO authenticated
  USING (public.has_staff_role(ARRAY['owner', 'manager', 'cashier']))
  WITH CHECK (public.has_staff_role(ARRAY['owner', 'manager', 'cashier']));

DROP POLICY IF EXISTS "refunds_finance" ON public.refunds;
CREATE POLICY "refunds_finance" ON public.refunds
  FOR ALL TO authenticated
  USING (public.has_staff_role(ARRAY['owner', 'manager']))
  WITH CHECK (public.has_staff_role(ARRAY['owner', 'manager']));

DROP POLICY IF EXISTS "expenses_finance" ON public.expenses;
CREATE POLICY "expenses_finance" ON public.expenses
  FOR ALL TO authenticated
  USING (public.has_staff_role(ARRAY['owner', 'manager']))
  WITH CHECK (public.has_staff_role(ARRAY['owner', 'manager']));

DROP POLICY IF EXISTS "daily_closings_finance" ON public.daily_closings;
CREATE POLICY "daily_closings_finance" ON public.daily_closings
  FOR ALL TO authenticated
  USING (public.has_staff_role(ARRAY['owner', 'manager', 'cashier']))
  WITH CHECK (public.has_staff_role(ARRAY['owner', 'manager', 'cashier']));

-- ============================================================================
-- INVENTORY & RECIPES
-- ============================================================================
DROP POLICY IF EXISTS "inventory_items_staff" ON public.inventory_items;
CREATE POLICY "inventory_items_staff" ON public.inventory_items
  FOR ALL TO authenticated
  USING (public.has_staff_role(ARRAY['owner', 'manager']))
  WITH CHECK (public.has_staff_role(ARRAY['owner', 'manager']));

DROP POLICY IF EXISTS "inventory_tx_staff" ON public.inventory_transactions;
CREATE POLICY "inventory_tx_staff" ON public.inventory_transactions
  FOR ALL TO authenticated
  USING (public.has_staff_role(ARRAY['owner', 'manager']))
  WITH CHECK (public.has_staff_role(ARRAY['owner', 'manager']));

DROP POLICY IF EXISTS "product_recipes_staff" ON public.product_recipes;
CREATE POLICY "product_recipes_staff" ON public.product_recipes
  FOR ALL TO authenticated
  USING (public.has_staff_role(ARRAY['owner', 'manager']))
  WITH CHECK (public.has_staff_role(ARRAY['owner', 'manager']));

-- ============================================================================
-- STORE SETTINGS, FEEDBACK, NOTIFICATIONS, AUDIT LOGS
-- ============================================================================
DROP POLICY IF EXISTS "store_settings_staff_read" ON public.store_settings;
CREATE POLICY "store_settings_staff_read" ON public.store_settings
  FOR SELECT TO authenticated
  USING (public.is_active_staff());

DROP POLICY IF EXISTS "store_settings_owner_write" ON public.store_settings;
CREATE POLICY "store_settings_owner_write" ON public.store_settings
  FOR UPDATE TO authenticated
  USING (public.has_staff_role(ARRAY['owner']))
  WITH CHECK (public.has_staff_role(ARRAY['owner']));

DROP POLICY IF EXISTS "feedback_read" ON public.customer_feedback;
CREATE POLICY "feedback_read" ON public.customer_feedback
  FOR SELECT TO authenticated
  USING (public.has_staff_role(ARRAY['owner', 'manager']));

DROP POLICY IF EXISTS "feedback_moderate" ON public.customer_feedback;
CREATE POLICY "feedback_moderate" ON public.customer_feedback
  FOR UPDATE TO authenticated
  USING (public.has_staff_role(ARRAY['owner', 'manager']))
  WITH CHECK (public.has_staff_role(ARRAY['owner', 'manager']));

DROP POLICY IF EXISTS "notifications_staff" ON public.notifications;
CREATE POLICY "notifications_staff" ON public.notifications
  FOR ALL TO authenticated
  USING (public.is_active_staff() AND (public.current_staff_role() = ANY(target_roles)))
  WITH CHECK (public.is_active_staff());

DROP POLICY IF EXISTS "audit_logs_owner_read" ON public.audit_logs;
CREATE POLICY "audit_logs_owner_read" ON public.audit_logs
  FOR SELECT TO authenticated
  USING (public.has_staff_role(ARRAY['owner']));
