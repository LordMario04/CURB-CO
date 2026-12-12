import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CartItem = {
  id: number;
  brand: string;
  title: string;
  price: string;
  quantity: number;
};

type CartStore = {
  items: CartItem[];
  notification: { id: number; message: string } | null;
  addItem: (item: Omit<CartItem, "quantity">) => void;
  removeItem: (id: number) => void;
  increaseQuantity: (id: number) => void;
  decreaseQuantity: (id: number) => void;
  clearCart: () => void;
  getTotalItems: () => number;
  clearNotification: () => void;
};

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      notification: null,

      addItem: (item) => {
        const existing = get().items.find((i) => i.id === item.id);
        const items = existing
          ? get().items.map((i) =>
              i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
            )
          : [...get().items, { ...item, quantity: 1 }];

        set({
          items,
          notification: { id: Date.now(), message: item.title },
        });
      },

      removeItem: (id) => {
        set({ items: get().items.filter((i) => i.id !== id) });
      },

      increaseQuantity: (id) => {
        set({
          items: get().items.map((i) =>
            i.id === id ? { ...i, quantity: i.quantity + 1 } : i
          ),
        });
      },

      decreaseQuantity: (id) => {
        set({
          items: get().items.map((i) =>
            i.id === id && i.quantity > 1
              ? { ...i, quantity: i.quantity - 1 }
              : i
          ),
        });
      },

      clearCart: () => set({ items: [] }),

      clearNotification: () => set({ notification: null }),

      getTotalItems: () =>
        get().items.reduce((total, i) => total + i.quantity, 0),
    }),
    {
      name: "curb-co-cart",
      partialize: (state) => ({ items: state.items }),
    }
  )
);