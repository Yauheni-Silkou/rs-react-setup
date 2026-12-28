import { render, screen } from '@testing-library/react';
import { App } from './App';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useCartStore } from './store/useCartStore';
import { useProductsStore } from './store/useProductsStore';

// Smoke test — proves the Vitest + RTL + jsdom + jest-dom setup works.
// Replace / expand with real behavior tests as you build the app (see docs/TASK.md, Feature 8).
describe('App', () => {
  beforeEach(() => {
    localStorage.clear();
    useCartStore.setState({ items: {} });
    useProductsStore.getState().reset();
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify([]), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders header navigation, theme toggle, cart summary, and catalog heading', async () => {
    render(<App />);

    expect(screen.getByRole('link', { name: 'Mini-shop' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /switch to dark theme/iu })).toBeInTheDocument();
    expect(screen.getByRole('complementary', { name: 'Cart summary' })).toBeInTheDocument();
    expect(await screen.findByRole('heading', { name: 'Product Catalog' })).toBeInTheDocument();
  });
});
