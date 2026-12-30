-- ============================================================================
-- Migration 0008: Smart QR Table Sessions, Waiter Requests, Chill-In Rewards
-- Loyalty Ledger, Refer & Earn, Reward Coupons, CRM, Consents, Campaigns,
-- Notification Delivery Logs, Google Review Link, and Wallet Pass Architecture
--
-- SAFETY:
--   * Strictly ADDITIVE and idempotent (IF NOT EXISTS / ADD COLUMN IF NOT EXISTS).
--   * Does NOT delete any existing data, menu items, orders, or staff records.
--   * ALL example loyalty / referral / coupon programs start INACTIVE
--     (is_active = FALSE) until explicitly approved and enabled by the Owner.
--   * RLS enabled on every new table; zero unrestricted grants to anon.
--   * All financial values use integer paise (₹1 = 100 paise).
--   * Timezone: Asia/Kolkata.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA extensions;

-- ----------------------------------------------------------------------------
-- 0. Safe additive columns on existing store_settings & orders
-- ----------------------------------------------------------------------------
ALTER TABLE public.store_settings
  ADD COLUMN IF NOT EXISTS google_review_url TEXT,
  ADD COLUMN IF NOT EXISTS wa_reports_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS wa_report_phone TEXT,
  ADD COLUMN IF NOT EXISTS wa_report_hour_ist INTEGER NOT NULL DEFAULT 22 CHECK (wa_report_hour_ist BETWEEN 0 AND 23);

-- Refresh public_store_settings view so google_review_url is readable publicly (never exposes wa_report_phone!)
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_views WHERE schemaname = 'public' AND viewname = 'public_store_settings') THEN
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
      prep_time_pizza_mins,
      google_review_url
    FROM public.store_settings
    WHERE id = 1;
    GRANT SELECT ON public.public_store_settings TO anon, authenticated;
  END IF;
END $$;

-- ----------------------------------------------------------------------------
-- 1. PHASE 2: Smart QR Table Sessions & Service Requests
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.table_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  table_id UUID NOT NULL REFERENCES public.restaurant_tables(id) ON DELETE CASCADE,
  table_number TEXT NOT NULL,
  session_token TEXT NOT NULL UNIQUE DEFAULT encode(extensions.gen_random_bytes(24), 'hex'),
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'bill_requested', 'closed')),
  guest_count INTEGER NOT NULL DEFAULT 1 CHECK (guest_count >= 1 AND guest_count <= 30),
  bill_requested_at TIMESTAMPTZ,
  opened_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  closed_at TIMESTAMPTZ,
  closed_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Strictly at most ONE open/bill_requested session per physical table
CREATE UNIQUE INDEX IF NOT EXISTS idx_table_sessions_one_active
  ON public.table_sessions (table_id)
  WHERE status IN ('open', 'bill_requested');

CREATE INDEX IF NOT EXISTS idx_table_sessions_status ON public.table_sessions (status, opened_at DESC);

ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS table_session_id UUID REFERENCES public.table_sessions(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_orders_table_session_id ON public.orders (table_session_id) WHERE table_session_id IS NOT NULL;

CREATE TABLE IF NOT EXISTS public.table_service_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  table_session_id UUID NOT NULL REFERENCES public.table_sessions(id) ON DELETE CASCADE,
  table_id UUID NOT NULL REFERENCES public.restaurant_tables(id) ON DELETE CASCADE,
  table_number TEXT NOT NULL,
  request_type TEXT NOT NULL CHECK (request_type IN ('call_waiter', 'request_bill', 'water', 'cutlery', 'other')),
  note TEXT,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'acknowledged', 'resolved')),
  handled_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  handled_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_table_service_requests_open
  ON public.table_service_requests (status, created_at DESC);

-- ----------------------------------------------------------------------------
-- 2. PHASE 3: Customer Memberships, Consents & Chill-In Rewards Loyalty Ledger
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.customer_memberships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  member_code TEXT NOT NULL UNIQUE,
  ownership_token TEXT NOT NULL UNIQUE DEFAULT encode(extensions.gen_random_bytes(24), 'hex'),
  full_name TEXT NOT NULL,
  phone TEXT,
  phone_verified BOOLEAN NOT NULL DEFAULT FALSE,
  birthday DATE,
  stamps_balance INTEGER NOT NULL DEFAULT 0 CHECK (stamps_balance >= 0),
  lifetime_stamps INTEGER NOT NULL DEFAULT 0 CHECK (lifetime_stamps >= 0),
  total_visits INTEGER NOT NULL DEFAULT 0 CHECK (total_visits >= 0),
  total_spend_paise BIGINT NOT NULL DEFAULT 0 CHECK (total_spend_paise >= 0),
  first_purchase_at TIMESTAMPTZ,
  latest_purchase_at TIMESTAMPTZ,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  deletion_requested_at TIMESTAMPTZ,
  notes TEXT,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_customer_memberships_phone ON public.customer_memberships (phone) WHERE phone IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_customer_memberships_last_visit ON public.customer_memberships (latest_purchase_at DESC NULLS LAST);

CREATE TABLE IF NOT EXISTS public.customer_consents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  membership_id UUID NOT NULL REFERENCES public.customer_memberships(id) ON DELETE CASCADE,
  channel TEXT NOT NULL CHECK (channel IN ('order_updates', 'marketing_push', 'whatsapp_marketing')),
  granted BOOLEAN NOT NULL DEFAULT FALSE,
  source TEXT NOT NULL DEFAULT 'customer_pwa',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (membership_id, channel)
);

CREATE TABLE IF NOT EXISTS public.loyalty_programs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  min_order_paise INTEGER NOT NULL DEFAULT 20000 CHECK (min_order_paise >= 0),
  stamps_required INTEGER NOT NULL DEFAULT 5 CHECK (stamps_required >= 1),
  max_stamps_per_day INTEGER NOT NULL DEFAULT 1 CHECK (max_stamps_per_day >= 1),
  reward_title TEXT NOT NULL DEFAULT 'Free Signature Stick Waffle',
  reward_item_id TEXT REFERENCES public.menu_items(id) ON DELETE SET NULL,
  reward_discount_paise INTEGER NOT NULL DEFAULT 0 CHECK (reward_discount_paise >= 0),
  reward_min_order_paise INTEGER NOT NULL DEFAULT 0 CHECK (reward_min_order_paise >= 0),
  reward_expiry_days INTEGER NOT NULL DEFAULT 60 CHECK (reward_expiry_days >= 1),
  is_active BOOLEAN NOT NULL DEFAULT FALSE, -- Owner must explicitly activate!
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Seed draft (INACTIVE) default program so Owner can review and enable later
INSERT INTO public.loyalty_programs (
  name, min_order_paise, stamps_required, max_stamps_per_day,
  reward_title, reward_expiry_days, is_active
)
VALUES (
  'Chill-In Rewards', 20000, 5, 1,
  'Free Selected Waffle (Owner Configured)', 60, FALSE
)
ON CONFLICT (name) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.loyalty_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  membership_id UUID NOT NULL REFERENCES public.customer_memberships(id) ON DELETE CASCADE,
  program_id UUID REFERENCES public.loyalty_programs(id) ON DELETE SET NULL,
  order_id UUID REFERENCES public.orders(id) ON DELETE SET NULL,
  tx_type TEXT NOT NULL CHECK (tx_type IN ('issue', 'adjust', 'expire', 'reverse', 'redeem_unlock')),
  stamps_delta INTEGER NOT NULL,
  business_date_ist DATE NOT NULL DEFAULT ((NOW() AT TIME ZONE 'Asia/Kolkata')::date),
  reason TEXT,
  performed_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Guarantees AT MOST ONE standard stamp issued per qualifying order!
CREATE UNIQUE INDEX IF NOT EXISTS idx_loyalty_tx_one_issue_per_order
  ON public.loyalty_transactions (order_id)
  WHERE order_id IS NOT NULL AND tx_type = 'issue';

CREATE INDEX IF NOT EXISTS idx_loyalty_tx_member_date
  ON public.loyalty_transactions (membership_id, business_date_ist DESC);

CREATE TABLE IF NOT EXISTS public.loyalty_rewards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  membership_id UUID NOT NULL REFERENCES public.customer_memberships(id) ON DELETE CASCADE,
  program_id UUID REFERENCES public.loyalty_programs(id) ON DELETE SET NULL,
  reward_code TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  reward_item_id TEXT REFERENCES public.menu_items(id) ON DELETE SET NULL,
  discount_paise INTEGER NOT NULL DEFAULT 0 CHECK (discount_paise >= 0),
  status TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'redeemed', 'expired', 'reversed')),
  expires_at TIMESTAMPTZ NOT NULL,
  redeemed_order_id UUID REFERENCES public.orders(id) ON DELETE SET NULL,
  redeemed_at TIMESTAMPTZ,
  redeemed_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_loyalty_rewards_member ON public.loyalty_rewards (membership_id, status);

-- ----------------------------------------------------------------------------
-- 3. PHASE 4: Chill-In Refer & Earn + Reward Coupons
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.referral_codes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  membership_id UUID NOT NULL UNIQUE REFERENCES public.customer_memberships(id) ON DELETE CASCADE,
  code TEXT NOT NULL UNIQUE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.referral_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  referral_code_id UUID NOT NULL REFERENCES public.referral_codes(id) ON DELETE CASCADE,
  referrer_membership_id UUID NOT NULL REFERENCES public.customer_memberships(id) ON DELETE CASCADE,
  referee_membership_id UUID NOT NULL REFERENCES public.customer_memberships(id) ON DELETE CASCADE,
  order_id UUID UNIQUE REFERENCES public.orders(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'qualified', 'rewarded', 'reversed', 'flagged')),
  flag_reason TEXT,
  referee_discount_paise INTEGER NOT NULL DEFAULT 0 CHECK (referee_discount_paise >= 0),
  referrer_reward_paise INTEGER NOT NULL DEFAULT 0 CHECK (referrer_reward_paise >= 0),
  reviewed_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_no_self_referral CHECK (referrer_membership_id <> referee_membership_id)
);

CREATE TABLE IF NOT EXISTS public.reward_coupons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  membership_id UUID REFERENCES public.customer_memberships(id) ON DELETE SET NULL,
  source TEXT NOT NULL DEFAULT 'manual' CHECK (source IN ('referral_referrer', 'referral_referee', 'loyalty', 'campaign', 'manual')),
  discount_paise INTEGER NOT NULL CHECK (discount_paise >= 0),
  min_order_paise INTEGER NOT NULL DEFAULT 0 CHECK (min_order_paise >= 0),
  usage_limit INTEGER NOT NULL DEFAULT 1 CHECK (usage_limit >= 1),
  used_count INTEGER NOT NULL DEFAULT 0 CHECK (used_count >= 0),
  allow_stacking BOOLEAN NOT NULL DEFAULT FALSE,
  starts_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ,
  is_active BOOLEAN NOT NULL DEFAULT FALSE, -- Owner must explicitly activate!
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Seed draft (INACTIVE) campaign rules matching owner's suggested values for review
INSERT INTO public.reward_coupons (
  code, title, source, discount_paise, min_order_paise, usage_limit, allow_stacking, is_active
)
VALUES
  ('REFERFRIEND20', 'Draft: Friend First Order ₹20 Off (Min ₹249)', 'referral_referee', 2000, 24900, 9999, FALSE, FALSE),
  ('REFERREWARD30', 'Draft: Referrer Reward ₹30 Off (Min ₹249)',   'referral_referrer', 3000, 24900, 1,    FALSE, FALSE)
ON CONFLICT (code) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.coupon_redemptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  coupon_id UUID NOT NULL REFERENCES public.reward_coupons(id) ON DELETE CASCADE,
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  membership_id UUID REFERENCES public.customer_memberships(id) ON DELETE SET NULL,
  discount_applied_paise INTEGER NOT NULL CHECK (discount_applied_paise >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (coupon_id, order_id)
);

-- ----------------------------------------------------------------------------
-- 4. PHASE 5 & 6: Marketing Campaigns & Notification Delivery Logs
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.marketing_campaigns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  segment TEXT NOT NULL DEFAULT 'all_consented' CHECK (segment IN ('all_consented', 'inactive', 'reward_eligible', 'referral', 'new_members', 'birthday')),
  channel TEXT NOT NULL DEFAULT 'web_push' CHECK (channel IN ('web_push', 'whatsapp')),
  message_body TEXT NOT NULL,
  inactive_days_threshold INTEGER DEFAULT 14 CHECK (inactive_days_threshold IS NULL OR inactive_days_threshold >= 1),
  cooldown_days INTEGER NOT NULL DEFAULT 7 CHECK (cooldown_days >= 1),
  scheduled_for TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'scheduled', 'sent', 'paused')),
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.notification_delivery_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id UUID REFERENCES public.marketing_campaigns(id) ON DELETE SET NULL,
  order_id UUID REFERENCES public.orders(id) ON DELETE SET NULL,
  membership_id UUID REFERENCES public.customer_memberships(id) ON DELETE SET NULL,
  channel TEXT NOT NULL CHECK (channel IN ('web_push', 'whatsapp', 'in_app')),
  notification_type TEXT NOT NULL DEFAULT 'general',
  recipient_ref TEXT,
  status TEXT NOT NULL DEFAULT 'queued' CHECK (status IN ('queued', 'sent', 'failed', 'skipped')),
  error_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_notif_logs_created ON public.notification_delivery_logs (created_at DESC);

-- ----------------------------------------------------------------------------
-- 5. PHASE 7: Apple Wallet & Google Wallet Pass Architecture
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.wallet_passes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  membership_id UUID NOT NULL REFERENCES public.customer_memberships(id) ON DELETE CASCADE,
  provider TEXT NOT NULL CHECK (provider IN ('google', 'apple')),
  pass_object_id TEXT UNIQUE,
  serial_number TEXT UNIQUE,
  status TEXT NOT NULL DEFAULT 'pending_setup' CHECK (status IN ('pending_setup', 'active', 'revoked')),
  last_synced_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (membership_id, provider)
);

-- ----------------------------------------------------------------------------
-- 6. Triggers for updated_at
-- ----------------------------------------------------------------------------
DO $$
DECLARE
  t TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'table_sessions', 'customer_memberships', 'loyalty_programs', 'marketing_campaigns'
  ] LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_%I_updated_at ON public.%I', t, t);
    EXECUTE format('CREATE TRIGGER trg_%I_updated_at BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.set_updated_at()', t, t);
  END LOOP;
END $$;

-- ----------------------------------------------------------------------------
-- 7. Strict RLS Policies & Table Grants (ZERO anon table access!)
-- ----------------------------------------------------------------------------
DO $$
DECLARE
  t TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'table_sessions', 'table_service_requests',
    'customer_memberships', 'customer_consents',
    'loyalty_programs', 'loyalty_transactions', 'loyalty_rewards',
    'referral_codes', 'referral_events',
    'reward_coupons', 'coupon_redemptions',
    'marketing_campaigns', 'notification_delivery_logs',
    'wallet_passes'
  ] LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('REVOKE ALL ON TABLE public.%I FROM anon', t);
    EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.%I TO authenticated', t);
  END LOOP;
END $$;

-- Table sessions & service requests: staff only direct access (guests use SECURITY DEFINER token RPCs!)
DROP POLICY IF EXISTS "Staff read table sessions" ON public.table_sessions;
CREATE POLICY "Staff read table sessions" ON public.table_sessions FOR SELECT TO authenticated USING (public.is_active_staff());
DROP POLICY IF EXISTS "Staff manage table sessions" ON public.table_sessions;
CREATE POLICY "Staff manage table sessions" ON public.table_sessions FOR ALL TO authenticated
  USING (public.has_staff_role(ARRAY['owner', 'manager', 'cashier']))
  WITH CHECK (public.has_staff_role(ARRAY['owner', 'manager', 'cashier']));

DROP POLICY IF EXISTS "Staff read service requests" ON public.table_service_requests;
CREATE POLICY "Staff read service requests" ON public.table_service_requests FOR SELECT TO authenticated USING (public.is_active_staff());
DROP POLICY IF EXISTS "Staff update service requests" ON public.table_service_requests;
CREATE POLICY "Staff update service requests" ON public.table_service_requests FOR UPDATE TO authenticated
  USING (public.is_active_staff()) WITH CHECK (public.is_active_staff());

-- Customer CRM & Loyalty: strictly Owner/Manager (Cashier can view memberships to assist at counter)
DROP POLICY IF EXISTS "Staff read memberships" ON public.customer_memberships;
CREATE POLICY "Staff read memberships" ON public.customer_memberships FOR SELECT TO authenticated
  USING (public.has_staff_role(ARRAY['owner', 'manager', 'cashier']));
DROP POLICY IF EXISTS "Owner manager manage memberships" ON public.customer_memberships;
CREATE POLICY "Owner manager manage memberships" ON public.customer_memberships FOR ALL TO authenticated
  USING (public.has_staff_role(ARRAY['owner', 'manager']))
  WITH CHECK (public.has_staff_role(ARRAY['owner', 'manager']));

DROP POLICY IF EXISTS "Staff read consents" ON public.customer_consents;
CREATE POLICY "Staff read consents" ON public.customer_consents FOR SELECT TO authenticated
  USING (public.has_staff_role(ARRAY['owner', 'manager']));
DROP POLICY IF EXISTS "Owner manager manage consents" ON public.customer_consents;
CREATE POLICY "Owner manager manage consents" ON public.customer_consents FOR ALL TO authenticated
  USING (public.has_staff_role(ARRAY['owner', 'manager']))
  WITH CHECK (public.has_staff_role(ARRAY['owner', 'manager']));

DROP POLICY IF EXISTS "Staff read loyalty programs" ON public.loyalty_programs;
CREATE POLICY "Staff read loyalty programs" ON public.loyalty_programs FOR SELECT TO authenticated USING (public.is_active_staff());
DROP POLICY IF EXISTS "Owner manage loyalty programs" ON public.loyalty_programs;
CREATE POLICY "Owner manage loyalty programs" ON public.loyalty_programs FOR ALL TO authenticated
  USING (public.has_staff_role(ARRAY['owner'])) WITH CHECK (public.has_staff_role(ARRAY['owner']));

DROP POLICY IF EXISTS "Staff read loyalty tx" ON public.loyalty_transactions;
CREATE POLICY "Staff read loyalty tx" ON public.loyalty_transactions FOR SELECT TO authenticated
  USING (public.has_staff_role(ARRAY['owner', 'manager', 'cashier']));
DROP POLICY IF EXISTS "Owner manager insert loyalty tx" ON public.loyalty_transactions;
CREATE POLICY "Owner manager insert loyalty tx" ON public.loyalty_transactions FOR INSERT TO authenticated
  WITH CHECK (public.has_staff_role(ARRAY['owner', 'manager']));

DROP POLICY IF EXISTS "Staff read loyalty rewards" ON public.loyalty_rewards;
CREATE POLICY "Staff read loyalty rewards" ON public.loyalty_rewards FOR SELECT TO authenticated
  USING (public.has_staff_role(ARRAY['owner', 'manager', 'cashier']));
DROP POLICY IF EXISTS "Owner manager manage loyalty rewards" ON public.loyalty_rewards;
CREATE POLICY "Owner manager manage loyalty rewards" ON public.loyalty_rewards FOR ALL TO authenticated
  USING (public.has_staff_role(ARRAY['owner', 'manager']))
  WITH CHECK (public.has_staff_role(ARRAY['owner', 'manager']));

-- Referrals, Coupons, Campaigns, Logs, Wallet Passes: Owner/Manager
DO $$
DECLARE
  t TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'referral_codes', 'referral_events', 'reward_coupons', 'coupon_redemptions',
    'marketing_campaigns', 'notification_delivery_logs', 'wallet_passes'
  ] LOOP
    EXECUTE format('DROP POLICY IF EXISTS "Owner manager manage %s" ON public.%I', t, t);
    EXECUTE format(
      'CREATE POLICY "Owner manager manage %s" ON public.%I FOR ALL TO authenticated USING (public.has_staff_role(ARRAY[''owner'', ''manager''])) WITH CHECK (public.has_staff_role(ARRAY[''owner'', ''manager'']))',
      t, t
    );
  END LOOP;
END $$;

-- ----------------------------------------------------------------------------
-- 8. Secure SECURITY DEFINER RPCs
-- ----------------------------------------------------------------------------

-- 8a. Open or reuse active table session from QR token (public safe)
CREATE OR REPLACE FUNCTION public.open_or_get_table_session(p_table_token TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_table public.restaurant_tables%ROWTYPE;
  v_session public.table_sessions%ROWTYPE;
BEGIN
  SELECT * INTO v_table
  FROM public.restaurant_tables
  WHERE table_token = p_table_token AND is_active = TRUE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', FALSE, 'error', 'Invalid or inactive table QR code');
  END IF;

  SELECT * INTO v_session
  FROM public.table_sessions
  WHERE table_id = v_table.id AND status IN ('open', 'bill_requested')
  LIMIT 1;

  IF NOT FOUND THEN
    INSERT INTO public.table_sessions (table_id, table_number, status)
    VALUES (v_table.id, v_table.table_number, 'open')
    RETURNING * INTO v_session;
  END IF;

  RETURN jsonb_build_object(
    'ok', TRUE,
    'session_id', v_session.id,
    'session_token', v_session.session_token,
    'table_number', v_table.table_number,
    'display_label', v_table.display_label,
    'status', v_session.status,
    'opened_at', v_session.opened_at
  );
END;
$$;

-- 8b. Create rate-limited waiter / bill service request (public safe via session_token)
CREATE OR REPLACE FUNCTION public.create_table_service_request(
  p_session_token TEXT,
  p_request_type TEXT,
  p_note TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_session public.table_sessions%ROWTYPE;
  v_recent_count INTEGER;
  v_req public.table_service_requests%ROWTYPE;
BEGIN
  IF p_request_type NOT IN ('call_waiter', 'request_bill', 'water', 'cutlery', 'other') THEN
    RAISE EXCEPTION 'Invalid service request type';
  END IF;

  SELECT * INTO v_session
  FROM public.table_sessions
  WHERE session_token = p_session_token AND status IN ('open', 'bill_requested');

  IF NOT FOUND THEN
    RAISE EXCEPTION 'No active table session found';
  END IF;

  -- Rate limit: max 1 identical request per 60 seconds per table session
  SELECT COUNT(*) INTO v_recent_count
  FROM public.table_service_requests
  WHERE table_session_id = v_session.id
    AND request_type = p_request_type
    AND created_at > NOW() - INTERVAL '60 seconds';

  IF v_recent_count > 0 THEN
    RETURN jsonb_build_object('ok', TRUE, 'rate_limited', TRUE, 'message', 'Request already sent — staff will be with you shortly.');
  END IF;

  INSERT INTO public.table_service_requests (table_session_id, table_id, table_number, request_type, note)
  VALUES (v_session.id, v_session.table_id, v_session.table_number, p_request_type, NULLIF(LEFT(TRIM(COALESCE(p_note, '')), 200), ''))
  RETURNING * INTO v_req;

  IF p_request_type = 'request_bill' THEN
    UPDATE public.table_sessions
    SET status = 'bill_requested', bill_requested_at = COALESCE(bill_requested_at, NOW())
    WHERE id = v_session.id;
  END IF;

  INSERT INTO public.notifications (type, title, message, target_roles)
  VALUES (
    'system',
    CASE WHEN p_request_type = 'request_bill'
      THEN 'Bill Requested • Table ' || v_session.table_number
      ELSE 'Waiter Call • Table ' || v_session.table_number END,
    COALESCE(NULLIF(TRIM(p_note), ''), replace(p_request_type, '_', ' ')),
    ARRAY['owner', 'manager', 'cashier']
  );

  RETURN jsonb_build_object('ok', TRUE, 'request_id', v_req.id, 'request_type', v_req.request_type, 'table_number', v_session.table_number);
END;
$$;

-- 8c. Staff: close table session
CREATE OR REPLACE FUNCTION public.close_table_session(p_session_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
BEGIN
  IF NOT public.has_staff_role(ARRAY['owner', 'manager', 'cashier']) THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  UPDATE public.table_sessions
  SET status = 'closed', closed_at = NOW(), closed_by = auth.uid()
  WHERE id = p_session_id AND status IN ('open', 'bill_requested');

  UPDATE public.table_service_requests
  SET status = 'resolved', handled_by = auth.uid(), handled_at = NOW()
  WHERE table_session_id = p_session_id AND status <> 'resolved';

  RETURN jsonb_build_object('ok', TRUE, 'session_id', p_session_id);
END;
$$;

-- 8d. Optional guest membership enrollment (returns unguessable ownership_token once!)
CREATE OR REPLACE FUNCTION public.create_guest_membership(
  p_full_name TEXT,
  p_phone TEXT DEFAULT NULL,
  p_order_updates_consent BOOLEAN DEFAULT TRUE,
  p_marketing_consent BOOLEAN DEFAULT FALSE
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_code TEXT;
  v_ref_code TEXT;
  v_member public.customer_memberships%ROWTYPE;
BEGIN
  IF LENGTH(TRIM(COALESCE(p_full_name, ''))) < 2 THEN
    RAISE EXCEPTION 'Name is required';
  END IF;

  v_code := 'CIR-' || UPPER(substr(encode(extensions.gen_random_bytes(4), 'hex'), 1, 6));
  v_ref_code := 'CHILL-' || UPPER(substr(encode(extensions.gen_random_bytes(4), 'hex'), 1, 6));

  INSERT INTO public.customer_memberships (member_code, full_name, phone)
  VALUES (v_code, LEFT(TRIM(p_full_name), 80), NULLIF(LEFT(TRIM(COALESCE(p_phone, '')), 20), ''))
  RETURNING * INTO v_member;

  INSERT INTO public.referral_codes (membership_id, code)
  VALUES (v_member.id, v_ref_code);

  INSERT INTO public.customer_consents (membership_id, channel, granted, source)
  VALUES
    (v_member.id, 'order_updates', COALESCE(p_order_updates_consent, TRUE), 'customer_pwa'),
    (v_member.id, 'marketing_push', COALESCE(p_marketing_consent, FALSE), 'customer_pwa'),
    (v_member.id, 'whatsapp_marketing', FALSE, 'customer_pwa');

  RETURN jsonb_build_object(
    'ok', TRUE,
    'member_code', v_member.member_code,
    'ownership_token', v_member.ownership_token,
    'full_name', v_member.full_name,
    'referral_code', v_ref_code
  );
END;
$$;

-- 8e. Fetch digital loyalty card strictly by unguessable ownership_token (never phone alone!)
CREATE OR REPLACE FUNCTION public.get_membership_by_token(p_ownership_token TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_m public.customer_memberships%ROWTYPE;
  v_prog public.loyalty_programs%ROWTYPE;
  v_ref TEXT;
  v_rewards JSONB;
  v_txs JSONB;
  v_consents JSONB;
  v_referrals_done INTEGER;
BEGIN
  SELECT * INTO v_m FROM public.customer_memberships WHERE ownership_token = p_ownership_token AND is_active = TRUE;
  IF NOT FOUND THEN
    RETURN NULL;
  END IF;

  SELECT * INTO v_prog FROM public.loyalty_programs ORDER BY is_active DESC, created_at ASC LIMIT 1;
  SELECT code INTO v_ref FROM public.referral_codes WHERE membership_id = v_m.id LIMIT 1;

  SELECT COALESCE(jsonb_agg(jsonb_build_object(
    'id', r.id, 'reward_code', r.reward_code, 'title', r.title,
    'status', r.status, 'expires_at', r.expires_at, 'redeemed_at', r.redeemed_at
  ) ORDER BY r.created_at DESC), '[]'::jsonb) INTO v_rewards
  FROM public.loyalty_rewards r WHERE r.membership_id = v_m.id;

  SELECT COALESCE(jsonb_agg(jsonb_build_object(
    'id', tx.id, 'tx_type', tx.tx_type, 'stamps_delta', tx.stamps_delta,
    'reason', tx.reason, 'created_at', tx.created_at
  ) ORDER BY tx.created_at DESC), '[]'::jsonb) INTO v_txs
  FROM (SELECT * FROM public.loyalty_transactions WHERE membership_id = v_m.id ORDER BY created_at DESC LIMIT 15) tx;

  SELECT COALESCE(jsonb_object_agg(channel, granted), '{}'::jsonb) INTO v_consents
  FROM public.customer_consents WHERE membership_id = v_m.id;

  SELECT COUNT(*) INTO v_referrals_done FROM public.referral_events
  WHERE referrer_membership_id = v_m.id AND status IN ('qualified', 'rewarded');

  RETURN jsonb_build_object(
    'member_code', v_m.member_code,
    'full_name', v_m.full_name,
    'stamps_balance', v_m.stamps_balance,
    'lifetime_stamps', v_m.lifetime_stamps,
    'total_visits', v_m.total_visits,
    'program_active', COALESCE(v_prog.is_active, FALSE),
    'stamps_required', COALESCE(v_prog.stamps_required, 5),
    'min_order_paise', COALESCE(v_prog.min_order_paise, 50000),
    'reward_title', COALESCE(v_prog.reward_title, 'Free Sizzling Brownie'),
    'referral_code', v_ref,
    'successful_referrals', v_referrals_done,
    'rewards', v_rewards,
    'transactions', v_txs,
    'consents', v_consents
  );
END;
$$;

-- 8f. Staff: issue 1 qualifying stamp atomically for a paid & completed order (idempotent!)
CREATE OR REPLACE FUNCTION public.issue_loyalty_stamp_for_order(
  p_order_id UUID,
  p_membership_id UUID
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_order public.orders%ROWTYPE;
  v_prog public.loyalty_programs%ROWTYPE;
  v_member public.customer_memberships%ROWTYPE;
  v_today DATE := (NOW() AT TIME ZONE 'Asia/Kolkata')::date;
  v_today_count INTEGER;
  v_new_balance INTEGER;
  v_reward_code TEXT;
BEGIN
  IF NOT public.has_staff_role(ARRAY['owner', 'manager', 'cashier']) THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  SELECT * INTO v_prog FROM public.loyalty_programs WHERE is_active = TRUE ORDER BY created_at ASC LIMIT 1;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', FALSE, 'error', 'Loyalty program is not active yet. Enable it in Loyalty settings first.');
  END IF;

  SELECT * INTO v_order FROM public.orders WHERE id = p_order_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Order not found'; END IF;
  IF v_order.order_status <> 'completed' OR v_order.payment_status <> 'paid' THEN
    RETURN jsonb_build_object('ok', FALSE, 'error', 'Only PAID and COMPLETED orders qualify for loyalty stamps.');
  END IF;
  IF v_order.total_paise < v_prog.min_order_paise THEN
    RETURN jsonb_build_object('ok', FALSE, 'error', 'Order total is below the minimum qualifying amount.');
  END IF;

  -- Check daily stamp cap
  SELECT COUNT(*) INTO v_today_count
  FROM public.loyalty_transactions
  WHERE membership_id = p_membership_id AND tx_type = 'issue' AND business_date_ist = v_today;

  IF v_today_count >= v_prog.max_stamps_per_day THEN
    RETURN jsonb_build_object('ok', FALSE, 'error', 'Daily stamp limit already reached for this member.');
  END IF;

  SELECT * INTO v_member FROM public.customer_memberships WHERE id = p_membership_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Membership not found'; END IF;

  INSERT INTO public.loyalty_transactions (membership_id, program_id, order_id, tx_type, stamps_delta, business_date_ist, reason, performed_by)
  VALUES (p_membership_id, v_prog.id, p_order_id, 'issue', 1, v_today, 'Qualifying order ' || v_order.order_number, auth.uid());

  v_new_balance := v_member.stamps_balance + 1;

  IF v_new_balance >= v_prog.stamps_required THEN
    v_new_balance := v_new_balance - v_prog.stamps_required;
    v_reward_code := 'RWD-' || UPPER(substr(encode(extensions.gen_random_bytes(4), 'hex'), 1, 6));
    INSERT INTO public.loyalty_rewards (membership_id, program_id, reward_code, title, reward_item_id, discount_paise, expires_at)
    VALUES (p_membership_id, v_prog.id, v_reward_code, v_prog.reward_title, v_prog.reward_item_id, v_prog.reward_discount_paise, NOW() + make_interval(days => v_prog.reward_expiry_days));

    INSERT INTO public.loyalty_transactions (membership_id, program_id, order_id, tx_type, stamps_delta, business_date_ist, reason, performed_by)
    VALUES (p_membership_id, v_prog.id, p_order_id, 'redeem_unlock', -v_prog.stamps_required, v_today, 'Unlocked reward ' || v_reward_code, auth.uid());
  END IF;

  UPDATE public.customer_memberships
  SET stamps_balance = v_new_balance,
      lifetime_stamps = lifetime_stamps + 1,
      total_visits = total_visits + 1,
      total_spend_paise = total_spend_paise + v_order.total_paise,
      first_purchase_at = COALESCE(first_purchase_at, v_order.created_at),
      latest_purchase_at = GREATEST(COALESCE(latest_purchase_at, v_order.created_at), v_order.created_at)
  WHERE id = p_membership_id;

  RETURN jsonb_build_object('ok', TRUE, 'stamps_balance', v_new_balance, 'unlocked_reward', v_reward_code);
END;
$$;

-- 8g. Staff: redeem available reward atomically (FOR UPDATE prevents double redemption!)
CREATE OR REPLACE FUNCTION public.redeem_loyalty_reward(
  p_reward_id UUID,
  p_order_id UUID
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_r public.loyalty_rewards%ROWTYPE;
BEGIN
  IF NOT public.has_staff_role(ARRAY['owner', 'manager', 'cashier']) THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  SELECT * INTO v_r FROM public.loyalty_rewards WHERE id = p_reward_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Reward not found'; END IF;
  IF v_r.status <> 'available' THEN RAISE EXCEPTION 'Reward already redeemed or unavailable'; END IF;
  IF v_r.expires_at < NOW() THEN
    UPDATE public.loyalty_rewards SET status = 'expired' WHERE id = p_reward_id;
    RAISE EXCEPTION 'Reward has expired';
  END IF;

  UPDATE public.loyalty_rewards
  SET status = 'redeemed', redeemed_order_id = p_order_id, redeemed_at = NOW(), redeemed_by = auth.uid()
  WHERE id = p_reward_id;

  RETURN jsonb_build_object('ok', TRUE, 'reward_code', v_r.reward_code, 'order_id', p_order_id);
END;
$$;

-- Explicit RPC execute grants
REVOKE ALL ON FUNCTION public.open_or_get_table_session(TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.open_or_get_table_session(TEXT) TO anon, authenticated;

REVOKE ALL ON FUNCTION public.create_table_service_request(TEXT, TEXT, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.create_table_service_request(TEXT, TEXT, TEXT) TO anon, authenticated;

REVOKE ALL ON FUNCTION public.create_guest_membership(TEXT, TEXT, BOOLEAN, BOOLEAN) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.create_guest_membership(TEXT, TEXT, BOOLEAN, BOOLEAN) TO anon, authenticated;

REVOKE ALL ON FUNCTION public.get_membership_by_token(TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_membership_by_token(TEXT) TO anon, authenticated;

REVOKE ALL ON FUNCTION public.close_table_session(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.close_table_session(UUID) TO authenticated;

REVOKE ALL ON FUNCTION public.issue_loyalty_stamp_for_order(UUID, UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.issue_loyalty_stamp_for_order(UUID, UUID) TO authenticated;

REVOKE ALL ON FUNCTION public.redeem_loyalty_reward(UUID, UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.redeem_loyalty_reward(UUID, UUID) TO authenticated;

NOTIFY pgrst, 'reload schema';
