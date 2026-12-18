# Chill-In Tenali — Setup & Deployment Guide

This guide walks you through connecting Supabase, applying database migrations, importing all 143 existing menu items idempotently, creating the first Owner account, running locally, and deploying to Vercel.

> **Security Notice:** Never commit `.env` or expose `SUPABASE_SERVICE_ROLE_KEY` in frontend code or `VITE_*` variables.

---

## 1. Create a Supabase Project

1. Go to https://supabase.com/dashboard and create a new project (choose **Mumbai / South Asia `ap-south-1`** for lowest latency in Tenali).
2. Wait for the database to finish provisioning.
3. Go to **Project Settings → API** and copy:
   - **Project URL** (`https://<ref>.supabase.co`)
   - **anon public key**
   - **service_role key** (optional — only needed if running `scripts/seed-menu.mjs` locally)

## 2. Configure Local Environment Variables

1. Copy `.env.example` to `.env`:
   ```powershell
   Copy-Item .env.example .env
   ```
2. Fill in:
   ```env
   VITE_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
   VITE_SUPABASE_ANON_KEY=YOUR_ANON_KEY
   # Optional local CLI seed only (NEVER prefix with VITE_):
   SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVICE_ROLE_KEY
   ```

## 3. Apply Database Migrations

In **Supabase Dashboard → SQL Editor**, run these 4 migration files **in exact order**:

1. `supabase/migrations/0001_initial_schema.sql` — All 22 tables, constraints, indexes, integer paise currency, Asia/Kolkata timezone.
2. `supabase/migrations/0002_rls_and_security.sql` — Row Level Security across all 22 tables, role helpers, audit helper, public views (hiding `cost_price_paise`).
3. `supabase/migrations/0003_security_hardening_and_rpcs.sql` — Kitchen non-financial isolation (`kitchen_orders_view` + `get_kitchen_orders`), atomic RPCs (`submit_guest_order`, `create_pos_order`, `transition_order_status`, `record_payment`, `record_refund`, `record_inventory_transaction`, `validate_table_token`, `validate_coupon_code`, `get_order_status_by_token`, `submit_customer_feedback`), and Supabase Realtime publications.
4. `supabase/migrations/0004_storage_and_realtime.sql` — `menu-images` (public read, owner/manager write) and `expense-receipts` (private, owner/manager only) storage buckets & policies.
5. `supabase/migrations/0005_table_grants.sql` — Explicit `GRANT`/`REVOKE` table permissions for `anon` (menu views + categories/addons/active offers only) and `authenticated` (gated by RLS), preventing `42501 permission denied` on newer Supabase projects.
6. `supabase/migrations/0006_fix_rpc_auth_null_check.sql` — Fixes PostgreSQL `NULL NOT IN (...)` role check in `create_pos_order` and `record_payment`, and revokes anonymous `EXECUTE` on staff-only RPCs (`write_audit_log`, `touch_last_login`, etc.).

## 4. Verify Row Level Security (RLS)

In **Supabase Dashboard → Database → Tables**, confirm **RLS Enabled** appears on all 22 tables. Also verify:
- Anonymous users can read `categories`, `public_menu_items`, `public_menu_variants`, `menu_addons`, `public_store_settings`, and active `offers`.
- Anonymous users **cannot** read `orders`, `payments`, `expenses`, `profiles`, `inventory_items`, `audit_logs`, or `cost_price_paise`.

## 5. Import the Existing Menu (Idempotent — Zero Duplicates)

**Option A — SQL Editor (Recommended, no service-role key needed):**
1. Open `supabase/seed_menu.sql` (generated from `src/data/menuData.js` — 15 categories, 143 items, 268 variants, 99 add-ons).
2. Paste and run it in **Supabase Dashboard → SQL Editor**.
3. Running it again updates existing records safely without creating duplicates.

**Option B — Local CLI Script:**
```powershell
node scripts/generate-menu-seed-sql.mjs   # Regenerate SQL if menuData.js changes
node scripts/seed-menu.mjs                # Requires SUPABASE_SERVICE_ROLE_KEY in .env
```

## 6. Create the First Owner Account (No Public Signup!)

1. Go to **Supabase Dashboard → Authentication → Providers → Email**:
   - Ensure **Email** is enabled.
   - Disable **Allow new users to sign up** (recommended so zero public signup exists).
2. Go to **Authentication → Users → Add User → Create new user**:
   - Enter your owner email & strong password.
   - Check **Auto Confirm User**.
   - Copy the created user's **UUID**.
3. In **SQL Editor**, insert the owner profile:
   ```sql
   INSERT INTO public.profiles (id, full_name, email, role_key, is_active)
   VALUES ('PASTE-USER-UUID-HERE', 'Owner Name', 'owner@chillintenali.com', 'owner', TRUE);
   ```
4. Repeat for `manager`, `cashier`, or `kitchen` staff using their respective `role_key`.

## 7. Verify Image Storage

In **Supabase Dashboard → Storage**, confirm two buckets exist:
- `menu-images` (Public)
- `expense-receipts` (Private)

Existing menu image paths (`/images/...`) continue loading from `public/images/` seamlessly; newly uploaded images via `/admin/menu` and `/admin/categories` are stored in `menu-images`.

## 8. Run Locally

```powershell
npm install
npm run dev
```

- Public Customer Website: `http://localhost:5173/`
- Private Admin Login: `http://localhost:5173/admin/login`

## 9. Testing Customer & Admin Routes

1. Open `/` — verify all 143 menu items, images, prices, categories, cart, and zero admin links.
2. Log in at `/admin/login` with your Owner account.
3. Pause an item in `/admin/menu` → confirm `/` immediately displays **Sold Out** and disables **Add**.
4. Place a guest order on `/` → confirm it appears live on `/admin/orders` and `/admin/kitchen` and tracks via `/order/<token>`.
5. Test POS billing on `/admin/pos` with cash/UPI/card/split payment.
6. Confirm kitchen role cannot access `/admin/collections`, `/admin/expenses`, `/admin/analytics`, or `/admin/staff`.

## 10. Configure Vercel Environment Variables

In **Vercel Project → Settings → Environment Variables**, add:
- `VITE_SUPABASE_URL` = your Supabase Project URL
- `VITE_SUPABASE_ANON_KEY` = your Supabase anon public key

**Do NOT add `SUPABASE_SERVICE_ROLE_KEY` to Vercel frontend env vars.**

## 11. Deploy to Vercel

1. Ensure `vercel.json` contains the SPA rewrite (already configured):
   ```json
   {
     "rewrites": [
       { "source": "/(.*)", "destination": "/index.html" }
     ]
   }
   ```
   This guarantees direct navigation and browser refresh on `/admin`, `/admin/orders`, `/order/:token`, etc., never return a Vercel 404.
2. Merge `feat/rms-system` into `main` when ready and push to GitHub (or deploy via `vercel --prod`).
3. In **Supabase → Authentication → URL Configuration**, add `https://chill-in-tenali1.vercel.app/**` to **Redirect URLs** for password reset emails.
