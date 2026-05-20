import { supabase } from '@/lib/supabase';
import type { AppUser } from '@/types';
import { ServiceError } from '../errors';

export interface SignInPayload {
  email: string;
  password: string;
}

export interface SignUpPayload extends SignInPayload {
  fullName?: string;
}

export async function signInWithPassword({ email, password }: SignInPayload) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  if (error) {
    throw new ServiceError(
      mapAuthError(error.message),
      'auth-signin',
      error,
    );
  }
  return data.session;
}

export async function signUpWithPassword({ email, password, fullName }: SignUpPayload) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName ?? '' },
    },
  });
  if (error) {
    throw new ServiceError(mapAuthError(error.message), 'auth-signup', error);
  }
  return data.session;
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) {
    throw new ServiceError(error.message, 'auth-signout', error);
  }
}

/**
 * Fetches the profile row for the currently signed-in user. RLS limits
 * a non-admin to their own row, which is exactly what we want here.
 */
export async function getCurrentProfile(): Promise<AppUser | null> {
  const { data: sessionData } = await supabase.auth.getSession();
  const userId = sessionData.session?.user.id;
  if (!userId) return null;

  const { data, error } = await supabase
    .from('users_profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();

  if (error) {
    // Profile row missing on first signin is OK — trigger should create it
    // but log so we notice if it ever doesn't.
    console.warn('[auth] profile fetch failed', error);
    return null;
  }
  return data ?? null;
}

function mapAuthError(message: string): string {
  const m = message.toLowerCase();
  if (m.includes('invalid login')) return 'Email ou mot de passe incorrect.';
  if (m.includes('email not confirmed')) return 'Email non confirmé.';
  if (m.includes('rate')) return 'Trop de tentatives. Réessayez dans un instant.';
  return message;
}
