-- ============================================================================
-- Migration 0010: Admin Manual Stamp Adjustment RPC (Audited Ledger)
-- Strictly additive & idempotent. Does NOT delete any existing records.
-- ============================================================================

-- Ensure loyalty program uses 6 stamps & Free Sizzling Brownie (₹500 min)
UPDATE public.loyalty_programs
SET stamps_required = 6,
    min_order_paise = 50000,
    reward_title = 'Free Sizzling Brownie',
    updated_at = NOW();

CREATE OR REPLACE FUNCTION public.admin_adjust_member_stamps(
  p_membership_id UUID,
  p_delta INTEGER,
  p_reason TEXT DEFAULT 'Manual staff adjustment'
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_member public.customer_memberships%ROWTYPE;
  v_prog public.loyalty_programs%ROWTYPE;
  v_today DATE := (NOW() AT TIME ZONE 'Asia/Kolkata')::date;
  v_new_balance INTEGER;
  v_req INTEGER;
  v_reward_code TEXT;
BEGIN
  IF NOT public.has_staff_role(ARRAY['owner', 'manager', 'cashier']) THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;
  IF p_delta = 0 OR p_delta < -20 OR p_delta > 20 THEN
    RAISE EXCEPTION 'Adjustment must be between -20 and +20 stamps';
  END IF;

  SELECT * INTO v_member FROM public.customer_memberships WHERE id = p_membership_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Member not found';
  END IF;

  SELECT * INTO v_prog FROM public.loyalty_programs ORDER BY is_active DESC, created_at ASC LIMIT 1;
  v_req := COALESCE(v_prog.stamps_required, 6);

  v_new_balance := GREATEST(0, v_member.stamps_balance + p_delta);

  INSERT INTO public.loyalty_transactions (
    membership_id, program_id, tx_type, stamps_delta, business_date_ist, reason, performed_by
  )
  VALUES (
    p_membership_id,
    v_prog.id,
    'adjust',
    p_delta,
    v_today,
    COALESCE(NULLIF(LEFT(TRIM(p_reason), 160), ''), 'Manual staff adjustment'),
    auth.uid()
  );

  IF p_delta > 0 AND v_new_balance >= v_req AND v_prog.id IS NOT NULL THEN
    v_new_balance := v_new_balance - v_req;
    v_reward_code := 'RWD-' || UPPER(substr(encode(extensions.gen_random_bytes(4), 'hex'), 1, 6));
    INSERT INTO public.loyalty_rewards (
      membership_id, program_id, reward_code, title, reward_item_id, discount_paise, expires_at
    )
    VALUES (
      p_membership_id,
      v_prog.id,
      v_reward_code,
      COALESCE(v_prog.reward_title, 'Free Sizzling Brownie'),
      v_prog.reward_item_id,
      COALESCE(v_prog.reward_discount_paise, 0),
      NOW() + make_interval(days => COALESCE(v_prog.reward_expiry_days, 60))
    );
    INSERT INTO public.loyalty_transactions (
      membership_id, program_id, tx_type, stamps_delta, business_date_ist, reason, performed_by
    )
    VALUES (
      p_membership_id, v_prog.id, 'redeem_unlock', -v_req, v_today, 'Unlocked reward ' || v_reward_code, auth.uid()
    );
  END IF;

  UPDATE public.customer_memberships
  SET stamps_balance = v_new_balance,
      lifetime_stamps = CASE WHEN p_delta > 0 THEN lifetime_stamps + p_delta ELSE lifetime_stamps END,
      updated_at = NOW()
  WHERE id = p_membership_id;

  RETURN jsonb_build_object(
    'ok', TRUE,
    'stamps_balance', v_new_balance,
    'unlocked_reward', v_reward_code
  );
END;
$$;

REVOKE ALL ON FUNCTION public.admin_adjust_member_stamps(UUID, INTEGER, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_adjust_member_stamps(UUID, INTEGER, TEXT) TO authenticated;

NOTIFY pgrst, 'reload schema';
