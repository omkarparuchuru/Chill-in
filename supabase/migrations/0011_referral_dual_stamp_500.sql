-- ============================================================================
-- Migration 0011: Referral Dual-Stamp Reward (₹500+ Paid & Completed Order)
-- When a referred customer orders >= ₹500 (paid & completed), BOTH referrer
-- and referee receive +1 stamp atomically via the audited loyalty ledger.
-- Strictly additive & idempotent.
-- ============================================================================

CREATE OR REPLACE FUNCTION public.award_referral_dual_stamps(
  p_referral_code TEXT,
  p_referee_membership_id UUID,
  p_order_id UUID
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_code TEXT := UPPER(TRIM(COALESCE(p_referral_code, '')));
  v_ref public.referral_codes%ROWTYPE;
  v_order public.orders%ROWTYPE;
  v_existing INTEGER;
  v_referrer_res JSONB;
  v_referee_res JSONB;
BEGIN
  IF NOT public.has_staff_role(ARRAY['owner', 'manager', 'cashier']) THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;
  IF v_code = '' THEN
    RAISE EXCEPTION 'Referral code is required';
  END IF;

  SELECT * INTO v_ref FROM public.referral_codes WHERE UPPER(code) = v_code LIMIT 1;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Invalid referral code';
  END IF;

  -- Block self-referral
  IF v_ref.membership_id = p_referee_membership_id THEN
    RAISE EXCEPTION 'Self-referrals are not allowed';
  END IF;

  -- Validate order: must be PAID, COMPLETED, and >= ₹500 (50000 paise)
  SELECT * INTO v_order FROM public.orders WHERE id = p_order_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order not found';
  END IF;
  IF v_order.order_status <> 'completed' OR v_order.payment_status <> 'paid' THEN
    RAISE EXCEPTION 'Only PAID and COMPLETED orders qualify for referral stamps';
  END IF;
  IF v_order.total_paise < 50000 THEN
    RAISE EXCEPTION 'Order total must be at least ₹500 to award referral stamps';
  END IF;

  -- Prevent duplicate referral claim for the same referee or order
  SELECT COUNT(*) INTO v_existing
  FROM public.referral_events
  WHERE referee_membership_id = p_referee_membership_id
     OR qualifying_order_id = p_order_id;
  IF v_existing > 0 THEN
    RAISE EXCEPTION 'Referral reward already claimed for this customer or order';
  END IF;

  INSERT INTO public.referral_events (
    referral_code_id,
    referrer_membership_id,
    referee_membership_id,
    qualifying_order_id,
    status
  )
  VALUES (
    v_ref.id,
    v_ref.membership_id,
    p_referee_membership_id,
    p_order_id,
    'rewarded'
  );

  -- Award +1 stamp to BOTH referrer and referred customer (auto-unlocks reward at 6!)
  v_referrer_res := public.admin_adjust_member_stamps(
    v_ref.membership_id,
    1,
    'Referral bonus (friend order ' || v_order.order_number || ')'
  );
  v_referee_res := public.admin_adjust_member_stamps(
    p_referee_membership_id,
    1,
    'Welcome referral bonus (' || v_order.order_number || ')'
  );

  RETURN jsonb_build_object(
    'ok', TRUE,
    'order_number', v_order.order_number,
    'referrer_stamps', v_referrer_res,
    'referee_stamps', v_referee_res
  );
END;
$$;

REVOKE ALL ON FUNCTION public.award_referral_dual_stamps(TEXT, UUID, UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.award_referral_dual_stamps(TEXT, UUID, UUID) TO authenticated;

NOTIFY pgrst, 'reload schema';
