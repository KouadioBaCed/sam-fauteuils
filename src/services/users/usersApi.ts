import { supabase } from '@/lib/supabase';
import type { AppRole, AppUser } from '@/types';
import { ServiceError } from '../errors';

/**
 * Admin-only operations on users_profiles. RLS enforces admin role
 * server-side; these helpers exist so the admin UI has a typed surface.
 */

export async function listUsers(): Promise<AppUser[]> {
  const { data, error } = await supabase
    .from('users_profiles')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw new ServiceError(error.message, error.code ?? 'pg', error);
  return (data ?? []) as AppUser[];
}

/**
 * Sets the role of a user.
 *
 * Returns void by design: when an admin promotes a user TO admin, the new
 * row immediately falls outside the admin's SELECT policy (admins don't
 * see other admins), and a chained .select().single() would fail with
 * "Cannot coerce the result to a single JSON object". Callers that need
 * to reflect the change in the UI should update local state themselves.
 */
export async function setUserRole(id: string, role: AppRole): Promise<void> {
  const { error } = await supabase
    .from('users_profiles')
    .update({ role })
    .eq('id', id);
  if (error) throw new ServiceError(error.message, error.code ?? 'pg', error);
}

/**
 * Soft delete via profile removal. The auth.users row remains; if you want
 * a hard delete invoke supabase.auth.admin.deleteUser from a server context.
 */
export async function deleteUserProfile(id: string): Promise<void> {
  const { error } = await supabase.from('users_profiles').delete().eq('id', id);
  if (error) throw new ServiceError(error.message, error.code ?? 'pg', error);
}
