-- ============================================================================
-- Chill-In Tenali — Security Hardening, Views, Realtime & Atomic RPCs (Phase 1)
-- Fixes least-privilege gaps from 0002:
--   1. Kitchen staff must NOT read financial columns or modify financial fields
--   2. Cashiers cannot delete or overwrite historical daily closings
--   3. All ordering, status transitions, payments, refunds, inventory & closings
--      execute through transaction-safe, validated SECURITY DEFINER RPCs
--   4. Explicit table-level privilege tightening + public views
-- ============================================================================

-- 1. Tighten direct UPDATE/SELECT policies on orders & daily_closings
DROP POLICY IF EXISTS "orders_staff_read" ON public.orders;
CREATE POLICY "orders_staff_read" ON public.orders
  FOR SELECT TO authenticated
  USING (public.has_staff_role(ARRAY['owner', 'manager', 'cashier']));

-- Kitchen reads strictly through non-financial view or RPC
DROP POLICY IF EXISTS "orders_staff_update" ON public.orders;
CREATE POLICY "orders_staff_update" ON public.orders
  FOR UPDATE TO authenticated
  USING (public.has_staff_role(ARRAY['owner', 'manager', 'cashier']))
  WITH CHECK (public.has_staff_role(ARRAY['owner', 'manager', 'cashier']));

-- Prevent kitchen from reading financial columns on order_items
DROP POLICY IF EXISTS "order_items_staff_read" ON public.order_items;
CREATE POLICY "order_items_staff_read" ON public.order_items
  FOR SELECT TO authenticated
  USING (public.has_staff_role(ARRAY['owner', 'manager', 'cashier']));

-- Tighten daily_closings: cashier can SELECT and INSERT today's closing, only owner/manager can UPDATE/DELETE
DROP POLICY IF EXISTS "daily_closings_finance" ON public.daily_closings;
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

-- Prevent cashier from deleting confirmed payments
DROP POLICY IF EXISTS "payments_finance_write" ON public.payments;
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

-- Prevent menu_items cost_price_paise leak to cashier/kitchen via a safe staff view
CREATE OR REPLACE VIEW public.kitchen_orders_view AS
SELECT
  o.id,
  o.order_number,
  o.order_type,
  o.source,
  o.table_number,
  o.special_instructions,
  o.order_status,
  o.estimated_prep_mins,
  o.accepted_at,
  o.preparing_at,
  o.ready_at,
  o.created_at,
  o.updated_at,
  COALESCE(
    (
      SELECT jsonb_agg(
        jsonb_build_object(
          'id', oi.id,
          'name', oi.item_name_snapshot,
          'variant', oi.variant_label_snapshot,
          'quantity', oi.quantity,
          'waffle_base', oi.waffle_base,
          'selected_scoops', oi.selected_scoops,
          'addons', (
            SELECT COALESCE(jsonb_agg(a->>'name'), '[]'::jsonb)
            FROM jsonb_array_elements(oi.addons_snapshot) a
          )
        )
        ORDER BY oi.created_at
      )
      FROM public.order_items oi
      WHERE oi.order_id = o.id
    ),
    '[]'::jsonb
  ) AS items
FROM public.orders o
WHERE o.order_status IN ('new', 'accepted', 'preparing', 'ready');

-- Protect kitchen_orders_view with RPC helper instead of exposing anon access
REVOKE ALL ON public.kitchen_orders_view FROM anon, public;
GRANT SELECT ON public.kitchen_orders_view TO authenticated;

CREATE OR REPLACE FUNCTION public.get_kitchen_orders()
RETURNS TABLE (
  id UUID,
  order_number TEXT,
  order_type TEXT,
  source TEXT,
  table_number TEXT,
  special_instructions TEXT,
  order_status TEXT,
  estimated_prep_mins INTEGER,
  accepted_at TIMESTAMPTZ,
  preparing_at TIMESTAMPTZ,
  ready_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ,
  items JSONB
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.has_staff_role(ARRAY['owner', 'manager', 'cashier', 'kitchen']) THEN
    RAISE EXCEPTION 'Unauthorized' USING ERRCODE = '42501';
  END IF;

  RETURN QUERY
  SELECT
    k.id, k.order_number, k.order_type, k.source, k.table_number,
    k.special_instructions, k.order_status, k.estimated_prep_mins,
    k.accepted_at, k.preparing_at, k.ready_at, k.created_at, k.updated_at, k.items
  FROM public.kitchen_orders_view k
  ORDER BY k.created_at ASC;
END;
$$;

-- Helper: daily order number (Asia/Kolkata date prefix)
CREATE OR REPLACE FUNCTION public.generate_order_number()
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_date_part TEXT;
  v_seq BIGINT;
BEGIN
  v_date_part := TO_CHAR(NOW() AT TIME ZONE 'Asia/Kolkata', 'YYMMDD');
  v_seq := NEXTVAL('public.order_daily_seq');
  RETURN 'CHI-' || v_date_part || '-' || LPAD(v_seq::TEXT, 4, '0');
END;
$$;

-- Public helper: validate QR table token without exposing full tables list
CREATE OR REPLACE FUNCTION public.validate_table_token(p_table_token TEXT)
RETURNS TABLE (
  table_id UUID,
  table_number TEXT,
  display_label TEXT,
  is_active BOOLEAN
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF p_table_token IS NULL OR LENGTH(TRIM(p_table_token)) < 6 THEN
    RETURN;
  END IF;

  RETURN QUERY
  SELECT t.id, t.table_number, t.display_label, t.is_active
  FROM public.restaurant_tables t
  WHERE t.table_token = TRIM(p_table_token)
    AND t.is_active = TRUE
  LIMIT 1;
END;
$$;

-- Helper: compute recipe COGS per unit for an item/variant (returns NULL if no recipe or cost configured)
CREATE OR REPLACE FUNCTION public.calculate_item_unit_cost_paise(
  p_menu_item_id TEXT,
  p_variant_id UUID
)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_variant_cost INTEGER;
  v_item_cost INTEGER;
  v_recipe_cost NUMERIC;
  v_recipe_count INTEGER;
BEGIN
  SELECT mv.cost_price_paise INTO v_variant_cost
  FROM public.menu_variants mv
  WHERE mv.id = p_variant_id AND mv.menu_item_id = p_menu_item_id;

  IF v_variant_cost IS NOT NULL THEN
    RETURN v_variant_cost;
  END IF;

  SELECT mi.cost_price_paise INTO v_item_cost
  FROM public.menu_items mi
  WHERE mi.id = p_menu_item_id;

  IF v_item_cost IS NOT NULL THEN
    RETURN v_item_cost;
  END IF;

  SELECT COUNT(*), SUM(pr.qty_required * ii.purchase_price_paise)
  INTO v_recipe_count, v_recipe_cost
  FROM public.product_recipes pr
  JOIN public.inventory_items ii ON ii.id = pr.inventory_item_id
  WHERE pr.menu_item_id = p_menu_item_id
    AND (pr.variant_id IS NULL OR pr.variant_id = p_variant_id);

  IF v_recipe_count > 0 AND v_recipe_cost IS NOT NULL THEN
    RETURN ROUND(v_recipe_cost)::INTEGER;
  END IF;

  RETURN NULL;
END;
$$;

-- Helper: Validate offer/coupon and compute server-side discount paise
CREATE OR REPLACE FUNCTION public.evaluate_offer_discount(
  p_coupon_code TEXT,
  p_subtotal_paise INTEGER,
  p_cart_items JSONB -- array of {menu_item_id, category_id, line_subtotal_paise}
)
RETURNS TABLE (
  offer_id UUID,
  discount_paise INTEGER,
  title TEXT,
  is_valid BOOLEAN,
  message TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_offer public.offers%ROWTYPE;
  v_eligible_paise INTEGER := p_subtotal_paise;
  v_discount INTEGER := 0;
BEGIN
  IF p_coupon_code IS NULL OR TRIM(p_coupon_code) = '' THEN
    RETURN QUERY SELECT NULL::UUID, 0, NULL::TEXT, FALSE, 'No coupon code provided';
    RETURN;
  END IF;

  SELECT * INTO v_offer
  FROM public.offers o
  WHERE UPPER(o.coupon_code) = UPPER(TRIM(p_coupon_code))
  LIMIT 1;

  IF v_offer.id IS NULL THEN
    RETURN QUERY SELECT NULL::UUID, 0, NULL::TEXT, FALSE, 'Invalid coupon code';
    RETURN;
  END IF;

  IF NOT v_offer.is_active THEN
    RETURN QUERY SELECT NULL::UUID, 0, v_offer.title, FALSE, 'This offer is currently inactive';
    RETURN;
  END IF;

  IF v_offer.starts_at IS NOT NULL AND v_offer.starts_at > NOW() THEN
    RETURN QUERY SELECT NULL::UUID, 0, v_offer.title, FALSE, 'This offer has not started yet';
    RETURN;
  END IF;

  IF v_offer.ends_at IS NOT NULL AND v_offer.ends_at < NOW() THEN
    RETURN QUERY SELECT NULL::UUID, 0, v_offer.title, FALSE, 'This offer has expired';
    RETURN;
  END IF;

  IF v_offer.usage_limit IS NOT NULL AND v_offer.usage_count >= v_offer.usage_limit THEN
    RETURN QUERY SELECT NULL::UUID, 0, v_offer.title, FALSE, 'Coupon usage limit reached';
    RETURN;
  END IF;

  IF p_subtotal_paise < v_offer.min_order_paise THEN
    RETURN QUERY SELECT NULL::UUID, 0, v_offer.title, FALSE,
      'Minimum order of ₹' || (v_offer.min_order_paise / 100)::TEXT || ' required';
    RETURN;
  END IF;

  IF v_offer.target_category_id IS NOT NULL THEN
    SELECT COALESCE(SUM((el->>'line_subtotal_paise')::INTEGER), 0)
    INTO v_eligible_paise
    FROM jsonb_array_elements(COALESCE(p_cart_items, '[]'::jsonb)) el
    WHERE el->>'category_id' = v_offer.target_category_id;
  ELSIF v_offer.target_item_id IS NOT NULL THEN
    SELECT COALESCE(SUM((el->>'line_subtotal_paise')::INTEGER), 0)
    INTO v_eligible_paise
    FROM jsonb_array_elements(COALESCE(p_cart_items, '[]'::jsonb)) el
    WHERE el->>'menu_item_id' = v_offer.target_item_id;
  END IF;

  IF v_eligible_paise <= 0 THEN
    RETURN QUERY SELECT NULL::UUID, 0, v_offer.title, FALSE, 'Offer does not apply to items in your bag';
    RETURN;
  END IF;

  IF v_offer.discount_percent IS NOT NULL AND v_offer.discount_percent > 0 THEN
    v_discount := ROUND(v_eligible_paise * (v_offer.discount_percent / 100.0))::INTEGER;
    IF v_offer.max_discount_paise IS NOT NULL AND v_discount > v_offer.max_discount_paise THEN
      v_discount := v_offer.max_discount_paise;
    END IF;
  ELSIF v_offer.discount_paise IS NOT NULL AND v_offer.discount_paise > 0 THEN
    v_discount := LEAST(v_offer.discount_paise, v_eligible_paise);
  END IF;

  RETURN QUERY SELECT v_offer.id, GREATEST(0, LEAST(v_discount, p_subtotal_paise)), v_offer.title, TRUE, 'Offer applied';
END;
$$;

-- Public RPC: validate a coupon preview (safe read-only)
CREATE OR REPLACE FUNCTION public.validate_coupon_code(
  p_coupon_code TEXT,
  p_subtotal_paise INTEGER
)
RETURNS TABLE (
  is_valid BOOLEAN,
  discount_paise INTEGER,
  title TEXT,
  message TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT e.is_valid, e.discount_paise, e.title, e.message
  FROM public.evaluate_offer_discount(p_coupon_code, GREATEST(0, COALESCE(p_subtotal_paise, 0)), NULL) e;
END;
$$;

-- Transaction-safe Guest Order Submission (Server-side price & availability validation)
CREATE OR REPLACE FUNCTION public.submit_guest_order(
  p_items JSONB,
  p_order_type TEXT,
  p_table_number TEXT DEFAULT NULL,
  p_table_token TEXT DEFAULT NULL,
  p_customer_name TEXT DEFAULT NULL,
  p_customer_phone TEXT DEFAULT NULL,
  p_special_instructions TEXT DEFAULT NULL,
  p_coupon_code TEXT DEFAULT NULL,
  p_preferred_payment_method TEXT DEFAULT 'pay_at_counter',
  p_idempotency_key TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_settings public.store_settings%ROWTYPE;
  v_existing public.orders%ROWTYPE;
  v_table_id UUID := NULL;
  v_table_number TEXT := NULLIF(TRIM(COALESCE(p_table_number, '')), '');
  v_source TEXT := 'web';
  v_order_type TEXT := LOWER(TRIM(COALESCE(p_order_type, '')));
  v_item_in JSONB;
  v_menu_item public.menu_items%ROWTYPE;
  v_category public.categories%ROWTYPE;
  v_variant public.menu_variants%ROWTYPE;
  v_qty INTEGER;
  v_addon_keys TEXT[];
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
  v_max_prep INTEGER := 15;
  v_order_id UUID;
  v_order_number TEXT;
  v_order_token TEXT;
  v_prepared_lines JSONB := '[]'::jsonb;
  v_eval_items JSONB := '[]'::jsonb;
  v_line JSONB;
  v_cost_paise INTEGER;
  v_now_ist TIME := (NOW() AT TIME ZONE 'Asia/Kolkata')::TIME;
  v_offer_res RECORD;
BEGIN
  -- Idempotency check (return existing order cleanly)
  IF p_idempotency_key IS NOT NULL AND TRIM(p_idempotency_key) <> '' THEN
    SELECT * INTO v_existing
    FROM public.orders
    WHERE idempotency_key = TRIM(p_idempotency_key)
    LIMIT 1;
    IF v_existing.id IS NOT NULL THEN
      RETURN jsonb_build_object(
        'order_id', v_existing.id,
        'order_number', v_existing.order_number,
        'order_token', v_existing.order_token,
        'order_status', v_existing.order_status,
        'subtotal_paise', v_existing.subtotal_paise,
        'parcel_paise', v_existing.parcel_paise,
        'discount_paise', v_existing.discount_paise,
        'tax_paise', v_existing.tax_paise,
        'total_paise', v_existing.total_paise,
        'estimated_prep_mins', v_existing.estimated_prep_mins,
        'duplicate', TRUE
      );
    END IF;
  END IF;

  -- Check store settings
  SELECT * INTO v_settings FROM public.store_settings WHERE id = 1;
  IF NOT v_settings.is_store_open THEN
    RAISE EXCEPTION '%', v_settings.store_closed_message;
  END IF;
  IF v_settings.orders_paused THEN
    RAISE EXCEPTION 'Orders are temporarily paused. Please try again in a few minutes.';
  END IF;

  -- Normalize & validate order type
  IF v_order_type = 'parcel' THEN v_order_type := 'takeaway'; END IF;
  IF v_order_type = 'dine-in' THEN v_order_type := 'dine_in'; END IF;
  IF v_order_type NOT IN ('dine_in', 'takeaway', 'delivery') THEN
    RAISE EXCEPTION 'Invalid order type';
  END IF;
  IF NOT (v_order_type = ANY(v_settings.accepted_order_types)) THEN
    RAISE EXCEPTION 'Order type "%" is not currently accepted', v_order_type;
  END IF;

  -- Validate QR table token if present
  IF p_table_token IS NOT NULL AND TRIM(p_table_token) <> '' THEN
    SELECT t.id, t.table_number INTO v_table_id, v_table_number
    FROM public.restaurant_tables t
    WHERE t.table_token = TRIM(p_table_token) AND t.is_active = TRUE;
    IF v_table_id IS NULL THEN
      RAISE EXCEPTION 'Invalid or inactive table QR code';
    END IF;
    v_source := 'qr';
    v_order_type := 'dine_in';
  END IF;

  IF p_items IS NULL OR jsonb_typeof(p_items) <> 'array' OR jsonb_array_length(p_items) = 0 THEN
    RAISE EXCEPTION 'Your order bag is empty';
  END IF;
  IF jsonb_array_length(p_items) > 50 THEN
    RAISE EXCEPTION 'Too many line items in a single order';
  END IF;

  -- Validate and re-price every item from authoritative DB rows
  FOR v_item_in IN SELECT * FROM jsonb_array_elements(p_items)
  LOOP
    v_qty := COALESCE((v_item_in->>'quantity')::INTEGER, 0);
    IF v_qty <= 0 OR v_qty > 50 THEN
      RAISE EXCEPTION 'Invalid quantity for item';
    END IF;

    SELECT * INTO v_menu_item
    FROM public.menu_items
    WHERE id = v_item_in->>'menu_item_id'
    FOR UPDATE;

    IF v_menu_item.id IS NULL OR v_menu_item.is_archived THEN
      RAISE EXCEPTION 'One of the items in your bag is no longer available';
    END IF;

    SELECT * INTO v_category FROM public.categories WHERE id = v_menu_item.category_id;
    IF v_category.is_archived OR v_category.is_paused THEN
      RAISE EXCEPTION '"%" category is currently paused', v_category.title;
    END IF;

    IF v_category.available_from IS NOT NULL AND v_category.available_until IS NOT NULL THEN
      IF v_now_ist < v_category.available_from OR v_now_ist > v_category.available_until THEN
        RAISE EXCEPTION '"%" is only available between % and %', v_category.title, v_category.available_from, v_category.available_until;
      END IF;
    END IF;

    IF NOT v_menu_item.is_available THEN
      RAISE EXCEPTION '"%" is currently sold out / unavailable', v_menu_item.name;
    END IF;

    IF v_menu_item.available_from IS NOT NULL AND v_menu_item.available_until IS NOT NULL THEN
      IF v_now_ist < v_menu_item.available_from OR v_now_ist > v_menu_item.available_until THEN
        RAISE EXCEPTION '"%" is not available at this hour', v_menu_item.name;
      END IF;
    END IF;

    IF v_menu_item.daily_limit IS NOT NULL AND (v_menu_item.sold_today + v_qty) > v_menu_item.daily_limit THEN
      RAISE EXCEPTION '"%" has reached its daily order limit', v_menu_item.name;
    END IF;

    IF v_menu_item.track_inventory AND v_menu_item.auto_sold_out AND v_menu_item.stock_quantity IS NOT NULL AND v_menu_item.stock_quantity < v_qty THEN
      RAISE EXCEPTION '"%" is out of stock', v_menu_item.name;
    END IF;

    IF v_order_type = 'takeaway' AND v_menu_item.no_parcel THEN
      RAISE EXCEPTION '"%" is Dine-In only and cannot be packed for takeaway', v_menu_item.name;
    END IF;

    -- Resolve variant strictly from DB
    v_variant := NULL;
    IF v_item_in->>'variant_label' IS NOT NULL AND TRIM(v_item_in->>'variant_label') <> '' THEN
      SELECT * INTO v_variant
      FROM public.menu_variants
      WHERE menu_item_id = v_menu_item.id
        AND label = v_item_in->>'variant_label'
      LIMIT 1;
    END IF;
    IF v_variant.id IS NULL THEN
      SELECT * INTO v_variant
      FROM public.menu_variants
      WHERE menu_item_id = v_menu_item.id
      ORDER BY display_order ASC
      LIMIT 1;
    END IF;

    IF v_variant.id IS NULL OR NOT v_variant.is_available THEN
      RAISE EXCEPTION 'Selected option for "%" is unavailable', v_menu_item.name;
    END IF;
    IF v_variant.price_paise IS NULL THEN
      RAISE EXCEPTION '"%" is an in-store pack and cannot be ordered online', v_menu_item.name;
    END IF;

    -- Validate add-ons strictly from DB
    v_addon_total := 0;
    v_addons_snapshot := '[]'::jsonb;
    IF v_item_in ? 'addon_keys' AND jsonb_typeof(v_item_in->'addon_keys') = 'array' THEN
      FOR v_addon_rec IN
        SELECT *
        FROM public.menu_addons ma
        WHERE ma.menu_item_id = v_menu_item.id
          AND (ma.variant_id IS NULL OR ma.variant_id = v_variant.id)
          AND ma.is_available = TRUE
          AND ma.addon_key IN (SELECT jsonb_array_elements_text(v_item_in->'addon_keys'))
      LOOP
        v_addon_total := v_addon_total + v_addon_rec.price_paise;
        v_addons_snapshot := v_addons_snapshot || jsonb_build_array(
          jsonb_build_object(
            'id', v_addon_rec.addon_key,
            'name', v_addon_rec.name,
            'price_paise', v_addon_rec.price_paise
          )
        );
      END LOOP;
    END IF;

    v_unit_price := v_variant.price_paise + v_addon_total;
    v_parcel_each := CASE
      WHEN v_order_type = 'takeaway' AND NOT v_menu_item.no_parcel THEN
        COALESCE(v_variant.parcel_charge_paise, v_menu_item.parcel_charge_paise, v_category.parcel_charge_paise, 0)
      ELSE 0
    END;

    v_line_subtotal := v_unit_price * v_qty;
    v_line_parcel := v_parcel_each * v_qty;
    v_subtotal := v_subtotal + v_line_subtotal;
    v_parcel_total := v_parcel_total + v_line_parcel;
    v_max_prep := GREATEST(v_max_prep, v_menu_item.prep_time_mins);

    v_cost_paise := public.calculate_item_unit_cost_paise(v_menu_item.id, v_variant.id);

    v_prepared_lines := v_prepared_lines || jsonb_build_array(
      jsonb_build_object(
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
      )
    );

    v_eval_items := v_eval_items || jsonb_build_array(
      jsonb_build_object(
        'menu_item_id', v_menu_item.id,
        'category_id', v_category.id,
        'line_subtotal_paise', v_line_subtotal
      )
    );
  END LOOP;

  -- Server-side coupon evaluation
  IF p_coupon_code IS NOT NULL AND TRIM(p_coupon_code) <> '' THEN
    SELECT * INTO v_offer_res
    FROM public.evaluate_offer_discount(p_coupon_code, v_subtotal, v_eval_items);
    IF NOT v_offer_res.is_valid THEN
      RAISE EXCEPTION '%', v_offer_res.message;
    END IF;
    v_offer_id := v_offer_res.offer_id;
    v_discount := v_offer_res.discount_paise;
  END IF;

  -- GST calculated strictly from store settings (never auto-applied unless enabled)
  IF v_settings.gst_enabled AND v_settings.gst_percent > 0 THEN
    v_tax := ROUND(GREATEST(0, v_subtotal - v_discount) * (v_settings.gst_percent / 100.0))::INTEGER;
  END IF;

  v_total := GREATEST(0, v_subtotal - v_discount) + v_parcel_total + v_tax;
  v_order_number := public.generate_order_number();

  INSERT INTO public.orders (
    order_number,
    idempotency_key,
    source,
    order_type,
    table_id,
    table_number,
    customer_name,
    customer_phone,
    special_instructions,
    offer_id,
    coupon_code,
    subtotal_paise,
    parcel_paise,
    discount_paise,
    tax_paise,
    total_paise,
    payment_status,
    preferred_payment_method,
    estimated_prep_mins
  )
  VALUES (
    v_order_number,
    NULLIF(TRIM(COALESCE(p_idempotency_key, '')), ''),
    v_source,
    v_order_type,
    v_table_id,
    v_table_number,
    NULLIF(LEFT(TRIM(COALESCE(p_customer_name, '')), 100), ''),
    NULLIF(LEFT(TRIM(COALESCE(p_customer_phone, '')), 20), ''),
    NULLIF(LEFT(TRIM(COALESCE(p_special_instructions, '')), 400), ''),
    v_offer_id,
    CASE WHEN v_offer_id IS NOT NULL THEN UPPER(TRIM(p_coupon_code)) ELSE NULL END,
    v_subtotal,
    v_parcel_total,
    v_discount,
    v_tax,
    v_total,
    'unpaid',
    CASE WHEN p_preferred_payment_method IN ('cash', 'upi', 'card', 'pay_at_counter') THEN p_preferred_payment_method ELSE 'pay_at_counter' END,
    v_max_prep
  )
  RETURNING id, order_token INTO v_order_id, v_order_token;

  -- Insert immutable order_items snapshots
  FOR v_line IN SELECT * FROM jsonb_array_elements(v_prepared_lines)
  LOOP
    INSERT INTO public.order_items (
      order_id, menu_item_id, variant_id, item_name_snapshot, category_title_snapshot,
      variant_label_snapshot, unit_price_paise, cost_price_paise, parcel_charge_paise,
      quantity, waffle_base, selected_scoops, addons_snapshot, line_total_paise
    )
    VALUES (
      v_order_id,
      v_line->>'menu_item_id',
      (v_line->>'variant_id')::UUID,
      v_line->>'item_name_snapshot',
      v_line->>'category_title_snapshot',
      v_line->>'variant_label_snapshot',
      (v_line->>'unit_price_paise')::INTEGER,
      NULLIF(v_line->>'cost_price_paise', '')::INTEGER,
      (v_line->>'parcel_charge_paise')::INTEGER,
      (v_line->>'quantity')::INTEGER,
      NULLIF(v_line->>'waffle_base', ''),
      CASE WHEN v_line->'selected_scoops' IS NOT NULL AND jsonb_typeof(v_line->'selected_scoops') = 'array'
        THEN ARRAY(SELECT jsonb_array_elements_text(v_line->'selected_scoops'))
        ELSE NULL
      END,
      v_line->'addons_snapshot',
      (v_line->>'line_total_paise')::INTEGER
    );

    -- Update daily sold counter
    UPDATE public.menu_items
    SET sold_today = sold_today + (v_line->>'quantity')::INTEGER
    WHERE id = v_line->>'menu_item_id';
  END LOOP;

  -- Increment coupon usage
  IF v_offer_id IS NOT NULL THEN
    UPDATE public.offers SET usage_count = usage_count + 1 WHERE id = v_offer_id;
  END IF;

  -- Initial status history
  INSERT INTO public.order_status_history (order_id, from_status, to_status, notes)
  VALUES (v_order_id, NULL, 'new', CASE WHEN v_source = 'qr' THEN 'QR Table order placed' ELSE 'Customer website guest order placed' END);

  -- Admin notification
  INSERT INTO public.notifications (type, title, message, reference_id, target_roles)
  VALUES (
    'new_order',
    'New Order ' || v_order_number,
    UPPER(REPLACE(v_order_type, '_', '-')) ||
      CASE WHEN v_table_number IS NOT NULL THEN ' • Table ' || v_table_number ELSE '' END ||
      ' • ₹' || (v_total / 100)::TEXT,
    v_order_id::TEXT,
    ARRAY['owner', 'manager', 'cashier', 'kitchen']
  );

  RETURN jsonb_build_object(
    'order_id', v_order_id,
    'order_number', v_order_number,
    'order_token', v_order_token,
    'order_status', 'new',
    'subtotal_paise', v_subtotal,
    'parcel_paise', v_parcel_total,
    'discount_paise', v_discount,
    'tax_paise', v_tax,
    'total_paise', v_total,
    'estimated_prep_mins', v_max_prep,
    'duplicate', FALSE
  );
END;
$$;

-- Public RPC: fetch single order status using secure order_token (no PII leak)
CREATE OR REPLACE FUNCTION public.get_order_status_by_token(p_order_token TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_order public.orders%ROWTYPE;
  v_items JSONB;
BEGIN
  IF p_order_token IS NULL OR LENGTH(TRIM(p_order_token)) < 16 THEN
    RETURN NULL;
  END IF;

  SELECT * INTO v_order
  FROM public.orders
  WHERE order_token = TRIM(p_order_token)
  LIMIT 1;

  IF v_order.id IS NULL THEN
    RETURN NULL;
  END IF;

  SELECT COALESCE(jsonb_agg(
    jsonb_build_object(
      'name', oi.item_name_snapshot,
      'variant', oi.variant_label_snapshot,
      'quantity', oi.quantity,
      'line_total_paise', oi.line_total_paise
    ) ORDER BY oi.created_at
  ), '[]'::jsonb)
  INTO v_items
  FROM public.order_items oi
  WHERE oi.order_id = v_order.id;

  RETURN jsonb_build_object(
    'order_number', v_order.order_number,
    'order_type', v_order.order_type,
    'table_number', v_order.table_number,
    'order_status', v_order.order_status,
    'payment_status', v_order.payment_status,
    'subtotal_paise', v_order.subtotal_paise,
    'parcel_paise', v_order.parcel_paise,
    'discount_paise', v_order.discount_paise,
    'tax_paise', v_order.tax_paise,
    'total_paise', v_order.total_paise,
    'estimated_prep_mins', v_order.estimated_prep_mins,
    'cancel_reason', v_order.cancel_reason,
    'created_at', v_order.created_at,
    'accepted_at', v_order.accepted_at,
    'preparing_at', v_order.preparing_at,
    'ready_at', v_order.ready_at,
    'completed_at', v_order.completed_at,
    'items', v_items
  );
END;
$$;

-- Helper: Deduct recipe ingredients for an order EXACTLY ONCE
CREATE OR REPLACE FUNCTION public.deduct_order_inventory_once(p_order_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_order public.orders%ROWTYPE;
  v_rec RECORD;
  v_new_qty NUMERIC(14,3);
BEGIN
  SELECT * INTO v_order FROM public.orders WHERE id = p_order_id FOR UPDATE;
  IF v_order.id IS NULL OR v_order.inventory_deducted THEN
    RETURN;
  END IF;

  FOR v_rec IN
    SELECT
      pr.inventory_item_id,
      SUM(pr.qty_required * oi.quantity) AS total_required,
      ii.name AS inv_name,
      ii.min_stock_qty,
      ii.available_qty
    FROM public.order_items oi
    JOIN public.product_recipes pr
      ON pr.menu_item_id = oi.menu_item_id
     AND (pr.variant_id IS NULL OR pr.variant_id = oi.variant_id)
    JOIN public.inventory_items ii ON ii.id = pr.inventory_item_id
    WHERE oi.order_id = p_order_id
    GROUP BY pr.inventory_item_id, ii.name, ii.min_stock_qty, ii.available_qty
  LOOP
    v_new_qty := GREATEST(0, v_rec.available_qty - v_rec.total_required);
    UPDATE public.inventory_items SET available_qty = v_new_qty WHERE id = v_rec.inventory_item_id;

    INSERT INTO public.inventory_transactions (
      inventory_item_id, tx_type, qty_delta, reference_order_id, notes, created_by
    )
    VALUES (
      v_rec.inventory_item_id, 'order_deduction', -v_rec.total_required, p_order_id,
      'Auto-deducted for order ' || v_order.order_number, auth.uid()
    );

    -- Low / Out of stock alerts
    IF v_new_qty <= 0 THEN
      INSERT INTO public.notifications (type, title, message, reference_id, target_roles)
      VALUES ('out_of_stock', 'Out of Stock: ' || v_rec.inv_name, 'Reached 0 after order ' || v_order.order_number, v_rec.inventory_item_id::TEXT, ARRAY['owner', 'manager']);
    ELSIF v_new_qty <= v_rec.min_stock_qty THEN
      INSERT INTO public.notifications (type, title, message, reference_id, target_roles)
      VALUES ('low_stock', 'Low Stock: ' || v_rec.inv_name, 'Remaining: ' || v_new_qty::TEXT, v_rec.inventory_item_id::TEXT, ARRAY['owner', 'manager']);
    END IF;
  END LOOP;

  -- Also decrement tracked item-level stock_quantity and auto sold-out if 0
  UPDATE public.menu_items mi
  SET
    stock_quantity = GREATEST(0, mi.stock_quantity - agg.qty),
    is_available = CASE WHEN mi.auto_sold_out AND (mi.stock_quantity - agg.qty) <= 0 THEN FALSE ELSE mi.is_available END
  FROM (
    SELECT menu_item_id, SUM(quantity) AS qty
    FROM public.order_items
    WHERE order_id = p_order_id AND menu_item_id IS NOT NULL
    GROUP BY menu_item_id
  ) agg
  WHERE mi.id = agg.menu_item_id
    AND mi.track_inventory = TRUE
    AND mi.stock_quantity IS NOT NULL;

  UPDATE public.orders
  SET inventory_deducted = TRUE, inventory_deducted_at = NOW()
  WHERE id = p_order_id;
END;
$$;

-- Authorized RPC: transition order status (role checked + exact-once inventory deduction + audit log)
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

  -- Kitchen can ONLY update preparation statuses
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

  -- Trigger exact-once inventory deduction at configured stage
  IF (v_settings.inventory_deduction_stage = 'accepted' AND v_next IN ('accepted', 'preparing', 'ready', 'completed'))
     OR (v_settings.inventory_deduction_stage = 'preparing' AND v_next IN ('preparing', 'ready', 'completed')) THEN
    PERFORM public.deduct_order_inventory_once(p_order_id);
  END IF;

  -- Increment menu_items.total_sold once when order reaches completed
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

  -- Status history
  INSERT INTO public.order_status_history (order_id, from_status, to_status, notes, changed_by)
  VALUES (
    p_order_id, v_order.order_status, v_next,
    COALESCE(NULLIF(TRIM(COALESCE(p_cancel_reason, '')), ''), NULLIF(TRIM(COALESCE(p_notes, '')), '')),
    auth.uid()
  );

  -- Audit log for sensitive cancellations/rejections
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

-- Authorized RPC: POS Counter Order Creation (supports split/immediate payments & manual discount)
CREATE OR REPLACE FUNCTION public.create_pos_order(
  p_items JSONB,
  p_order_type TEXT,
  p_table_number TEXT DEFAULT NULL,
  p_customer_name TEXT DEFAULT NULL,
  p_customer_phone TEXT DEFAULT NULL,
  p_special_instructions TEXT DEFAULT NULL,
  p_manual_discount_paise INTEGER DEFAULT 0,
  p_coupon_code TEXT DEFAULT NULL,
  p_payments JSONB DEFAULT '[]'::jsonb, -- [{method, amount_paise, reference_no}]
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

  -- Manual discount (capped for cashier at 15% of subtotal; owner/manager up to 100%)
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

  -- Optional inventory deduction when stage is 'accepted'
  IF v_settings.inventory_deduction_stage = 'accepted' THEN
    PERFORM public.deduct_order_inventory_once(v_order_id);
  END IF;

  -- Record confirmed split/single payments if provided
  IF p_payments IS NOT NULL AND jsonb_typeof(p_payments) = 'array' THEN
    FOR v_pay IN SELECT * FROM jsonb_array_elements(p_payments)
    LOOP
      IF COALESCE((v_pay->>'amount_paise')::INTEGER, 0) > 0
         AND (v_pay->>'method') IN ('cash', 'upi', 'card') THEN
        INSERT INTO public.payments (
          order_id, method, amount_paise, status, reference_no, confirmed_by, confirmed_at, created_by
        )
        VALUES (
          v_order_id,
          v_pay->>'method',
          (v_pay->>'amount_paise')::INTEGER,
          'confirmed',
          NULLIF(TRIM(COALESCE(v_pay->>'reference_no', '')), ''),
          auth.uid(),
          NOW(),
          auth.uid()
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

-- Authorized RPC: Idempotent Payment Recording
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
  v_role TEXT := public.current_staff_role();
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

-- Authorized RPC: Record Refund (Owner / Manager only)
CREATE OR REPLACE FUNCTION public.record_refund(
  p_order_id UUID,
  p_amount_paise INTEGER,
  p_method TEXT,
  p_reason TEXT,
  p_payment_id UUID DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_order public.orders%ROWTYPE;
  v_refund_id UUID;
  v_confirmed_total INTEGER;
  v_refunded_total INTEGER;
BEGIN
  IF NOT public.has_staff_role(ARRAY['owner', 'manager']) THEN
    RAISE EXCEPTION 'Only Owner or Manager can record refunds' USING ERRCODE = '42501';
  END IF;
  IF COALESCE(p_amount_paise, 0) <= 0 THEN
    RAISE EXCEPTION 'Refund amount must be positive';
  END IF;
  IF p_reason IS NULL OR LENGTH(TRIM(p_reason)) < 3 THEN
    RAISE EXCEPTION 'Refund reason is required';
  END IF;

  SELECT * INTO v_order FROM public.orders WHERE id = p_order_id FOR UPDATE;
  IF v_order.id IS NULL THEN
    RAISE EXCEPTION 'Order not found';
  END IF;

  SELECT COALESCE(SUM(amount_paise), 0) INTO v_confirmed_total FROM public.payments WHERE order_id = p_order_id AND status = 'confirmed';
  SELECT COALESCE(SUM(amount_paise), 0) INTO v_refunded_total FROM public.refunds WHERE order_id = p_order_id;
  IF (v_refunded_total + p_amount_paise) > v_confirmed_total THEN
    RAISE EXCEPTION 'Refund exceeds total confirmed payments for this order';
  END IF;

  INSERT INTO public.refunds (order_id, payment_id, amount_paise, method, reason, refunded_by)
  VALUES (p_order_id, p_payment_id, p_amount_paise, p_method, TRIM(p_reason), auth.uid())
  RETURNING id INTO v_refund_id;

  v_refunded_total := v_refunded_total + p_amount_paise;

  UPDATE public.orders
  SET payment_status = CASE
    WHEN v_refunded_total >= v_confirmed_total THEN 'refunded'
    WHEN (v_confirmed_total - v_refunded_total) >= v_order.total_paise THEN 'paid'
    WHEN (v_confirmed_total - v_refunded_total) > 0 THEN 'partial'
    ELSE 'unpaid'
  END
  WHERE id = p_order_id;

  PERFORM public.write_audit_log(
    'refund_issued', 'refunds', v_refund_id::TEXT, NULL,
    jsonb_build_object('order_number', v_order.order_number, 'method', p_method, 'amount_paise', p_amount_paise, 'reason', TRIM(p_reason))
  );

  RETURN jsonb_build_object('refund_id', v_refund_id, 'ok', TRUE);
END;
$$;

-- Authorized RPC: Atomic inventory adjustment / stock-in / wastage
CREATE OR REPLACE FUNCTION public.record_inventory_transaction(
  p_inventory_item_id UUID,
  p_tx_type TEXT,
  p_qty_delta NUMERIC,
  p_unit_cost_paise INTEGER DEFAULT NULL,
  p_notes TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_item public.inventory_items%ROWTYPE;
  v_new_qty NUMERIC(14,3);
  v_tx_id UUID;
BEGIN
  IF NOT public.has_staff_role(ARRAY['owner', 'manager']) THEN
    RAISE EXCEPTION 'Not authorized to adjust inventory' USING ERRCODE = '42501';
  END IF;
  IF p_tx_type NOT IN ('stock_in', 'stock_out', 'wastage', 'adjustment', 'restoration') THEN
    RAISE EXCEPTION 'Invalid inventory transaction type';
  END IF;

  SELECT * INTO v_item FROM public.inventory_items WHERE id = p_inventory_item_id FOR UPDATE;
  IF v_item.id IS NULL THEN
    RAISE EXCEPTION 'Inventory item not found';
  END IF;

  v_new_qty := v_item.available_qty + p_qty_delta;
  IF v_new_qty < 0 THEN
    RAISE EXCEPTION 'Adjustment would result in negative stock (available: %)', v_item.available_qty;
  END IF;

  UPDATE public.inventory_items
  SET
    available_qty = v_new_qty,
    purchase_price_paise = COALESCE(p_unit_cost_paise, purchase_price_paise)
  WHERE id = p_inventory_item_id;

  INSERT INTO public.inventory_transactions (
    inventory_item_id, tx_type, qty_delta, unit_cost_paise, notes, created_by
  )
  VALUES (
    p_inventory_item_id, p_tx_type, p_qty_delta, p_unit_cost_paise, NULLIF(TRIM(COALESCE(p_notes, '')), ''), auth.uid()
  )
  RETURNING id INTO v_tx_id;

  PERFORM public.write_audit_log(
    'inventory_' || p_tx_type, 'inventory_items', p_inventory_item_id::TEXT,
    jsonb_build_object('name', v_item.name, 'available_qty', v_item.available_qty),
    jsonb_build_object('new_qty', v_new_qty, 'delta', p_qty_delta, 'notes', p_notes)
  );

  RETURN jsonb_build_object('tx_id', v_tx_id, 'new_qty', v_new_qty);
END;
$$;

-- Public RPC: Submit customer feedback with validation & basic spam guard
CREATE OR REPLACE FUNCTION public.submit_customer_feedback(
  p_food_rating INTEGER,
  p_service_rating INTEGER,
  p_overall_rating INTEGER,
  p_comments TEXT DEFAULT NULL,
  p_customer_name TEXT DEFAULT NULL,
  p_order_number TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_order_id UUID := NULL;
  v_fb_id UUID;
BEGIN
  IF p_food_rating NOT BETWEEN 1 AND 5 OR p_service_rating NOT BETWEEN 1 AND 5 OR p_overall_rating NOT BETWEEN 1 AND 5 THEN
    RAISE EXCEPTION 'Ratings must be between 1 and 5';
  END IF;
  IF LENGTH(COALESCE(p_comments, '')) > 1000 THEN
    RAISE EXCEPTION 'Comment is too long (max 1000 characters)';
  END IF;

  IF p_order_number IS NOT NULL AND TRIM(p_order_number) <> '' THEN
    SELECT id INTO v_order_id FROM public.orders WHERE UPPER(order_number) = UPPER(TRIM(p_order_number)) LIMIT 1;
  END IF;

  INSERT INTO public.customer_feedback (
    order_id, order_number, customer_name, food_rating, service_rating, overall_rating, comments
  )
  VALUES (
    v_order_id,
    NULLIF(LEFT(TRIM(COALESCE(p_order_number, '')), 40), ''),
    NULLIF(LEFT(TRIM(COALESCE(p_customer_name, '')), 80), ''),
    p_food_rating, p_service_rating, p_overall_rating,
    NULLIF(LEFT(TRIM(COALESCE(p_comments, '')), 1000), '')
  )
  RETURNING id INTO v_fb_id;

  INSERT INTO public.notifications (type, title, message, reference_id, target_roles)
  VALUES ('feedback', 'New Feedback (' || p_overall_rating::TEXT || '★)', COALESCE(NULLIF(TRIM(COALESCE(p_comments, '')), ''), 'Customer submitted a rating'), v_fb_id::TEXT, ARRAY['owner', 'manager']);

  RETURN jsonb_build_object('ok', TRUE, 'id', v_fb_id);
END;
$$;

-- Authorized RPC: Grant staff login timestamp update (safe self-update only)
CREATE OR REPLACE FUNCTION public.touch_last_login()
RETURNS VOID
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  UPDATE public.profiles SET last_login_at = NOW() WHERE id = auth.uid() AND is_active = TRUE;
$$;

-- Explicitly grant execute permissions on public vs authenticated RPCs
REVOKE ALL ON FUNCTION public.generate_order_number() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.calculate_item_unit_cost_paise(TEXT, UUID) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.deduct_order_inventory_once(UUID) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.evaluate_offer_discount(TEXT, INTEGER, JSONB) FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.validate_table_token(TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.validate_coupon_code(TEXT, INTEGER) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.submit_guest_order(JSONB, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_order_status_by_token(TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.submit_customer_feedback(INTEGER, INTEGER, INTEGER, TEXT, TEXT, TEXT) TO anon, authenticated;

GRANT EXECUTE ON FUNCTION public.get_kitchen_orders() TO authenticated;
GRANT EXECUTE ON FUNCTION public.transition_order_status(UUID, TEXT, TEXT, TEXT, INTEGER) TO authenticated;
GRANT EXECUTE ON FUNCTION public.create_pos_order(JSONB, TEXT, TEXT, TEXT, TEXT, TEXT, INTEGER, TEXT, JSONB, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.record_payment(UUID, TEXT, INTEGER, TEXT, TEXT, TEXT, BOOLEAN) TO authenticated;
GRANT EXECUTE ON FUNCTION public.record_refund(UUID, INTEGER, TEXT, TEXT, UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.record_inventory_transaction(UUID, TEXT, NUMERIC, INTEGER, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.touch_last_login() TO authenticated;

-- Enable Supabase Realtime publications for live synchronization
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
