import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Product } from '../../shared/types';
import { useCartStore } from '../../store/useCartStore';
import { useProductsStore } from '../../store/useProductsStore';
import { ProductList } from './ProductList';

const mockCatalog: Product[] = [
  {
    id: 10,
    title: 'Canvas Tote Bag',
    price: 24.5,
    description: 'Durable organic cotton tote',
    category: 'bags',
    image: 'https://example.com',
  },
  {
    id: 20,
    title: 'Ceramic Mug',
    price: 15,
    description: 'Matte stoneware coffee mug',
    category: 'home',
    image: 'https://example.com',
  },
];

function resetCatalogTestState(): void {
  localStorage.clear();
  useCartStore.setState({ items: {} });
  useProductsStore.getState().reset();
}

describe('Catalog product list and granular card updates', () => {
  beforeEach(resetCatalogTestState);
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('adds and updates quantity only on the targeted card while leaving siblings untouched', async () => {
    const user = userEvent.setup();
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify(mockCatalog), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );

    render(<ProductList />);
    expect(await screen.findByText('Canvas Tote Bag')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Add Canvas Tote Bag to cart' }));
    expect(screen.getByText('1 in cart')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Add Ceramic Mug to cart' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Increase quantity of Canvas Tote Bag' }));
    expect(screen.getByText('2 in cart')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Decrease quantity of Canvas Tote Bag' }));
    expect(screen.getByText('1 in cart')).toBeInTheDocument();
  });
});

describe('Catalog error handling and empty states', () => {
  beforeEach(resetCatalogTestState);
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('shows an alert on API failure and recovers when Try again is clicked', async () => {
    const user = userEvent.setup();
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(new Response(null, { status: 500 }))
      .mockResolvedValueOnce(
        new Response(JSON.stringify(mockCatalog), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      );

    render(<ProductList />);
    expect(await screen.findByRole('alert')).toHaveTextContent('500');

    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('Canvas Tote Bag')).toBeInTheDocument();
    expect(fetchSpy).toHaveBeenCalledTimes(2);
  });
});
