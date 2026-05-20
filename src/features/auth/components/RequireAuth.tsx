import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Spinner } from '@/components/ui';
import { ROUTES } from '@/constants/routes';
import { selectIsStaff, useAuthStore } from '@/services/auth';

/**
 * Guards the backoffice routes (/admin and /admin/produits) — lets in any
 * staff account (admin or user). Use RequireAdmin for admin-only sections.
 */
export function RequireAuth({ children }: { children: ReactNode }) {
  const initialized = useAuthStore((s) => s.initialized);
  const isStaff = useAuthStore(selectIsStaff);
  const location = useLocation();

  if (!initialized) {
    return (
      <div className="grid min-h-screen place-items-center">
        <Spinner size={28} />
      </div>
    );
  }

  if (!isStaff) {
    return (
      <Navigate
        to={ROUTES.admin.login}
        replace
        state={{ from: location.pathname }}
      />
    );
  }
  return <>{children}</>;
}
