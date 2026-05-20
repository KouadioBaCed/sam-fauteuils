/*
  # Init — extensions, enums, schema-agnostic helper functions

  Reusable building blocks consumed by the other migrations:
    - pgcrypto for gen_random_uuid()
    - unaccent for slug generation that strips diacritics
    - app_role enum (admin | customer)
    - public.set_updated_at()    : trigger fn maintaining updated_at
    - public.slugify(text)       : deterministic slug derived from any text

  public.is_admin() depends on public.users_profiles and therefore lives in
  the next migration, right after that table is created.

  Note: drop existing legacy `chairs` and `orders` tables — they are
  superseded by `products` (next migration). Frontend has been refactored
  to the new schema.
*/

CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS unaccent;

-- Drop legacy artifacts from the previous schema, if present.
DROP TABLE IF EXISTS public.chairs CASCADE;
DROP TABLE IF EXISTS public.orders CASCADE;

-- ---------------------------------------------------------------------------
-- Enum for role-based access. Use a Postgres enum so it's strongly typed and
-- can be referenced cleanly from RLS policies.
-- ---------------------------------------------------------------------------
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'app_role') THEN
    -- Two roles only: admin (full access) and user (staff who manage products).
    -- Public buyers checkout via WhatsApp and never get an account.
    CREATE TYPE public.app_role AS ENUM ('admin', 'user');
  END IF;
END$$;

-- ---------------------------------------------------------------------------
-- Trigger function — keeps `updated_at` in sync on every UPDATE.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- ---------------------------------------------------------------------------
-- Slug builder. Lowercases, strips diacritics, replaces non-alnum with `-`,
-- collapses repeats, and trims edges. Stable for derived columns/inserts.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.slugify(input text)
RETURNS text
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT trim(
    both '-' from
    regexp_replace(
      regexp_replace(
        lower(unaccent(coalesce(input, ''))),
        '[^a-z0-9]+', '-', 'g'
      ),
      '-{2,}', '-', 'g'
    )
  );
$$;

-- public.is_admin() is defined in migration 002 once users_profiles exists.
