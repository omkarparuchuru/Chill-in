-- ============================================================================
-- Chill-In Tenali — Fix NULL Role Guard in POS/Payment RPCs + Revoke anon
-- ============================================================================
-- In PostgreSQL, `NULL NOT IN ('owner','manager','cashier')` evaluates to NULL
-- (falsy), so an unauthenticated caller could pass the initial role check.
-- This migration switches both RPCs to `IF NOT public.has_staff_role(...)`
-- and revokes `EXECUTE` from PUBLIC/anon on all staff-only RPCs.
-- ============================================================================

-- 1. Revoke anonymous execution on staff-only functions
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

-- 2. Harden create_pos_order with explicit NULL-safe role check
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

-- 3. Harden record_payment with explicit NULL-safe role check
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
