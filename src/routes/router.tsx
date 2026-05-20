import { lazy, Suspense } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import { Spinner } from '@/components/ui';
import { ROUTES } from '@/constants/routes';
import { RequireAdmin, RequireAuth } from '@/features/auth';
import { ClientLayout } from '@/layouts/ClientLayout';
import { AdminLayout } from '@/layouts/AdminLayout';

const HomePage = lazy(() => import('@/pages/HomePage').then((m) => ({ default: m.HomePage })));
const ProductsPage = lazy(() =>
  import('@/pages/ProductsPage').then((m) => ({ default: m.ProductsPage })),
);
const AboutPage = lazy(() => import('@/pages/AboutPage').then((m) => ({ default: m.AboutPage })));
const NotFoundPage = lazy(() =>
  import('@/pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })),
);
const AdminLoginPage = lazy(() =>
  import('@/pages/admin/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage })),
);
const AdminDashboardPage = lazy(() =>
  import('@/pages/admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage })),
);
const AdminProductsPage = lazy(() =>
  import('@/pages/admin/AdminProductsPage').then((m) => ({ default: m.AdminProductsPage })),
);
const AdminUsersPage = lazy(() =>
  import('@/pages/admin/AdminUsersPage').then((m) => ({ default: m.AdminUsersPage })),
);
const AdminProfilePage = lazy(() =>
  import('@/pages/admin/AdminProfilePage').then((m) => ({ default: m.AdminProfilePage })),
);

function PageFallback() {
  return (
    <div className="grid min-h-[40vh] place-items-center">
      <Spinner size={28} />
    </div>
  );
}

const withSuspense = (node: React.ReactNode) => (
  <Suspense fallback={<PageFallback />}>{node}</Suspense>
);

export const router = createBrowserRouter([
  {
    path: '/',
    element: <ClientLayout />,
    children: [
      { index: true, element: withSuspense(<HomePage />) },
      { path: ROUTES.products.slice(1), element: withSuspense(<ProductsPage />) },
      { path: ROUTES.about.slice(1), element: withSuspense(<AboutPage />) },
      { path: '*', element: withSuspense(<NotFoundPage />) },
    ],
  },
  {
    path: ROUTES.admin.login,
    element: withSuspense(<AdminLoginPage />),
  },
  {
    // Backoffice layout: any staff account (admin or user).
    path: ROUTES.admin.root,
    element: (
      <RequireAuth>
        <AdminLayout />
      </RequireAuth>
    ),
    children: [
      { index: true, element: withSuspense(<AdminDashboardPage />) },
      { path: 'produits', element: withSuspense(<AdminProductsPage />) },
      { path: 'profil', element: withSuspense(<AdminProfilePage />) },
      // Users tab: admin only. RequireAdmin nests inside the staff guard.
      {
        path: 'utilisateurs',
        element: (
          <RequireAdmin>
            {withSuspense(<AdminUsersPage />)}
          </RequireAdmin>
        ),
      },
    ],
  },
]);
