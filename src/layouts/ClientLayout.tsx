import { Outlet, ScrollRestoration } from 'react-router-dom';
import { Footer, Header } from '@/components/shared';
import { CartDrawer } from '@/features/cart';
import { CheckoutModal } from '@/features/checkout';

export function ClientLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-surface-muted">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <CartDrawer />
      <CheckoutModal />
      <ScrollRestoration />
    </div>
  );
}
