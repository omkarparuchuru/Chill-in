-- ============================================================================
-- Chill-In Tenali — Complete Restaurant Management System Schema (Phase 1)
-- Currency: INR (stored in integer paise: 1 INR = 100 paise)
-- Business Timezone: Asia/Kolkata
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Shared updated_at trigger helper
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- 1. STAFF ROLES
CREATE TABLE IF NOT EXISTS public.staff_roles (
  role_key TEXT PRIMARY KEY CHECK (role_key IN ('owner', 'manager', 'cashier', 'kitchen')),
  display_name TEXT NOT NULL,
  description TEXT NOT NULL,
  permissions JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO public.staff_roles (role_key, display_name, description, permissions)
VALUES
  ('owner', 'Owner', 'Full access to all modules, financials, staff management, and store settings.',
   '{"dashboard":true,"orders":true,"pos":true,"kitchen":true,"menu":true,"categories":true,"inventory":true,"collections":true,"daily_closing":true,"expenses":true,"analytics":true,"profit":true,"offers":true,"tables":true,"feedback":true,"staff":true,"reports":true,"settings":true,"audit":true}'::jsonb),
  ('manager', 'Manager', 'Manage orders, menu, categories, inventory, offers, and permitted reports.',
   '{"dashboard":true,"orders":true,"pos":true,"kitchen":true,"menu":true,"categories":true,"inventory":true,"collections":true,"daily_closing":true,"expenses":true,"analytics":true,"profit":false,"offers":true,"tables":true,"feedback":true,"staff":false,"reports":true,"settings":false,"audit":false}'::jsonb),
  ('cashier', 'Cashier', 'Manage POS billing, counter orders, payments, and permitted collection records.',
   '{"dashboard":false,"orders":true,"pos":true,"kitchen":false,"menu":false,"categories":false,"inventory":false,"collections":true,"daily_closing":true,"expenses":false,"analytics":false,"profit":false,"offers":false,"tables":true,"feedback":false,"staff":false,"reports":false,"settings":false,"audit":false}'::jsonb),
  ('kitchen', 'Kitchen Staff', 'View kitchen orders and update food preparation status only.',
   '{"dashboard":false,"orders":false,"pos":false,"kitchen":true,"menu":false,"categories":false,"inventory":false,"collections":false,"daily_closing":false,"expenses":false,"analytics":false,"profit":false,"offers":false,"tables":false,"feedback":false,"staff":false,"reports":false,"settings":false,"audit":false}'::jsonb)
ON CONFLICT (role_key) DO UPDATE SET
  display_name = EXCLUDED.display_name,
  description = EXCLUDED.description,
  permissions = EXCLUDED.permissions;

-- 2. PROFILES (Staff accounts linked to auth.users; zero public registration)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT,
  role_key TEXT NOT NULL REFERENCES public.staff_roles(role_key),
  custom_permissions JSONB,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  last_login_at TIMESTAMPTZ,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 3. CATEGORIES
CREATE TABLE IF NOT EXISTS public.categories (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  group_name TEXT NOT NULL,
  front_section_id TEXT NOT NULL,
  subtitle TEXT NOT NULL DEFAULT '',
  badge TEXT NOT NULL DEFAULT '',
  image_url TEXT NOT NULL DEFAULT '',
  parcel_charge_paise INTEGER NOT NULL DEFAULT 0 CHECK (parcel_charge_paise >= 0),
  prep_time_label TEXT NOT NULL DEFAULT '15 to 20 mins',
  waffle_bases TEXT[] DEFAULT NULL,
  category_addons JSONB DEFAULT NULL,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_paused BOOLEAN NOT NULL DEFAULT FALSE,
  is_archived BOOLEAN NOT NULL DEFAULT FALSE,
  available_from TIME DEFAULT NULL,
  available_until TIME DEFAULT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_categories_order ON public.categories(display_order) WHERE is_archived = FALSE;

CREATE TRIGGER trg_categories_updated_at
  BEFORE UPDATE ON public.categories
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 4. MENU ITEMS
CREATE TABLE IF NOT EXISTS public.menu_items (
  id TEXT PRIMARY KEY,
  category_id TEXT NOT NULL REFERENCES public.categories(id) ON DELETE RESTRICT,
  name TEXT NOT NULL,
  local_name TEXT DEFAULT NULL,
  description TEXT NOT NULL DEFAULT '',
  image_url TEXT NOT NULL DEFAULT '',
  selling_price_paise INTEGER DEFAULT NULL CHECK (selling_price_paise IS NULL OR selling_price_paise >= 0),
  cost_price_paise INTEGER DEFAULT NULL CHECK (cost_price_paise IS NULL OR cost_price_paise >= 0),
  parcel_charge_paise INTEGER DEFAULT NULL CHECK (parcel_charge_paise IS NULL OR parcel_charge_paise >= 0),
  no_parcel BOOLEAN NOT NULL DEFAULT FALSE,
  prep_time_mins INTEGER NOT NULL DEFAULT 15 CHECK (prep_time_mins >= 0),
  daily_limit INTEGER DEFAULT NULL CHECK (daily_limit IS NULL OR daily_limit > 0),
  sold_today INTEGER NOT NULL DEFAULT 0 CHECK (sold_today >= 0),
  track_inventory BOOLEAN NOT NULL DEFAULT FALSE,
  auto_sold_out BOOLEAN NOT NULL DEFAULT TRUE,
  stock_quantity NUMERIC(12,3) DEFAULT NULL CHECK (stock_quantity IS NULL OR stock_quantity >= 0),
  scoop_slots INTEGER DEFAULT NULL CHECK (scoop_slots IS NULL OR scoop_slots > 0),
  scoop_options TEXT[] DEFAULT NULL,
  is_popular BOOLEAN NOT NULL DEFAULT FALSE,
  is_weekend_only BOOLEAN NOT NULL DEFAULT FALSE,
  is_seasonal BOOLEAN NOT NULL DEFAULT FALSE,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_available BOOLEAN NOT NULL DEFAULT TRUE,
  is_archived BOOLEAN NOT NULL DEFAULT FALSE,
  available_from TIME DEFAULT NULL,
  available_until TIME DEFAULT NULL,
  display_order INTEGER NOT NULL DEFAULT 0,
  total_sold INTEGER NOT NULL DEFAULT 0 CHECK (total_sold >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_menu_items_category ON public.menu_items(category_id, display_order) WHERE is_archived = FALSE;
CREATE INDEX IF NOT EXISTS idx_menu_items_available ON public.menu_items(is_available) WHERE is_archived = FALSE;

CREATE TRIGGER trg_menu_items_updated_at
  BEFORE UPDATE ON public.menu_items
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 5. MENU VARIANTS
CREATE TABLE IF NOT EXISTS public.menu_variants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  menu_item_id TEXT NOT NULL REFERENCES public.menu_items(id) ON DELETE CASCADE,
  label TEXT NOT NULL,
  price_paise INTEGER DEFAULT NULL CHECK (price_paise IS NULL OR price_paise >= 0),
  cost_price_paise INTEGER DEFAULT NULL CHECK (cost_price_paise IS NULL OR cost_price_paise >= 0),
  price_label TEXT DEFAULT NULL,
  parcel_charge_paise INTEGER DEFAULT NULL CHECK (parcel_charge_paise IS NULL OR parcel_charge_paise >= 0),
  image_url TEXT DEFAULT NULL,
  is_available BOOLEAN NOT NULL DEFAULT TRUE,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (menu_item_id, label)
);

CREATE INDEX IF NOT EXISTS idx_menu_variants_item ON public.menu_variants(menu_item_id, display_order);

CREATE TRIGGER trg_menu_variants_updated_at
  BEFORE UPDATE ON public.menu_variants
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 6. MENU ADDONS (Scoped to a menu_item or a specific menu_variant)
CREATE TABLE IF NOT EXISTS public.menu_addons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  addon_key TEXT NOT NULL,
  menu_item_id TEXT NOT NULL REFERENCES public.menu_items(id) ON DELETE CASCADE,
  variant_id UUID REFERENCES public.menu_variants(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  price_paise INTEGER NOT NULL CHECK (price_paise >= 0),
  is_available BOOLEAN NOT NULL DEFAULT TRUE,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_menu_addons_unique_scope
  ON public.menu_addons(menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), addon_key);

CREATE TRIGGER trg_menu_addons_updated_at
  BEFORE UPDATE ON public.menu_addons
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 7. RESTAURANT TABLES (QR Ordering)
CREATE TABLE IF NOT EXISTS public.restaurant_tables (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  table_number TEXT NOT NULL UNIQUE,
  display_label TEXT NOT NULL DEFAULT '',
  table_token TEXT NOT NULL UNIQUE DEFAULT encode(gen_random_bytes(12), 'hex'),
  seating_capacity INTEGER NOT NULL DEFAULT 4 CHECK (seating_capacity > 0),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_restaurant_tables_updated_at
  BEFORE UPDATE ON public.restaurant_tables
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 8. OFFERS & DISCOUNTS
CREATE TABLE IF NOT EXISTS public.offers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  offer_type TEXT NOT NULL CHECK (offer_type IN ('percentage', 'fixed', 'combo', 'category', 'product', 'coupon')),
  coupon_code TEXT UNIQUE,
  discount_percent NUMERIC(5,2) CHECK (discount_percent IS NULL OR (discount_percent >= 0 AND discount_percent <= 100)),
  discount_paise INTEGER CHECK (discount_paise IS NULL OR discount_paise >= 0),
  max_discount_paise INTEGER CHECK (max_discount_paise IS NULL OR max_discount_paise >= 0),
  min_order_paise INTEGER NOT NULL DEFAULT 0 CHECK (min_order_paise >= 0),
  target_category_id TEXT REFERENCES public.categories(id) ON DELETE SET NULL,
  target_item_id TEXT REFERENCES public.menu_items(id) ON DELETE SET NULL,
  usage_limit INTEGER CHECK (usage_limit IS NULL OR usage_limit > 0),
  usage_count INTEGER NOT NULL DEFAULT 0 CHECK (usage_count >= 0),
  starts_at TIMESTAMPTZ DEFAULT NULL,
  ends_at TIMESTAMPTZ DEFAULT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  show_on_menu BOOLEAN NOT NULL DEFAULT TRUE,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_offers_updated_at
  BEFORE UPDATE ON public.offers
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 9. ORDERS
CREATE SEQUENCE IF NOT EXISTS public.order_daily_seq START 1;

CREATE TABLE IF NOT EXISTS public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number TEXT NOT NULL UNIQUE,
  order_token TEXT NOT NULL UNIQUE DEFAULT encode(gen_random_bytes(16), 'hex'),
  idempotency_key TEXT UNIQUE,
  source TEXT NOT NULL DEFAULT 'web' CHECK (source IN ('web', 'qr', 'pos')),
  order_type TEXT NOT NULL CHECK (order_type IN ('dine_in', 'takeaway', 'counter', 'delivery')),
  table_id UUID REFERENCES public.restaurant_tables(id) ON DELETE SET NULL,
  table_number TEXT DEFAULT NULL,
  customer_name TEXT DEFAULT NULL,
  customer_phone TEXT DEFAULT NULL,
  special_instructions TEXT DEFAULT NULL,
  offer_id UUID REFERENCES public.offers(id) ON DELETE SET NULL,
  coupon_code TEXT DEFAULT NULL,
  subtotal_paise INTEGER NOT NULL DEFAULT 0 CHECK (subtotal_paise >= 0),
  parcel_paise INTEGER NOT NULL DEFAULT 0 CHECK (parcel_paise >= 0),
  discount_paise INTEGER NOT NULL DEFAULT 0 CHECK (discount_paise >= 0),
  tax_paise INTEGER NOT NULL DEFAULT 0 CHECK (tax_paise >= 0),
  total_paise INTEGER NOT NULL DEFAULT 0 CHECK (total_paise >= 0),
  paid_paise INTEGER NOT NULL DEFAULT 0 CHECK (paid_paise >= 0),
  order_status TEXT NOT NULL DEFAULT 'new' CHECK (order_status IN ('new', 'accepted', 'preparing', 'ready', 'served', 'completed', 'rejected', 'cancelled')),
  payment_status TEXT NOT NULL DEFAULT 'unpaid' CHECK (payment_status IN ('unpaid', 'partial', 'paid', 'refunded')),
  preferred_payment_method TEXT DEFAULT NULL CHECK (preferred_payment_method IS NULL OR preferred_payment_method IN ('cash', 'upi', 'card', 'split', 'online', 'pay_at_counter')),
  estimated_prep_mins INTEGER NOT NULL DEFAULT 15 CHECK (estimated_prep_mins >= 0),
  inventory_deducted BOOLEAN NOT NULL DEFAULT FALSE,
  inventory_deducted_at TIMESTAMPTZ DEFAULT NULL,
  cancel_reason TEXT DEFAULT NULL,
  accepted_at TIMESTAMPTZ DEFAULT NULL,
  preparing_at TIMESTAMPTZ DEFAULT NULL,
  ready_at TIMESTAMPTZ DEFAULT NULL,
  completed_at TIMESTAMPTZ DEFAULT NULL,
  cancelled_at TIMESTAMPTZ DEFAULT NULL,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders(order_status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON public.orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_table ON public.orders(table_id) WHERE table_id IS NOT NULL;

CREATE TRIGGER trg_orders_updated_at
  BEFORE UPDATE ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 10. ORDER ITEMS (Immutable snapshots)
CREATE TABLE IF NOT EXISTS public.order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  menu_item_id TEXT REFERENCES public.menu_items(id) ON DELETE SET NULL,
  variant_id UUID REFERENCES public.menu_variants(id) ON DELETE SET NULL,
  item_name_snapshot TEXT NOT NULL,
  category_title_snapshot TEXT NOT NULL DEFAULT '',
  variant_label_snapshot TEXT NOT NULL DEFAULT '',
  unit_price_paise INTEGER NOT NULL CHECK (unit_price_paise >= 0),
  cost_price_paise INTEGER DEFAULT NULL CHECK (cost_price_paise IS NULL OR cost_price_paise >= 0),
  parcel_charge_paise INTEGER NOT NULL DEFAULT 0 CHECK (parcel_charge_paise >= 0),
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  waffle_base TEXT DEFAULT NULL,
  selected_scoops TEXT[] DEFAULT NULL,
  addons_snapshot JSONB NOT NULL DEFAULT '[]'::jsonb,
  line_total_paise INTEGER NOT NULL CHECK (line_total_paise >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_order_items_order ON public.order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_order_items_menu_item ON public.order_items(menu_item_id);

-- 11. ORDER STATUS HISTORY
CREATE TABLE IF NOT EXISTS public.order_status_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  from_status TEXT,
  to_status TEXT NOT NULL,
  notes TEXT DEFAULT NULL,
  changed_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_order_status_history_order ON public.order_status_history(order_id, created_at);

-- 12. PAYMENTS
CREATE TABLE IF NOT EXISTS public.payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  idempotency_key TEXT UNIQUE,
  method TEXT NOT NULL CHECK (method IN ('cash', 'upi', 'card', 'online')),
  amount_paise INTEGER NOT NULL CHECK (amount_paise > 0),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'failed', 'refunded')),
  reference_no TEXT DEFAULT NULL,
  notes TEXT DEFAULT NULL,
  confirmed_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  confirmed_at TIMESTAMPTZ DEFAULT NULL,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_payments_order ON public.payments(order_id);
CREATE INDEX IF NOT EXISTS idx_payments_status_date ON public.payments(status, confirmed_at DESC);

CREATE TRIGGER trg_payments_updated_at
  BEFORE UPDATE ON public.payments
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 13. REFUNDS
CREATE TABLE IF NOT EXISTS public.refunds (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  payment_id UUID REFERENCES public.payments(id) ON DELETE SET NULL,
  amount_paise INTEGER NOT NULL CHECK (amount_paise > 0),
  method TEXT NOT NULL CHECK (method IN ('cash', 'upi', 'card', 'online')),
  reason TEXT NOT NULL,
  refunded_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_refunds_order ON public.refunds(order_id);

-- 14. EXPENSES
CREATE TABLE IF NOT EXISTS public.expenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN (
    'Raw materials',
    'Ingredients',
    'Packaging',
    'Electricity',
    'Rent',
    'Staff salaries',
    'Transportation',
    'Maintenance',
    'Marketing',
    'Miscellaneous'
  )),
  amount_paise INTEGER NOT NULL CHECK (amount_paise > 0),
  expense_date DATE NOT NULL DEFAULT (NOW() AT TIME ZONE 'Asia/Kolkata')::date,
  payment_method TEXT NOT NULL CHECK (payment_method IN ('cash', 'upi', 'card', 'bank_transfer')),
  description TEXT DEFAULT NULL,
  receipt_url TEXT DEFAULT NULL,
  recorded_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_expenses_date ON public.expenses(expense_date DESC);

CREATE TRIGGER trg_expenses_updated_at
  BEFORE UPDATE ON public.expenses
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 15. INVENTORY ITEMS
CREATE TABLE IF NOT EXISTS public.inventory_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  unit TEXT NOT NULL CHECK (unit IN ('grams', 'kilograms', 'millilitres', 'litres', 'pieces', 'packets')),
  available_qty NUMERIC(14,3) NOT NULL DEFAULT 0 CHECK (available_qty >= 0),
  min_stock_qty NUMERIC(14,3) NOT NULL DEFAULT 0 CHECK (min_stock_qty >= 0),
  purchase_price_paise INTEGER NOT NULL DEFAULT 0 CHECK (purchase_price_paise >= 0),
  supplier_name TEXT DEFAULT NULL,
  supplier_phone TEXT DEFAULT NULL,
  batch_no TEXT DEFAULT NULL,
  expiry_date DATE DEFAULT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_inventory_items_updated_at
  BEFORE UPDATE ON public.inventory_items
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 16. INVENTORY TRANSACTIONS
CREATE TABLE IF NOT EXISTS public.inventory_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  inventory_item_id UUID NOT NULL REFERENCES public.inventory_items(id) ON DELETE CASCADE,
  tx_type TEXT NOT NULL CHECK (tx_type IN ('stock_in', 'stock_out', 'order_deduction', 'wastage', 'adjustment', 'restoration')),
  qty_delta NUMERIC(14,3) NOT NULL,
  unit_cost_paise INTEGER DEFAULT NULL CHECK (unit_cost_paise IS NULL OR unit_cost_paise >= 0),
  reference_order_id UUID REFERENCES public.orders(id) ON DELETE SET NULL,
  notes TEXT DEFAULT NULL,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_inv_tx_item ON public.inventory_transactions(inventory_item_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_inv_tx_order ON public.inventory_transactions(reference_order_id) WHERE reference_order_id IS NOT NULL;

-- 17. PRODUCT RECIPES
CREATE TABLE IF NOT EXISTS public.product_recipes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  menu_item_id TEXT NOT NULL REFERENCES public.menu_items(id) ON DELETE CASCADE,
  variant_id UUID REFERENCES public.menu_variants(id) ON DELETE CASCADE,
  inventory_item_id UUID NOT NULL REFERENCES public.inventory_items(id) ON DELETE CASCADE,
  qty_required NUMERIC(14,3) NOT NULL CHECK (qty_required > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_product_recipes_unique
  ON public.product_recipes(menu_item_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), inventory_item_id);

CREATE TRIGGER trg_product_recipes_updated_at
  BEFORE UPDATE ON public.product_recipes
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 18. STORE SETTINGS (Singleton)
CREATE TABLE IF NOT EXISTS public.store_settings (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  restaurant_name TEXT NOT NULL DEFAULT 'Chill-In Ice Cream Rolls',
  short_name TEXT NOT NULL DEFAULT 'Chill-In',
  logo_url TEXT NOT NULL DEFAULT '/images/logo.jpg',
  phone TEXT NOT NULL DEFAULT '6305544902',
  whatsapp_phone TEXT NOT NULL DEFAULT '6305544902',
  address TEXT NOT NULL DEFAULT 'Tenali, Andhra Pradesh',
  business_hours TEXT NOT NULL DEFAULT '11:00 AM – 11:00 PM',
  timezone TEXT NOT NULL DEFAULT 'Asia/Kolkata',
  currency TEXT NOT NULL DEFAULT 'INR',
  is_store_open BOOLEAN NOT NULL DEFAULT TRUE,
  orders_paused BOOLEAN NOT NULL DEFAULT FALSE,
  scheduled_ordering_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  store_closed_message TEXT NOT NULL DEFAULT 'We are currently closed. You can browse our menu and visit us during business hours.',
  accepted_order_types TEXT[] NOT NULL DEFAULT ARRAY['dine_in', 'takeaway'],
  accepted_payment_methods TEXT[] NOT NULL DEFAULT ARRAY['cash', 'upi', 'card'],
  gst_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  gst_percent NUMERIC(5,2) NOT NULL DEFAULT 0 CHECK (gst_percent >= 0 AND gst_percent <= 28),
  gstin TEXT DEFAULT NULL,
  prep_time_standard_mins INTEGER NOT NULL DEFAULT 15,
  prep_time_pizza_mins INTEGER NOT NULL DEFAULT 20,
  inventory_deduction_stage TEXT NOT NULL DEFAULT 'accepted' CHECK (inventory_deduction_stage IN ('accepted', 'preparing')),
  receipt_footer TEXT NOT NULL DEFAULT 'Thank you for chilling with us! Follow @chillin_icecreamrolls for 10% Off.',
  sound_notifications_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  updated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO public.store_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

CREATE TRIGGER trg_store_settings_updated_at
  BEFORE UPDATE ON public.store_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 19. CUSTOMER FEEDBACK
CREATE TABLE IF NOT EXISTS public.customer_feedback (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID REFERENCES public.orders(id) ON DELETE SET NULL,
  order_number TEXT DEFAULT NULL,
  menu_item_id TEXT REFERENCES public.menu_items(id) ON DELETE SET NULL,
  customer_name TEXT DEFAULT NULL,
  food_rating INTEGER NOT NULL CHECK (food_rating BETWEEN 1 AND 5),
  service_rating INTEGER NOT NULL CHECK (service_rating BETWEEN 1 AND 5),
  overall_rating INTEGER NOT NULL CHECK (overall_rating BETWEEN 1 AND 5),
  comments TEXT DEFAULT NULL,
  is_approved BOOLEAN NOT NULL DEFAULT TRUE,
  is_flagged BOOLEAN NOT NULL DEFAULT FALSE,
  moderated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_feedback_created_at ON public.customer_feedback(created_at DESC);

-- 20. NOTIFICATIONS
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  type TEXT NOT NULL CHECK (type IN ('new_order', 'low_stock', 'out_of_stock', 'expiry_alert', 'feedback', 'system')),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  reference_id TEXT DEFAULT NULL,
  target_roles TEXT[] NOT NULL DEFAULT ARRAY['owner', 'manager'],
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  read_by UUID[] NOT NULL DEFAULT ARRAY[]::uuid[],
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON public.notifications(created_at DESC);

-- 21. AUDIT LOGS
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  actor_email TEXT DEFAULT NULL,
  actor_role TEXT DEFAULT NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT DEFAULT NULL,
  old_data JSONB DEFAULT NULL,
  new_data JSONB DEFAULT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON public.audit_logs(created_at DESC);

-- 22. DAILY CLOSINGS
CREATE TABLE IF NOT EXISTS public.daily_closings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  closing_date DATE NOT NULL UNIQUE,
  opening_cash_paise INTEGER NOT NULL DEFAULT 0 CHECK (opening_cash_paise >= 0),
  cash_received_paise INTEGER NOT NULL DEFAULT 0 CHECK (cash_received_paise >= 0),
  upi_received_paise INTEGER NOT NULL DEFAULT 0 CHECK (upi_received_paise >= 0),
  card_received_paise INTEGER NOT NULL DEFAULT 0 CHECK (card_received_paise >= 0),
  cash_expenses_paise INTEGER NOT NULL DEFAULT 0 CHECK (cash_expenses_paise >= 0),
  cash_refunds_paise INTEGER NOT NULL DEFAULT 0 CHECK (cash_refunds_paise >= 0),
  cash_withdrawals_paise INTEGER NOT NULL DEFAULT 0 CHECK (cash_withdrawals_paise >= 0),
  expected_closing_cash_paise INTEGER NOT NULL DEFAULT 0,
  actual_physical_cash_paise INTEGER NOT NULL DEFAULT 0 CHECK (actual_physical_cash_paise >= 0),
  cash_difference_paise INTEGER NOT NULL DEFAULT 0,
  closing_notes TEXT DEFAULT NULL,
  closed_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  closed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
