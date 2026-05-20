import { createClient } from '@supabase/supabase-js';
import { ServiceError } from '../errors';
import { setUserRole } from './usersApi';
import type { AppRole } from '@/types';

/**
 * Creates a new backoffice account (admin or user).
 *
 * Implementation note: we don't have a server-side endpoint with the
 * service_role key, so we can't use auth.admin.createUser. Instead we
 * spin up an *ephemeral* Supabase client that:
 *   - has its own storage key, so it never overwrites the admin's session
 *   - does not persist or auto-refresh tokens (we throw it away after)
 * and call signUp on it. If the project requires email confirmation,
 * signUp returns no session — fine, we still get back the new user id
 * and can promote the role from the admin client (which has the live
 * session and the right RLS context).
 */
export interface CreateBackofficeUserInput {
  email: string;
  password: string;
  fullName?: string;
  role: AppRole;
}

export interface CreateBackofficeUserResult {
  id: string;
  email: string;
  /** True when Supabase did not return a session, meaning the user must
   *  confirm their email before signing in. */
  requiresEmailConfirmation: boolean;
}

export async function createBackofficeUser(
  input: CreateBackofficeUserInput,
): Promise<CreateBackofficeUserResult> {
  const url = import.meta.env.VITE_SUPABASE_URL as string;
  const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

  const ephemeral = createClient(url, anonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      storageKey: 'sam-ephemeral-signup',
    },
  });

  const { data, error } = await ephemeral.auth.signUp({
    email: input.email,
    password: input.password,
    options: {
      data: { full_name: input.fullName ?? '' },
    },
  });

  if (error) {
    throw new ServiceError(
      mapSignupError(error.message),
      'auth-signup',
      error,
    );
  }
  const userId = data.user?.id;
  if (!userId) {
    throw new ServiceError("La création de l'utilisateur a échoué.", 'no-user');
  }

  // The handle_new_user trigger inserts a profile with the default role
  // ('user'). If the admin asked for a different role, promote now via the
  // admin's main client (which has RLS-permitting credentials).
  if (input.role !== 'user') {
    try {
      await setUserRole(userId, input.role);
    } catch (e) {
      // Profile sometimes lags by a few ms on first signup. Retry once.
      await new Promise((r) => setTimeout(r, 400));
      await setUserRole(userId, input.role);
      // If it still throws, let it bubble — admin will see a toast and
      // can adjust the role manually.
      void e;
    }
  }

  return {
    id: userId,
    email: input.email,
    requiresEmailConfirmation: !data.session,
  };
}

function mapSignupError(message: string): string {
  const m = message.toLowerCase();
  if (m.includes('already')) return 'Cet email est déjà utilisé.';
  if (m.includes('password')) return 'Mot de passe trop court (min. 6 caractères).';
  if (m.includes('invalid')) return 'Email invalide.';
  return message;
}
