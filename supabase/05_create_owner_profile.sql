-- ============================================================================
-- Chill-In Tenali — Create First Authorised Owner Account Profile (Step 6)
-- ============================================================================
-- BEFORE running this SQL:
--   1. Open Supabase Dashboard -> Authentication -> Sign In / Providers -> Email
--      and DISABLE public signups ("Allow new users to sign up" = OFF).
--   2. Open Authentication -> Users -> Add user -> Create new user.
--      Enter your real email + strong password, check "Auto Confirm User", click Create.
--   3. Copy the newly created user's UUID from the Users table.
--   4. Replace the 3 placeholder values below and click Run.
--
-- NEVER hardcode passwords or commit real credentials to Git.
-- ============================================================================

INSERT INTO public.profiles (id, full_name, email, role_key, is_active)
VALUES (
  'PASTE-YOUR-AUTH-USER-UUID-HERE'::uuid,
  'Owner Full Name',
  'your-owner-email@example.com',
  'owner',
  TRUE
)
ON CONFLICT (id) DO UPDATE SET
  role_key = 'owner',
  is_active = TRUE;

-- Verify your owner profile was created:
SELECT id, full_name, email, role_key, is_active, created_at
FROM public.profiles
WHERE role_key = 'owner';
