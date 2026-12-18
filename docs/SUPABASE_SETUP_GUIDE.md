# Chill-In Tenali — Supabase & Vercel Setup Guide

Follow these steps to connect your Supabase backend, migrate the menu, and deploy the complete Restaurant Management System:

## 1. Create a Supabase Project
1. Go to https://supabase.com/dashboard and click **New Project**.
2. Name the project `chill-in-tenali`, set a strong database password, and pick the closest region (e.g., **Mumbai — `ap-south-1`**).
3. Wait ~2 minutes for provisioning to finish.

## 2. Configure Environment Variables
1. In Supabase Dashboard, open **Project Settings → API**.
2. Copy `.env.example` to `.env` in `d:\Chill In\.env` (`.env` is gitignored and must NEVER be committed).
3. Fill in:
   - `VITE_SUPABASE_URL` = Project URL (e.g. `https://xxxxx.supabase.co`)
   - `VITE_SUPABASE_ANON_KEY` = `anon` / `public` key
   - `SUPABASE_SERVICE_ROLE_KEY` = `service_role` secret key (used ONLY for CLI menu seeding — never expose it in `VITE_*` variables).

## 3. Apply Database Migrations
Open **Supabase Dashboard → SQL Editor → New Query** and run these 4 migration files in exact order:
1. `supabase/migrations/0001_initial_schema.sql`
2. `supabase/migrations/0002_rls_and_security.sql`
3. `supabase/migrations/0003_security_hardening_and_rpcs.sql`
4. `supabase/migrations/0004_storage_and_realtime.sql`

*(Migration `0004_storage_and_realtime.sql` automatically creates the `menu-images` public bucket and `expense-receipts` private bucket with staff-only write policies.)*

## 4. Import All 15 Categories & 143 Menu Items (Idempotent)
Choose either method:
- **Option A (SQL Editor):** Copy & run `supabase/seed_menu.sql` in **Supabase SQL Editor**.
- **Option B (Node CLI):** With `VITE_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` set in `.env`, run:
  ```bash
  node scripts/seed-menu.mjs
  ```

## 5. Create the First Owner Account
1. In **Supabase Dashboard → Authentication → Providers → Email**, ensure public signups are disabled (**Allow new users to sign up** = OFF, or keep registration closed via our RLS).
2. Open **Authentication → Users → Add User → Create New User**:
   - Enter the Owner's email and a strong password, with **Auto Confirm User** checked.
3. Copy the newly created User **UUID** and run in **SQL Editor**:
```sql
INSERT INTO public.profiles (id, full_name, email, role_key, is_active)
VALUES (
  'PASTE-USER-UUID-HERE',
  'Store Owner',
  'owner@example.com',
  'owner',
  true
)
ON CONFLICT (id) DO UPDATE SET role_key = 'owner', is_active = true;
```

## 6. Run & Verify Locally
1. Run `npm run dev`.
2. Visit `/` — confirm the public menu renders with no login and no admin links.
3. Navigate directly to `/admin/login` and sign in with your Owner account.
4. Test `/admin`, `/admin/menu` (pause/resume syncs live to `/`), `/admin/pos`, `/admin/kitchen`, `/admin/collections`, `/admin/expenses`, `/admin/analytics`, `/admin/inventory`, `/admin/offers`, `/admin/tables`, `/admin/feedback`, `/admin/staff`, `/admin/reports`, and `/admin/settings`.

## 7. Deploy to Vercel
1. In **Vercel Dashboard → Project → Settings → Environment Variables**, add:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
2. Push your branch / merge to `main` and deploy. `vercel.json` is already configured so refreshing `/admin`, `/admin/login`, `/admin/*`, or `/order/:token` never returns a 404.
