import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it } from 'vitest';
import { AppRoutes } from '../../app/AppRouter';
import { ThemeProvider } from '../theme/ThemeContext';
import type { Product } from '../../shared/types';
import { useCartStore } from '../../store/useCartStore';
import { useProductsStore } from '../../store/useProductsStore';

const sampleShoes: Product = {
  id: 7,
  title: 'Running Sneakers',
  price: 80,
  description: 'Lightweight road runners',
  category: 'footwear',
  image: 'https://example.com',
};

function renderAtRoute(initialRoute: string): void {
  render(
    <ThemeProvider>
      <MemoryRouter initialEntries={[initialRoute]}>
        <AppRoutes />
      </MemoryRouter>
    </ThemeProvider>,
  );
}

function resetCartPageState(): void {
  localStorage.clear();
  useCartStore.setState({ items: {} });
  useProductsStore.setState({ products: [sampleShoes], status: 'success', error: null });
}

describe('CartPage empty state and navigation', () => {
  beforeEach(resetCartPageState);

  it('renders empty cart state on /cart and navigates back to catalog', async () => {
    const user = userEvent.setup();
    renderAtRoute('/cart');

    expect(screen.getByText('Your cart is currently empty.')).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: 'Browse products' }));

    expect(await screen.findByRole('heading', { name: 'Product Catalog' })).toBeInTheDocument();
  });
});

describe('CartPage item management and summary persistence', () => {
  beforeEach(resetCartPageState);

  it('persists summary across routes and updates, removes, or clears cart items', async () => {
    const user = userEvent.setup();
    useCartStore.getState().addItem(sampleShoes);
    renderAtRoute('/');

    expect(screen.getByLabelText('Cart item count')).toHaveTextContent('1 item');
    expect(screen.getByLabelText('Cart total price')).toHaveTextContent('$80.00');

    await user.click(screen.getByRole('link', { name: 'View Cart' }));
    expect(await screen.findByRole('heading', { name: 'Your Cart (1)' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Increase quantity of Running Sneakers' }));
    expect(screen.getByLabelText('Cart total price')).toHaveTextContent('$160.00');

    await user.click(screen.getByRole('button', { name: 'Decrease quantity of Running Sneakers' }));
    expect(screen.getByLabelText('Cart total price')).toHaveTextContent('$80.00');

    await user.click(screen.getByRole('button', { name: 'Remove Running Sneakers from cart' }));
    expect(screen.getByText('Your cart is currently empty.')).toBeInTheDocument();
  });

  it('clears all cart items when Clear cart is clicked', async () => {
    const user = userEvent.setup();
    useCartStore.getState().addItem(sampleShoes);
    renderAtRoute('/cart');

    await user.click(screen.getByRole('button', { name: 'Clear cart' }));
    expect(screen.getByText('Your cart is currently empty.')).toBeInTheDocument();
  });
});
