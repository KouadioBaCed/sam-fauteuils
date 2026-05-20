import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Spinner } from '@/components/ui';
import { ROUTES } from '@/constants/routes';
import { selectIsAdmin, useAuthStore } from '@/services/auth';

/**
 * Route guard for /admin/*. Waits for the auth store to be initialized so
 * we never bounce a freshly-reloading admin back to /login on first paint.
 */
export function RequireAdmin({ children }: { children: ReactNode }) {
  const initialized = useAuthStore((s) => s.initialized);
  const isAdmin = useAuthStore(selectIsAdmin);
  const location = useLocation();

  if (!initialized) {
    return (
      <div className="grid min-h-screen place-items-center">
        <Spinner size={28} />
      </div>
    );
  }

  if (!isAdmin) {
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
