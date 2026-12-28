import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Product } from '../shared/types';
import { useProductsStore } from './useProductsStore';

const mockProducts: Product[] = [
  {
    id: 1,
    title: 'Minimal Watch',
    price: 120,
    description: 'Classic analog wristwatch',
    category: 'accessories',
    image: 'https://example.com',
  },
];

function createJsonResponse(payload: unknown, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

describe('useProductsStore success flow', () => {
  beforeEach(() => {
    useProductsStore.getState().reset();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('loads valid products and transitions status from loading to success', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(createJsonResponse(mockProducts));

    const promise = useProductsStore.getState().fetchProducts();
    expect(useProductsStore.getState().status).toBe('loading');

    await promise;

    const state = useProductsStore.getState();
    expect(state.status).toBe('success');
    expect(state.error).toBeNull();
    expect(state.products).toEqual(mockProducts);
  });
});

describe('useProductsStore error handling', () => {
  beforeEach(() => {
    useProductsStore.getState().reset();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('sets error state on non-OK HTTP responses', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(new Response(null, { status: 503 }));

    await useProductsStore.getState().fetchProducts();

    expect(useProductsStore.getState().status).toBe('error');
    expect(useProductsStore.getState().error).toContain('503');
  });

  it('sets error state when payload fails runtime validation', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(createJsonResponse([{ id: 'bad-id' }]));

    await useProductsStore.getState().fetchProducts();

    expect(useProductsStore.getState().status).toBe('error');
    expect(useProductsStore.getState().error).toBe('Received invalid product catalog payload');
  });
});
