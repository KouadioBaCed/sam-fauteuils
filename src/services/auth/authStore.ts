import type { Session } from '@supabase/supabase-js';
import { create } from 'zustand';
import { supabase } from '@/lib/supabase';
import type { AppUser } from '@/types';
import { getCurrentProfile } from './authApi';

interface AuthState {
  initialized: boolean;
  session: Session | null;
  profile: AppUser | null;
  loading: boolean;
  /** Bootstraps the store from the current Supabase session and subscribes
   *  to onAuthStateChange. Idempotent — safe to call from React StrictMode. */
  initialize: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  clear: () => void;
}

let authSubscription: { unsubscribe: () => void } | null = null;

export const useAuthStore = create<AuthState>((set, get) => ({
  initialized: false,
  session: null,
  profile: null,
  loading: true,

  initialize: async () => {
    if (get().initialized) return;
    set({ loading: true });

    const { data } = await supabase.auth.getSession();
    const session = data.session;
    const profile = session ? await getCurrentProfile() : null;
    set({ session, profile, initialized: true, loading: false });

    // Subscribe once. StrictMode would otherwise add two listeners.
    authSubscription?.unsubscribe();
    const { data: sub } = supabase.auth.onAuthStateChange(async (_event, nextSession) => {
      const nextProfile = nextSession ? await getCurrentProfile() : null;
      set({ session: nextSession, profile: nextProfile });
    });
    authSubscription = sub.subscription;
  },

  refreshProfile: async () => {
    const profile = await getCurrentProfile();
    set({ profile });
  },

  clear: () => set({ session: null, profile: null }),
}));

export const selectIsAdmin = (s: AuthState): boolean => s.profile?.role === 'admin';
/** Any backoffice account (admin or user). Public buyers checkout via
 *  WhatsApp and never have an account, so this is effectively "staff". */
export const selectIsStaff = (s: AuthState): boolean =>
  s.profile?.role === 'admin' || s.profile?.role === 'user';
export const selectIsAuthed = (s: AuthState): boolean => !!s.session;
