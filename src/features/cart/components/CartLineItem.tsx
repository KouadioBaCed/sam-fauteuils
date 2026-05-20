import { motion } from 'framer-motion';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { memo } from 'react';
import { useCartStore } from '../store/cartStore';
import { formatPrice } from '@/utils/format';
import type { CartItem } from '@/types';

interface CartLineItemProps {
  item: CartItem;
}

function CartLineItemImpl({ item }: CartLineItemProps) {
  const setQuantity = useCartStore((s) => s.setQuantity);
  const remove = useCartStore((s) => s.remove);

  const subtotal = item.product.price * item.quantity;
  const atMax = item.quantity >= item.product.stock;

  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: 16, transition: { duration: 0.18 } }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className="flex gap-3 rounded-2xl border border-slate-100 bg-white p-3"
    >
      <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-slate-100">
        <img
          src={item.product.image_url}
          alt={item.product.title}
          loading="lazy"
          className="h-full w-full object-cover"
        />
      </div>
      <div className="flex min-w-0 flex-1 flex-col justify-between">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-ink">{item.product.title}</p>
            <p className="text-xs text-ink-subtle">{formatPrice(item.product.price)} / unité</p>
          </div>
          <button
            onClick={() => remove(item.product.id)}
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-500"
            aria-label={`Retirer ${item.product.title}`}
          >
            <Trash2 size={16} />
          </button>
        </div>
        <div className="flex items-center justify-between gap-3">
          <div className="inline-flex items-center rounded-full border border-slate-200 bg-white">
            <button
              onClick={() => setQuantity(item.product.id, item.quantity - 1)}
              disabled={item.quantity <= 1}
              className="grid h-8 w-8 place-items-center rounded-l-full text-ink-muted transition-colors hover:bg-slate-50 disabled:opacity-40"
              aria-label="Diminuer"
            >
              <Minus size={14} />
            </button>
            <span className="w-8 text-center text-sm font-semibold tabular-nums">
              {item.quantity}
            </span>
            <button
              onClick={() => setQuantity(item.product.id, item.quantity + 1)}
              disabled={atMax}
              className="grid h-8 w-8 place-items-center rounded-r-full text-ink-muted transition-colors hover:bg-slate-50 disabled:opacity-40"
              aria-label="Augmenter"
            >
              <Plus size={14} />
            </button>
          </div>
          <span className="text-sm font-bold text-brand-700">{formatPrice(subtotal)}</span>
        </div>
      </div>
    </motion.li>
  );
}

export const CartLineItem = memo(CartLineItemImpl);
