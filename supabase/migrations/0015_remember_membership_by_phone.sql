-- Remember existing loyalty stamp card by matching normalized 10-digit WhatsApp number AND full name
-- Keeps security tighter than phone-only lookup while letting returning guests restore their card across devices.
CREATE OR REPLACE FUNCTION public.find_membership_by_phone(
  p_full_name TEXT,
  p_phone TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_digits TEXT;
  v_name TEXT;
  v_member public.customer_memberships%ROWTYPE;
BEGIN
  v_digits := right(regexp_replace(COALESCE(p_phone, ''), '\D', '', 'g'), 10);
  v_name := lower(trim(COALESCE(p_full_name, '')));

  IF length(v_digits) < 10 OR length(v_name) < 2 THEN
    RETURN NULL;
  END IF;

  SELECT *
  INTO v_member
  FROM public.customer_memberships
  WHERE right(regexp_replace(COALESCE(phone, ''), '\D', '', 'g'), 10) = v_digits
    AND lower(trim(full_name)) = v_name
  ORDER BY stamps_balance DESC, created_at ASC
  LIMIT 1;

  IF NOT FOUND THEN
    RETURN NULL;
  END IF;

  RETURN jsonb_build_object(
    'id', v_member.id,
    'member_code', v_member.member_code,
    'full_name', v_member.full_name,
    'ownership_token', v_member.ownership_token,
    'stamps_balance', v_member.stamps_balance
  );
END;
$$;

REVOKE ALL ON FUNCTION public.find_membership_by_phone(TEXT, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.find_membership_by_phone(TEXT, TEXT) TO anon, authenticated;

NOTIFY pgrst, 'reload schema';
