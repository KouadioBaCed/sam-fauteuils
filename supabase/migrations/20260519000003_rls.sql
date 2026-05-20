/*
  # Row Level Security policies

  Threat model:
    - The anon key ships to the browser. Anything readable by `anon` is public.
    - The authenticated role applies to any signed-in user, NOT necessarily admins.
    - Admins are signed-in users whose `users_profiles.role = 'admin'`.
      The check goes through public.is_admin() (SECURITY DEFINER).

  Default posture: RLS enabled everywhere, deny-by-default; we then open
  read access where it must be public, and gate writes to admins.

  Tables:
    - categories     : public read, admin write
    - products       : public read, admin write
    - users_profiles : self-read for the row owner, full access for admin
*/

-- ---------------------------------------------------------------------------
-- Enable RLS on every public table. New tables created later should follow
-- the same pattern explicitly — there's no global default in Postgres.
-- ---------------------------------------------------------------------------
ALTER TABLE public.categories     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.users_profiles ENABLE ROW LEVEL SECURITY;

-- Force RLS for table owners too — prevents accidental bypass.
ALTER TABLE public.users_profiles FORCE ROW LEVEL SECURITY;

-- ---------------------------------------------------------------------------
-- categories
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "categories_public_read"   ON public.categories;
DROP POLICY IF EXISTS "categories_admin_insert"  ON public.categories;
DROP POLICY IF EXISTS "categories_admin_update"  ON public.categories;
DROP POLICY IF EXISTS "categories_admin_delete"  ON public.categories;

-- Anyone (anon + authenticated) can read categories.
CREATE POLICY "categories_public_read"
  ON public.categories
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- Only admins can write.
CREATE POLICY "categories_admin_insert"
  ON public.categories
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY "categories_admin_update"
  ON public.categories
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "categories_admin_delete"
  ON public.categories
  FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- ---------------------------------------------------------------------------
-- products
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "products_public_read"   ON public.products;
DROP POLICY IF EXISTS "products_admin_insert"  ON public.products;
DROP POLICY IF EXISTS "products_admin_update"  ON public.products;
DROP POLICY IF EXISTS "products_admin_delete"  ON public.products;

-- Public read. We intentionally do NOT filter by is_available here so the
-- admin UI sees disabled items too. Client-side queries should add WHERE
-- is_available = true for the public-facing catalogue.
CREATE POLICY "products_public_read"
  ON public.products
  FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "products_admin_insert"
  ON public.products
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY "products_admin_update"
  ON public.products
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "products_admin_delete"
  ON public.products
  FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- ---------------------------------------------------------------------------
-- users_profiles
--
-- Read: a user may read their own row, an admin may read everyone.
-- Update: a user may update non-sensitive fields on their own row; admins
--         may update any row. Role escalation is blocked by a trigger
--         (defined below) — never trust WITH CHECK alone for that.
-- Delete: admins only.
-- Insert: handled by the auth trigger (SECURITY DEFINER), so no client
--         insert policy is needed; we omit it to keep the surface minimal.
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "users_profiles_self_or_admin_read"  ON public.users_profiles;
DROP POLICY IF EXISTS "users_profiles_self_or_admin_update" ON public.users_profiles;
DROP POLICY IF EXISTS "users_profiles_admin_delete"        ON public.users_profiles;

CREATE POLICY "users_profiles_self_or_admin_read"
  ON public.users_profiles
  FOR SELECT
  TO authenticated
  USING (
    id = auth.uid()
    OR public.is_admin()
  );

CREATE POLICY "users_profiles_self_or_admin_update"
  ON public.users_profiles
  FOR UPDATE
  TO authenticated
  USING (id = auth.uid() OR public.is_admin())
  WITH CHECK (id = auth.uid() OR public.is_admin());

CREATE POLICY "users_profiles_admin_delete"
  ON public.users_profiles
  FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- Defense-in-depth: prevent non-admins from escalating their role even if
-- the UPDATE policy would otherwise let them touch their own row.
--
-- The check is skipped when auth.uid() IS NULL, i.e. when the statement
-- runs outside an authenticated session (SQL editor, service_role, server
-- functions, dashboard migrations). That's safe because:
--   * RLS already blocks unauthenticated clients from updating this table;
--   * service_role is meant to bypass RLS by design.
CREATE OR REPLACE FUNCTION public.users_profiles_guard_role()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.role IS DISTINCT FROM OLD.role
     AND auth.uid() IS NOT NULL
     AND NOT public.is_admin() THEN
    RAISE EXCEPTION 'role changes require admin privileges';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_users_profiles_guard_role ON public.users_profiles;
CREATE TRIGGER trg_users_profiles_guard_role
  BEFORE UPDATE OF role ON public.users_profiles
  FOR EACH ROW EXECUTE FUNCTION public.users_profiles_guard_role();
