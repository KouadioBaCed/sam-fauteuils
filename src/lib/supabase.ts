import { createClient, type SupabaseClient } from '@supabase/supabase-js';

/**
 * Central Supabase client.
 *
 * - URL + anon key are required env vars at build time.
 * - Typed with the Database schema so .from('products') etc. is inferred.
 * - Auth options: persist sessions in localStorage and refresh tokens
 *   automatically so the admin stays logged-in across reloads.
 */

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

if (!isSupabaseConfigured && import.meta.env.DEV) {
  // Loud, but only in dev — production builds without env vars should fail
  // fast at runtime when a query is attempted.
  console.warn(
    '[supabase] VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY missing — ' +
      'requests will throw. Copy .env.example to .env and fill them in.',
  );
}

/**
 * Note on typing: the strict `createClient<Database>()` generic in
 * supabase-js v2.57+ requires a generated type file (`supabase gen types
 * typescript`) with internal markers; hand-rolled Database types break.
 * Until the generator is wired into CI we keep the client loosely typed
 * and let each service in `src/services/*` cast results to its domain type.
 */
export const supabase: SupabaseClient = createClient(
  supabaseUrl ?? 'http://localhost:54321',
  supabaseAnonKey ?? 'public-anon-key-placeholder',
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
      storageKey: 'sam-fauteuils-auth',
    },
    global: {
      headers: {
        'X-Client-Info': 'sam-fauteuils-web',
      },
    },
  },
);
