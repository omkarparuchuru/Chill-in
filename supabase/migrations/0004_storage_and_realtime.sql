-- ============================================================================
-- Chill-In Tenali — Storage Buckets & Policies (Phase 1)
-- Buckets:
--   - menu-images (public read, owner/manager write)
--   - expense-receipts (private, owner/manager read & write)
-- ============================================================================

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('menu-images', 'menu-images', TRUE, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']),
  ('expense-receipts', 'expense-receipts', FALSE, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf'])
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Public read for menu images
DROP POLICY IF EXISTS "menu_images_public_read" ON storage.objects;
CREATE POLICY "menu_images_public_read" ON storage.objects
  FOR SELECT TO public
  USING (bucket_id = 'menu-images');

DROP POLICY IF EXISTS "menu_images_staff_write" ON storage.objects;
CREATE POLICY "menu_images_staff_write" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'menu-images' AND public.has_staff_role(ARRAY['owner', 'manager']));

DROP POLICY IF EXISTS "menu_images_staff_update" ON storage.objects;
CREATE POLICY "menu_images_staff_update" ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id = 'menu-images' AND public.has_staff_role(ARRAY['owner', 'manager']))
  WITH CHECK (bucket_id = 'menu-images' AND public.has_staff_role(ARRAY['owner', 'manager']));

DROP POLICY IF EXISTS "menu_images_staff_delete" ON storage.objects;
CREATE POLICY "menu_images_staff_delete" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'menu-images' AND public.has_staff_role(ARRAY['owner', 'manager']));

-- Private expense receipts: strictly owner & manager
DROP POLICY IF EXISTS "expense_receipts_finance_read" ON storage.objects;
CREATE POLICY "expense_receipts_finance_read" ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id = 'expense-receipts' AND public.has_staff_role(ARRAY['owner', 'manager']));

DROP POLICY IF EXISTS "expense_receipts_finance_write" ON storage.objects;
CREATE POLICY "expense_receipts_finance_write" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'expense-receipts' AND public.has_staff_role(ARRAY['owner', 'manager']));

DROP POLICY IF EXISTS "expense_receipts_finance_delete" ON storage.objects;
CREATE POLICY "expense_receipts_finance_delete" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'expense-receipts' AND public.has_staff_role(ARRAY['owner', 'manager']));
