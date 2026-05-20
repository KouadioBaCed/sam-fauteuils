import type { AppRole, Database } from './database';

export type { AppRole };
export type UserRole = AppRole;

export type AppUser = Database['public']['Tables']['users_profiles']['Row'];
