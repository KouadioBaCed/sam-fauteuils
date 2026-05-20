/*
  # Schema — categories, products, users_profiles

  Three tables that form the e-commerce backbone:

  1. categories         (id, name, slug UNIQUE, created_at)
  2. products           (id, title, slug UNIQUE, description, price, image_url,
                         category_id FK, stock, is_available, created_at, updated_at)
  3. users_profiles     (id PK = auth.users.id, email, role app_role, created_at)

  - All FKs use ON DELETE policies appropriate to the relationship
    (RESTRICT for categories to prevent accidental data loss; CASCADE for
    profile when an auth user is deleted).
  - Triggers maintain `updated_at` and auto-create a profile row on signup.
  - Indexes target the actual query patterns the frontend issues:
    filter by category, filter by availability, sort by recency, search.
*/

-- ---------------------------------------------------------------------------
-- categories
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.categories (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name        text NOT NULL,
  slug        text NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT categories_name_not_blank CHECK (length(btrim(name)) > 0),
  CONSTRAINT categories_slug_not_blank CHECK (length(btrim(slug)) > 0),
  CONSTRAINT categories_slug_unique     UNIQUE (slug),
  CONSTRAINT categories_name_unique     UNIQUE (name)
);

CREATE INDEX IF NOT EXISTS idx_categories_slug ON public.categories (slug);

-- Auto-fill slug from name if caller didn't provide one.
CREATE OR REPLACE FUNCTION public.categories_fill_slug()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.slug IS NULL OR length(btrim(NEW.slug)) = 0 THEN
    NEW.slug = public.slugify(NEW.name);
  ELSE
    NEW.slug = public.slugify(NEW.slug);
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_categories_fill_slug ON public.categories;
CREATE TRIGGER trg_categories_fill_slug
  BEFORE INSERT OR UPDATE OF name, slug ON public.categories
  FOR EACH ROW EXECUTE FUNCTION public.categories_fill_slug();

-- ---------------------------------------------------------------------------
-- products
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.products (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title         text NOT NULL,
  slug          text NOT NULL,
  description   text NOT NULL DEFAULT '',
  price         numeric(12, 2) NOT NULL,
  image_url     text NOT NULL,
  category_id   uuid NOT NULL REFERENCES public.categories(id) ON DELETE RESTRICT,
  stock         integer NOT NULL DEFAULT 0,
  is_available  boolean NOT NULL DEFAULT true,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT products_title_not_blank   CHECK (length(btrim(title)) > 0),
  CONSTRAINT products_slug_not_blank    CHECK (length(btrim(slug)) > 0),
  CONSTRAINT products_price_non_neg     CHECK (price >= 0),
  CONSTRAINT products_stock_non_neg     CHECK (stock >= 0),
  CONSTRAINT products_image_not_blank   CHECK (length(btrim(image_url)) > 0),
  CONSTRAINT products_slug_unique       UNIQUE (slug)
);

-- Indexes match the access patterns:
--  * list: WHERE is_available = true ORDER BY created_at DESC
--  * filter: WHERE category_id = $1
--  * detail: WHERE slug = $1
-- Note: search uses ILIKE on title/description; for catalogues under ~10k
-- rows the sequential scan is faster than maintaining GIN trgm indexes.
-- Add CREATE INDEX ... USING gin (title extensions.gin_trgm_ops) later if
-- search latency becomes a concern.
CREATE INDEX IF NOT EXISTS idx_products_created_at_desc   ON public.products (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_products_category_id       ON public.products (category_id);
CREATE INDEX IF NOT EXISTS idx_products_is_available      ON public.products (is_available);
CREATE INDEX IF NOT EXISTS idx_products_slug              ON public.products (slug);

-- Slug auto-fill (derive from title when omitted) + updated_at touch.
CREATE OR REPLACE FUNCTION public.products_fill_slug()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.slug IS NULL OR length(btrim(NEW.slug)) = 0 THEN
    NEW.slug = public.slugify(NEW.title);
  ELSE
    NEW.slug = public.slugify(NEW.slug);
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_products_fill_slug ON public.products;
CREATE TRIGGER trg_products_fill_slug
  BEFORE INSERT OR UPDATE OF title, slug ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.products_fill_slug();

DROP TRIGGER IF EXISTS trg_products_set_updated_at ON public.products;
CREATE TRIGGER trg_products_set_updated_at
  BEFORE UPDATE ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ---------------------------------------------------------------------------
-- users_profiles — mirrors auth.users 1:1, holds app-level role + metadata
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.users_profiles (
  id          uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email       text NOT NULL,
  full_name   text,
  role        public.app_role NOT NULL DEFAULT 'user',
  created_at  timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT  users_profiles_email_unique UNIQUE (email)
);

CREATE INDEX IF NOT EXISTS idx_users_profiles_role ON public.users_profiles (role);

-- ---------------------------------------------------------------------------
-- Role check — used by RLS. SECURITY DEFINER lets us read users_profiles
-- without recursive policy evaluation. Called as public.is_admin() from
-- USING / WITH CHECK clauses. Defined here (rather than in 001) because it
-- references users_profiles and LANGUAGE sql validates the body at create.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.users_profiles
    WHERE id = auth.uid()
      AND role = 'admin'
  );
$$;

REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated, anon;

-- Auto-create a profile when a new auth user signs up.
-- raw_user_meta_data.full_name is conventionally set by the client at signup.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
BEGIN
  INSERT INTO public.users_profiles (id, email, full_name)
  VALUES (
    NEW.id,
    NEW.email,
    NULLIF(NEW.raw_user_meta_data->>'full_name', '')
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_on_auth_user_created ON auth.users;
CREATE TRIGGER trg_on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
