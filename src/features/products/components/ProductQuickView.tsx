import { Check, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { Badge, Button, Modal } from '@/components/ui';
import { useCartStore } from '@/features/cart/store/cartStore';
import { formatPrice } from '@/utils/format';
import type { Product } from '@/types';

interface ProductQuickViewProps {
  product: Product | null;
  onClose: () => void;
}

export function ProductQuickView({ product, onClose }: ProductQuickViewProps) {
  const add = useCartStore((s) => s.add);
  const openCart = useCartStore((s) => s.open);

  if (!product) {
    return <Modal open={false} onClose={onClose}>{null}</Modal>;
  }

  const handleAdd = () => {
    const result = add(product);
    if (result === 'out-of-stock') {
      toast.error('Stock insuffisant.');
      return;
    }
    toast.success(`${product.title} ajouté`, {
      action: { label: 'Panier', onClick: openCart },
    });
    onClose();
  };

  const outOfStock = !product.is_available || product.stock === 0;

  return (
    <Modal open={!!product} onClose={onClose} size="xl">
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="overflow-hidden rounded-xl bg-slate-100">
          <img
            src={product.image_url}
            alt={product.title}
            className="aspect-square w-full object-cover"
          />
        </div>
        <div className="flex flex-col">
          {product.category && (
            <Badge tone="brand" className="w-fit">
              {product.category.name}
            </Badge>
          )}
          <h2 className="mt-3 text-2xl font-semibold tracking-tight text-ink">
            {product.title}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-ink-muted">
            {product.description}
          </p>

          <ul className="mt-5 grid gap-2 text-sm text-ink-muted">
            <li className="flex items-center gap-2">
              <Check size={16} className="text-accent-600" />
              Livraison disponible
            </li>
            <li className="flex items-center gap-2">
              <Check size={16} className="text-accent-600" />
              Commande directe via WhatsApp
            </li>
            <li className="flex items-center gap-2">
              <Check size={16} className="text-accent-600" />
              Stock : {outOfStock ? 'indisponible' : `${product.stock} disponible${product.stock > 1 ? 's' : ''}`}
            </li>
          </ul>

          <div className="mt-auto flex items-end justify-between gap-4 pt-6">
            <div>
              <p className="text-[11px] uppercase tracking-wider text-ink-subtle">Prix</p>
              <p className="text-2xl font-bold text-brand-700">{formatPrice(product.price)}</p>
            </div>
            <Button
              onClick={handleAdd}
              disabled={outOfStock}
              leftIcon={<Plus size={16} />}
              size="lg"
            >
              {outOfStock ? 'Indisponible' : 'Ajouter au panier'}
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
