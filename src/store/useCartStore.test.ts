import { beforeEach, describe, expect, it } from 'vitest';
import { CART_STORAGE_KEY } from '../shared/config';
import type { Product } from '../shared/types';
import {
  selectCartTotalCount,
  selectCartTotalPrice,
  selectItemQuantity,
  useCartStore,
} from './useCartStore';

const sampleShirt: Product = {
  id: 1,
  title: 'Cotton T-Shirt',
  price: 19.99,
  description: 'Soft everyday cotton tee',
  category: 'clothing',
  image: 'https://example.com',
};

const sampleBackpack: Product = {
  id: 2,
  title: 'Trail Backpack',
  price: 49.5,
  description: 'Water-resistant daypack',
  category: 'accessories',
  image: 'https://example.com',
};

function resetCartState(): void {
  localStorage.clear();
  useCartStore.setState({ items: {} });
}

describe('useCartStore actions and selectors', () => {
  beforeEach(resetCartState);

  it('adds a new product and increments quantity when added again', () => {
    useCartStore.getState().addItem(sampleShirt);
    expect(selectItemQuantity(sampleShirt.id)(useCartStore.getState())).toBe(1);

    useCartStore.getState().addItem(sampleShirt);
    const state = useCartStore.getState();

    expect(selectItemQuantity(sampleShirt.id)(state)).toBe(2);
    expect(Object.keys(state.items)).toHaveLength(1);
    expect(state.items[sampleShirt.id]?.title).toBe(sampleShirt.title);
  });

  it('updates item quantity and removes item when quantity drops to 0 or below', () => {
    useCartStore.getState().addItem(sampleShirt);
    useCartStore.getState().updateQuantity(sampleShirt.id, 4);
    expect(selectItemQuantity(sampleShirt.id)(useCartStore.getState())).toBe(4);

    useCartStore.getState().updateQuantity(sampleShirt.id, 0);
    expect(useCartStore.getState().items[sampleShirt.id]).toBeUndefined();
    expect(selectItemQuantity(sampleShirt.id)(useCartStore.getState())).toBe(0);
  });

  it('removes an item directly, clears cart, and derives totals accurately', () => {
    useCartStore.getState().addItem(sampleShirt);
    useCartStore.getState().addItem(sampleShirt);
    useCartStore.getState().addItem(sampleShirt);
    useCartStore.getState().addItem(sampleBackpack);

    expect(selectCartTotalCount(useCartStore.getState())).toBe(4);
    expect(selectCartTotalPrice(useCartStore.getState())).toBe(109.47);

    useCartStore.getState().removeItem(sampleShirt.id);
    expect(useCartStore.getState().items[sampleShirt.id]).toBeUndefined();

    useCartStore.getState().clearCart();
    expect(useCartStore.getState().items).toEqual({});
  });
});

describe('useCartStore persistence', () => {
  beforeEach(resetCartState);

  it('persists only items slice and recovers from malformed JSON', async () => {
    useCartStore.getState().addItem(sampleShirt);

    const rawStored = localStorage.getItem(CART_STORAGE_KEY);
    expect(rawStored).toContain('"items"');
    expect(rawStored).not.toContain('"addItem"');

    localStorage.setItem(CART_STORAGE_KEY, '{corrupted-json');
    await useCartStore.persist.rehydrate();
    expect(useCartStore.getState().items).toEqual({});
    expect(localStorage.getItem(CART_STORAGE_KEY)).not.toBe('{corrupted-json');
  });

  it('filters out invalid entries during rehydration', async () => {
    localStorage.setItem(
      CART_STORAGE_KEY,
      JSON.stringify({
        state: {
          items: {
            '1': { id: 1, title: 'Valid', price: 10, image: 'x.png', quantity: 2 },
            '99': { id: 99, title: 'Broken', price: 'not-a-number', quantity: -5 },
          },
        },
        version: 0,
      }),
    );

    await useCartStore.persist.rehydrate();
    expect(Object.keys(useCartStore.getState().items)).toEqual(['1']);
    expect(useCartStore.getState().items[1]?.quantity).toBe(2);
  });
});
