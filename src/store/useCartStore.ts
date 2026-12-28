import { create } from 'zustand';
import { persist, type PersistStorage, type StorageValue } from 'zustand/middleware';
import { CART_STORAGE_KEY } from '../shared/config';
import type { CartItem, CartItemsMap, Product } from '../shared/types';
import { isRecord, sanitizeCartItemsMap } from '../shared/validators';

export interface CartState {
  items: CartItemsMap;
  addItem: (product: Product) => void;
  removeItem: (productId: number) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  clearCart: () => void;
}

interface PersistedCartSlice {
  items: CartItemsMap;
}

function addProductToMap(items: CartItemsMap, product: Product): CartItemsMap {
  const existing = items[product.id];
  const nextItem: CartItem = existing
    ? {
        ...existing,
        title: product.title,
        price: product.price,
        image: product.image,
        quantity: existing.quantity + 1,
      }
    : {
        id: product.id,
        title: product.title,
        price: product.price,
        image: product.image,
        quantity: 1,
      };

  return {
    ...items,
    [product.id]: nextItem,
  };
}

function removeProductFromMap(items: CartItemsMap, productId: number): CartItemsMap {
  if (!items[productId]) {
    return items;
  }

  const { [productId]: _removed, ...rest } = items;
  return rest;
}

function updateProductQuantityInMap(
  items: CartItemsMap,
  productId: number,
  quantity: number,
): CartItemsMap {
  const existing = items[productId];
  if (!existing || !Number.isInteger(quantity)) {
    return items;
  }

  if (quantity <= 0) {
    return removeProductFromMap(items, productId);
  }

  return {
    ...items,
    [productId]: {
      ...existing,
      quantity,
    },
  };
}

const safeCartStorage: PersistStorage<PersistedCartSlice> = {
  getItem: (name: string): StorageValue<PersistedCartSlice> | null => {
    try {
      const raw = globalThis.localStorage?.getItem(name);
      if (!raw) {
        return null;
      }

      const parsed: unknown = JSON.parse(raw);
      if (!isRecord(parsed) || !isRecord(parsed.state)) {
        globalThis.localStorage?.removeItem(name);
        return { state: { items: {} }, version: 0 };
      }

      return {
        state: { items: sanitizeCartItemsMap(parsed.state.items) },
        version: typeof parsed.version === 'number' ? parsed.version : 0,
      };
    } catch {
      try {
        globalThis.localStorage?.removeItem(name);
      } catch {
        // Ignore storage errors gracefully
      }
      return { state: { items: {} }, version: 0 };
    }
  },
  setItem: (name: string, value: StorageValue<PersistedCartSlice>): void => {
    try {
      globalThis.localStorage?.setItem(name, JSON.stringify(value));
    } catch {
      // Ignore storage quota or private-mode errors gracefully
    }
  },
  removeItem: (name: string): void => {
    try {
      globalThis.localStorage?.removeItem(name);
    } catch {
      // Ignore storage errors gracefully
    }
  },
};

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: {},
      addItem: (product: Product) => {
        set((state) => ({ items: addProductToMap(state.items, product) }));
      },
      removeItem: (productId: number) => {
        set((state) => ({ items: removeProductFromMap(state.items, productId) }));
      },
      updateQuantity: (productId: number, quantity: number) => {
        set((state) => ({
          items: updateProductQuantityInMap(state.items, productId, quantity),
        }));
      },
      clearCart: () => {
        set({ items: {} });
      },
    }),
    {
      name: CART_STORAGE_KEY,
      storage: safeCartStorage,
      partialize: (state) => ({ items: state.items }),
    },
  ),
);

export const selectItemQuantity =
  (productId: number) =>
  (state: CartState): number =>
    state.items[productId]?.quantity ?? 0;

export const selectCartTotalCount = (state: CartState): number =>
  Object.values(state.items).reduce((total, item) => total + item.quantity, 0);

export const selectCartTotalPrice = (state: CartState): number => {
  const totalCents = Object.values(state.items).reduce(
    (sum, item) => sum + Math.round(item.price * 100) * item.quantity,
    0,
  );
  return totalCents / 100;
};
