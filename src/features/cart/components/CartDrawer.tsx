import { AnimatePresence } from 'framer-motion';
import { ShoppingBag } from 'lucide-react';
import { Button, Drawer, EmptyState } from '@/components/ui';
import { selectCartTotal, useCartStore } from '../store/cartStore';
import { formatPrice } from '@/utils/format';
import { CartLineItem } from './CartLineItem';

export function CartDrawer() {
  const isOpen = useCartStore((s) => s.isOpen);
  const close = useCartStore((s) => s.close);
  const items = useCartStore((s) => s.items);
  const total = useCartStore(selectCartTotal);
  const openCheckout = useCartStore((s) => s.openCheckout);

  const isEmpty = items.length === 0;

  return (
    <Drawer
      open={isOpen}
      onClose={close}
      title="Votre panier"
      width="max-w-md"
      footer={
        !isEmpty && (
          <div className="space-y-3">
            <div className="flex items-baseline justify-between text-sm">
              <span className="text-ink-muted">Sous-total</span>
              <span className="text-lg font-bold text-brand-700">{formatPrice(total)}</span>
            </div>
            <Button
              variant="primary"
              size="lg"
              fullWidth
              onClick={openCheckout}
            >
              Commander via WhatsApp
            </Button>
            <p className="text-center text-[11px] text-ink-subtle">
              Vous serez redirigé pour confirmer la commande.
            </p>
          </div>
        )
      }
    >
      <div className="p-5">
        {isEmpty ? (
          <EmptyState
            icon={<ShoppingBag size={24} />}
            title="Votre panier est vide"
            description="Ajoutez des fauteuils depuis la boutique pour les retrouver ici."
          />
        ) : (
          <ul className="space-y-3">
            <AnimatePresence initial={false}>
              {items.map((item) => (
                <CartLineItem key={item.product.id} item={item} />
              ))}
            </AnimatePresence>
          </ul>
        )}
      </div>
    </Drawer>
  );
}
