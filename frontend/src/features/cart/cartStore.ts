import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const MAX_EBOOK_QUANTITY = 20;

export interface CartItem {
  id: string; // e.g., "ebook-1" or "membership"
  item_type: 'ebook' | 'membership';
  ebook_id?: number;
  title: string;
  unit_price_pence: number;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addEbook: (ebook: { id: number; title: string; price_pence: number }) => void;
  addMembership: (plan: { name: string; price_pence: number }) => void;
  updateQuantity: (id: string, quantity: number) => void;
  removeItem: (id: string) => void;
  clearCart: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      isDrawerOpen: false,

      openDrawer: () => set({ isDrawerOpen: true }),
      closeDrawer: () => set({ isDrawerOpen: false }),

      addEbook: (ebook) =>
        set((state) => {
          const key = `ebook-${ebook.id}`;
          const existing = state.items.find((i) => i.id === key);
          if (existing) {
            return {
              isDrawerOpen: true,
              items: state.items.map((i) =>
                i.id === key
                  ? { ...i, quantity: Math.min(MAX_EBOOK_QUANTITY, i.quantity + 1) }
                  : i,
              ),
            };
          }
          return {
            isDrawerOpen: true,
            items: [
              ...state.items,
              {
                id: key,
                item_type: 'ebook',
                ebook_id: ebook.id,
                title: ebook.title,
                unit_price_pence: ebook.price_pence,
                quantity: 1,
              },
            ],
          };
        }),

      addMembership: (plan) =>
        set((state) => {
          if (state.items.some((i) => i.item_type === 'membership')) {
            return { isDrawerOpen: true };
          }
          return {
            isDrawerOpen: true,
            items: [
              ...state.items,
              {
                id: 'membership',
                item_type: 'membership',
                title: plan.name,
                unit_price_pence: plan.price_pence,
                quantity: 1,
              },
            ],
          };
        }),

      updateQuantity: (id, quantity) =>
        set((state) => ({
          items:
            quantity <= 0
              ? state.items.filter((i) => i.id !== id)
              : state.items.map((i) =>
                  i.id === id
                    ? { ...i, quantity: Math.min(MAX_EBOOK_QUANTITY, quantity) }
                    : i,
                ),
        })),

      removeItem: (id) =>
        set((state) => ({
          items: state.items.filter((i) => i.id !== id),
        })),

      clearCart: () => set({ items: [], isDrawerOpen: false }),
    }),
    {
      name: 'retrovital_cart',
      partialize: (state) => ({ items: state.items }),
    },
  ),
);
