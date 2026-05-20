import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { CartItem, Product } from '@/types';

interface CartState {
  items: CartItem[];
  isOpen: boolean;
  isCheckoutOpen: boolean;
  // actions
  open: () => void;
  close: () => void;
  toggle: () => void;
  openCheckout: () => void;
  closeCheckout: () => void;
  add: (product: Product) => 'ok' | 'out-of-stock';
  remove: (productId: string) => void;
  setQuantity: (productId: string, quantity: number) => void;
  clear: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      isCheckoutOpen: false,

      open: () => set({ isOpen: true }),
      close: () => set({ isOpen: false }),
      toggle: () => set((s) => ({ isOpen: !s.isOpen })),
      openCheckout: () => set({ isCheckoutOpen: true, isOpen: false }),
      closeCheckout: () => set({ isCheckoutOpen: false }),

      add: (product) => {
        const items = get().items;
        const existing = items.find((i) => i.product.id === product.id);
        if (existing) {
          if (existing.quantity >= product.stock) return 'out-of-stock';
          set({
            items: items.map((i) =>
              i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i,
            ),
          });
        } else {
          if (product.stock < 1) return 'out-of-stock';
          set({ items: [...items, { product, quantity: 1 }] });
        }
        return 'ok';
      },

      remove: (productId) =>
        set({ items: get().items.filter((i) => i.product.id !== productId) }),

      setQuantity: (productId, quantity) => {
        if (quantity < 1) return;
        set({
          items: get().items.map((i) => {
            if (i.product.id !== productId) return i;
            const next = Math.min(quantity, i.product.stock);
            return { ...i, quantity: next };
          }),
        });
      },

      clear: () => set({ items: [] }),
    }),
    {
      name: 'sam-cart',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ items: state.items }),
    },
  ),
);

// Selectors
export const selectCartCount = (state: CartState): number =>
  state.items.reduce((sum, i) => sum + i.quantity, 0);

export const selectCartTotal = (state: CartState): number =>
  state.items.reduce((sum, i) => sum + i.product.price * i.quantity, 0);
