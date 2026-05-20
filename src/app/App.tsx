import { useEffect } from 'react';
import { RouterProvider } from 'react-router-dom';
import { Toaster } from '@/components/shared';
import { router } from '@/routes/router';
import { useAuthStore } from '@/services/auth';

export function App() {
  const initialize = useAuthStore((s) => s.initialize);

  // Boot the auth subscription once. After this, the store mirrors the
  // Supabase session and every route guard reads from it.
  useEffect(() => {
    void initialize();
  }, [initialize]);

  return (
    <>
      <RouterProvider router={router} />
      <Toaster />
    </>
  );
}
