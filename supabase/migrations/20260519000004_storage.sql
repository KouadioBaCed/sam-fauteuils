/*
  # Storage — products bucket

  Bucket `products` holds product images uploaded from the admin panel.

  Policies:
    - SELECT (read): public — anyone can read object URLs.
    - INSERT/UPDATE/DELETE: admins only (public.is_admin()).

  Bucket is marked `public = true` so getPublicUrl() works without signing;
  this is the standard pattern for catalogue images.
*/

-- Create the bucket idempotently.
INSERT INTO storage.buckets (id, name, public)
VALUES ('products', 'products', true)
ON CONFLICT (id) DO UPDATE
SET public = EXCLUDED.public;

-- Clean up any stale policies from prior runs.
DROP POLICY IF EXISTS "products_storage_public_read"   ON storage.objects;
DROP POLICY IF EXISTS "products_storage_admin_insert"  ON storage.objects;
DROP POLICY IF EXISTS "products_storage_admin_update"  ON storage.objects;
DROP POLICY IF EXISTS "products_storage_admin_delete"  ON storage.objects;

-- Public read for objects in the products bucket only.
CREATE POLICY "products_storage_public_read"
  ON storage.objects
  FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'products');

-- Admin-only writes, scoped to the products bucket.
CREATE POLICY "products_storage_admin_insert"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'products'
    AND public.is_admin()
  );

CREATE POLICY "products_storage_admin_update"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'products'
    AND public.is_admin()
  )
  WITH CHECK (
    bucket_id = 'products'
    AND public.is_admin()
  );

CREATE POLICY "products_storage_admin_delete"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'products'
    AND public.is_admin()
  );
