# Supabase backend

This folder holds the schema, RLS and storage policies, and the seed for the
SAM Fauteuils backend. The frontend in `../src` talks to Supabase exclusively
through `src/lib/supabase.ts` and the feature services in `src/services/*`.

## Architecture in one diagram

```
src/lib/supabase.ts      ← typed createClient<Database>
        │
        ▼
src/services/
  ├ auth/                ← signIn / signOut / getCurrentProfile + Zustand store
  ├ products/            ← CRUD on `products` (joined with categories)
  ├ categories/          ← CRUD on `categories`
  ├ users/               ← admin-only listUsers / setRole / deleteUserProfile
  └ storage/             ← upload (client compression → WebP), delete, public URL
        │
        ▼
src/features/            ← UI features bind to the services above
```

## Migrations

Run in order — they are idempotent.

| File | Purpose |
| --- | --- |
| `20260519000001_init.sql` | Extensions (pgcrypto, unaccent, pg_trgm), `app_role` enum, helper functions (`set_updated_at`, `slugify`, `is_admin`) |
| `20260519000002_schema.sql` | `categories`, `products`, `users_profiles` tables, FKs, triggers (slug, updated_at, profile-on-signup), indexes |
| `20260519000003_rls.sql` | Row Level Security policies + role-escalation guard |
| `20260519000004_storage.sql` | `products` storage bucket and policies |
| `20260519000005_seed.sql` | Categories + sample products |

### Applying the migrations

**Cloud (recommended for shared envs):**
1. In the Supabase dashboard go to **SQL Editor**.
2. Paste each migration file in order and run it.

**Local CLI:**
```bash
supabase login
supabase link --project-ref <your-ref>
supabase db push                  # applies anything in supabase/migrations/
```

## Creating the first admin

`users_profiles.role` defaults to `customer` for new signups. To promote the
first admin:

```sql
-- 1. Create the user in Authentication → Users (or with the SDK signUp).
-- 2. Promote that profile:
UPDATE public.users_profiles
   SET role = 'admin'
 WHERE email = 'your-admin@example.com';
```

Subsequent admin invitations can be done by an already-promoted admin: they
log in, the RLS lets them flip the role on another user's profile row, and the
`trg_users_profiles_guard_role` trigger blocks non-admins from doing the same.

## Environment variables

Copy `.env.example` to `.env` in the project root:

```ini
VITE_SUPABASE_URL=https://<project>.supabase.co
VITE_SUPABASE_ANON_KEY=<anon-key>
```

Production deployments (Netlify, Vercel, Cloudflare Pages…) should set the
same two variables in their dashboard. Never commit `.env`.

## Threat model summary

- The anon key ships to the browser. The schema is therefore split between
  data the public is allowed to read (categories, products) and data that
  RLS keeps private (`users_profiles`).
- All writes are gated on `public.is_admin()`, which checks the caller's
  `users_profiles.role`. Without an admin row the call fails — there is no
  "happy path" for an attacker who only has the anon key.
- The `users_profiles_guard_role` trigger prevents a regular user from
  escalating themselves to admin even if they bypass the policy somehow.
- Storage policies mirror table policies: anyone can read object URLs in the
  `products` bucket, only admins can write/delete.

## Migrating to Firebase or NestJS later

The data layer is isolated behind the feature modules in `src/services/`.
To swap backends you re-implement those services (same exported function
signatures) and update `src/lib/supabase.ts` to provide the new client.
Components never reference Supabase directly.
