/*
  # Two-role backoffice model

  Decision: there are only two kinds of accounts in users_profiles —
    - admin : full access (products + users)
    - user  : staff who can manage products but not users

  Public buyers do NOT have accounts; they checkout via WhatsApp.

  Changes:
    1. Rename the existing enum value 'customer' to 'user' (preserves data).
    2. Move the column default to 'user'.
    3. Re-issue product policies so any authenticated staff (admin or user)
       can write — not only admins. Public read stays the same.
       users_profiles stays admin-only.
*/

-- 1. Enum rename (Postgres 10+). Existing rows automatically follow.
ALTER TYPE public.app_role RENAME VALUE 'customer' TO 'user';

-- 2. Default on users_profiles. The trigger handle_new_user does not specify
--    a role, so newly-created profiles will pick this up.
ALTER TABLE public.users_profiles
  ALTER COLUMN role SET DEFAULT 'user';

-- 3. Products: open writes to any authenticated staff.
--    We use a profile lookup so anonymous signups (if ever enabled) cannot
--    suddenly become product editors — they would need a profile row.
DROP POLICY IF EXISTS "products_admin_insert"  ON public.products;
DROP POLICY IF EXISTS "products_admin_update"  ON public.products;
DROP POLICY IF EXISTS "products_admin_delete"  ON public.products;
DROP POLICY IF EXISTS "products_staff_insert"  ON public.products;
DROP POLICY IF EXISTS "products_staff_update"  ON public.products;
DROP POLICY IF EXISTS "products_staff_delete"  ON public.products;

CREATE POLICY "products_staff_insert"
  ON public.products
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.users_profiles
      WHERE id = auth.uid()
        AND role IN ('admin', 'user')
    )
  );

CREATE POLICY "products_staff_update"
  ON public.products
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.users_profiles
      WHERE id = auth.uid()
        AND role IN ('admin', 'user')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.users_profiles
      WHERE id = auth.uid()
        AND role IN ('admin', 'user')
    )
  );

CREATE POLICY "products_staff_delete"
  ON public.products
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.users_profiles
      WHERE id = auth.uid()
        AND role IN ('admin', 'user')
    )
  );

-- 4. Storage: do the same for the products bucket so staff can upload images.
DROP POLICY IF EXISTS "products_storage_admin_insert"  ON storage.objects;
DROP POLICY IF EXISTS "products_storage_admin_update"  ON storage.objects;
DROP POLICY IF EXISTS "products_storage_admin_delete"  ON storage.objects;
DROP POLICY IF EXISTS "products_storage_staff_insert"  ON storage.objects;
DROP POLICY IF EXISTS "products_storage_staff_update"  ON storage.objects;
DROP POLICY IF EXISTS "products_storage_staff_delete"  ON storage.objects;

CREATE POLICY "products_storage_staff_insert"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'products'
    AND EXISTS (
      SELECT 1 FROM public.users_profiles
      WHERE id = auth.uid()
        AND role IN ('admin', 'user')
    )
  );

CREATE POLICY "products_storage_staff_update"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'products'
    AND EXISTS (
      SELECT 1 FROM public.users_profiles
      WHERE id = auth.uid()
        AND role IN ('admin', 'user')
    )
  )
  WITH CHECK (
    bucket_id = 'products'
    AND EXISTS (
      SELECT 1 FROM public.users_profiles
      WHERE id = auth.uid()
        AND role IN ('admin', 'user')
    )
  );

CREATE POLICY "products_storage_staff_delete"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'products'
    AND EXISTS (
      SELECT 1 FROM public.users_profiles
      WHERE id = auth.uid()
        AND role IN ('admin', 'user')
    )
  );
