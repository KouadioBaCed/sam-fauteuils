import { motion } from 'framer-motion';
import { Eye, Plus } from 'lucide-react';
import { memo, useState } from 'react';
import { toast } from 'sonner';
import { Badge, IconButton } from '@/components/ui';
import { useCartStore } from '@/features/cart/store/cartStore';
import { formatPrice } from '@/utils/format';
import { cn } from '@/utils/cn';
import type { Product } from '@/types';

interface ProductCardProps {
  product: Product;
  onQuickView?: (product: Product) => void;
}

function ProductCardImpl({ product, onQuickView }: ProductCardProps) {
  const add = useCartStore((s) => s.add);
  const openCart = useCartStore((s) => s.open);
  const [imageLoaded, setImageLoaded] = useState(false);

  const outOfStock = !product.is_available || product.stock === 0;
  const lowStock = product.stock > 0 && product.stock <= 3;

  const handleAdd = () => {
    const result = add(product);
    if (result === 'out-of-stock') {
      toast.error('Stock insuffisant pour ce produit.');
      return;
    }
    toast.success(`${product.title} ajouté au panier`, {
      action: {
        label: 'Voir',
        onClick: openCart,
      },
    });
  };

  return (
    <motion.article
      whileHover={{ y: -4 }}
      transition={{ type: 'tween', duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-card transition-shadow duration-300 hover:shadow-elevated"
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-slate-100">
        {!imageLoaded && <div className="absolute inset-0 skeleton" />}
        <img
          src={product.image_url}
          alt={product.title}
          loading="lazy"
          onLoad={() => setImageLoaded(true)}
          className={cn(
            'h-full w-full object-cover transition-all duration-700 ease-out',
            imageLoaded ? 'opacity-100' : 'opacity-0',
            'group-hover:scale-[1.06]',
          )}
        />

        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/30 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {product.category && (
            <Badge tone="brand" className="backdrop-blur">
              {product.category.name}
            </Badge>
          )}
          {lowStock && !outOfStock && (
            <Badge tone="warning" className="backdrop-blur">
              Plus que {product.stock}
            </Badge>
          )}
        </div>

        {outOfStock && (
          <div className="absolute inset-0 grid place-items-center bg-ink/55 backdrop-blur-sm">
            <span className="rounded-full bg-white/95 px-4 py-1.5 text-sm font-semibold text-ink">
              Rupture de stock
            </span>
          </div>
        )}

        {onQuickView && !outOfStock && (
          <div className="pointer-events-none absolute right-3 top-3 translate-y-1 opacity-0 transition-all duration-300 group-hover:pointer-events-auto group-hover:translate-y-0 group-hover:opacity-100">
            <IconButton
              label="Aperçu rapide"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                onQuickView(product);
              }}
            >
              <Eye size={16} />
            </IconButton>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="min-h-0 flex-1">
          <h3 className="line-clamp-1 text-base font-semibold text-ink">{product.title}</h3>
          <p className="mt-1 line-clamp-2 text-sm text-ink-muted">{product.description}</p>
        </div>
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-ink-subtle">Prix</p>
            <p className="text-lg font-bold text-brand-700">{formatPrice(product.price)}</p>
          </div>
          <button
            onClick={handleAdd}
            disabled={outOfStock}
            aria-label={`Ajouter ${product.title} au panier`}
            className={cn(
              'inline-flex h-11 items-center gap-1.5 rounded-full px-4 text-sm font-semibold transition-all active:scale-[0.96]',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 focus-visible:ring-offset-2',
              outOfStock
                ? 'cursor-not-allowed bg-slate-100 text-slate-400'
                : 'bg-accent-500 text-white shadow-sm hover:bg-accent-600 hover:shadow-md',
            )}
          >
            <Plus size={16} />
            Ajouter
          </button>
        </div>
      </div>
    </motion.article>
  );
}

export const ProductCard = memo(ProductCardImpl);
