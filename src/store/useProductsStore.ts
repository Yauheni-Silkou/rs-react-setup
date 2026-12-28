import { create } from 'zustand';
import { PRODUCTS_API_URL } from '../shared/config';
import type { Product } from '../shared/types';
import { isProductArray } from '../shared/validators';

export type ProductsStatus = 'idle' | 'loading' | 'success' | 'error';

export interface ProductsState {
  products: Product[];
  status: ProductsStatus;
  error: string | null;
  activeRequestId: number;
  fetchProducts: (signal?: AbortSignal) => Promise<void>;
  reset: () => void;
}

type ProductsDataState = Pick<ProductsState, 'products' | 'status' | 'error' | 'activeRequestId'>;

const initialProductsState: ProductsDataState = {
  products: [],
  status: 'idle',
  error: null,
  activeRequestId: 0,
};

async function requestProductCatalog(signal?: AbortSignal): Promise<Product[]> {
  const response = await fetch(PRODUCTS_API_URL, { signal });
  if (!response.ok) {
    throw new Error(`Failed to load products (HTTP ${response.status})`);
  }

  const data: unknown = await response.json();
  if (!isProductArray(data)) {
    throw new Error('Received invalid product catalog payload');
  }

  return data;
}

function getErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }
  return 'Unable to load products. Please try again.';
}

export const useProductsStore = create<ProductsState>()((set, get) => ({
  ...initialProductsState,

  fetchProducts: async (signal?: AbortSignal) => {
    const nextRequestId = get().activeRequestId + 1;
    set({ status: 'loading', error: null, activeRequestId: nextRequestId });

    try {
      const products = await requestProductCatalog(signal);
      if (get().activeRequestId !== nextRequestId) {
        return;
      }
      set({ products, status: 'success', error: null });
    } catch (error: unknown) {
      if (signal?.aborted || get().activeRequestId !== nextRequestId) {
        return;
      }
      set({ status: 'error', error: getErrorMessage(error) });
    }
  },

  reset: () => {
    set({
      ...initialProductsState,
      activeRequestId: get().activeRequestId + 1,
    });
  },
}));
