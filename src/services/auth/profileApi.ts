import { supabase } from '@/lib/supabase';
import type { AppUser } from '@/types';
import { ServiceError } from '../errors';

export interface UpdateProfileInput {
  full_name?: string | null;
}

/** Updates the currently signed-in user's profile row. RLS limits writes
 *  to the caller's own row (or to admins for non-admin targets). */
export async function updateOwnProfile(
  input: UpdateProfileInput,
): Promise<AppUser> {
  const { data: sessionData } = await supabase.auth.getSession();
  const userId = sessionData.session?.user.id;
  if (!userId) {
    throw new ServiceError('Session expirée — reconnectez-vous.', 'no-session');
  }

  const { data, error } = await supabase
    .from('users_profiles')
    .update({ full_name: input.full_name ?? null })
    .eq('id', userId)
    .select('*')
    .single();

  if (error) throw new ServiceError(error.message, error.code ?? 'pg', error);
  return data as AppUser;
}

/** Changes the password of the currently signed-in user. */
export async function changeOwnPassword(newPassword: string): Promise<void> {
  const { error } = await supabase.auth.updateUser({ password: newPassword });
  if (error) {
    // Keep the raw error in DevTools for debugging — the mapped string
    // is what we show in the UI toast.
    // eslint-disable-next-line no-console
    console.error('[auth] updateUser failed', error);
    throw new ServiceError(mapAuthError(error.message), 'auth-update', error);
  }
}

/**
 * Self-delete: removes the caller's profile row, then signs them out.
 *
 * The auth.users record itself remains until a service-role context cleans
 * it up — we can't delete it from a public client. But without a profile
 * the user fails every staff guard and is bounced to login, so backoffice
 * access is effectively revoked.
 */
export async function deleteOwnAccount(): Promise<void> {
  const { data: sessionData } = await supabase.auth.getSession();
  const userId = sessionData.session?.user.id;
  if (!userId) {
    throw new ServiceError('Session expirée — reconnectez-vous.', 'no-session');
  }

  const { error } = await supabase
    .from('users_profiles')
    .delete()
    .eq('id', userId);
  if (error) {
    throw new ServiceError(error.message, error.code ?? 'pg', error);
  }
  await supabase.auth.signOut();
}

function mapAuthError(message: string): string {
  const m = message.toLowerCase();
  if (m.includes('different from the old') || m.includes('same as the existing'))
    return "Le nouveau mot de passe doit être différent de l'actuel.";
  if (m.includes('at least') || m.includes('too short'))
    return 'Mot de passe trop court.';
  if (m.includes('weak') || m.includes('compromised') || m.includes('pwned'))
    return 'Mot de passe trop faible — essayez quelque chose de moins courant.';
  if (m.includes('rate')) return 'Trop de tentatives. Réessayez plus tard.';
  return message;
}
