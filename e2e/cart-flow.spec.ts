import { expect, test, type Page } from '@playwright/test';
import { PRODUCTS_API_URL } from '../src/shared/config';
import type { Product } from '../src/shared/types';

const mockProducts: Product[] = [
  {
    id: 1,
    title: 'Everyday Backpack',
    price: 45,
    description: 'Compact commuter backpack',
    category: 'bags',
    image: 'https://example.com',
  },
  {
    id: 2,
    title: 'Insulated Bottle',
    price: 22.5,
    description: 'Stainless steel water bottle',
    category: 'accessories',
    image: 'https://example.com',
  },
];

async function mockCatalogApi(page: Page): Promise<void> {
  await page.route(PRODUCTS_API_URL, async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(mockProducts),
    });
  });
}

test('adds items, updates quantities, persists across navigation and reload', async ({ page }) => {
  await mockCatalogApi(page);
  await page.goto('/');

  await expect(page.getByRole('heading', { name: 'Product Catalog' })).toBeVisible();
  await page.getByRole('button', { name: 'Add Everyday Backpack to cart' }).click();
  await page.getByRole('button', { name: 'Add Insulated Bottle to cart' }).click();

  await expect(page.getByLabel('Cart item count')).toHaveText('2 items');
  await expect(page.getByLabel('Cart total price')).toHaveText('$67.50');

  await page.getByRole('link', { name: 'View Cart' }).click();
  await expect(page.getByRole('heading', { name: 'Your Cart (2)' })).toBeVisible();

  await page.getByRole('button', { name: 'Increase quantity of Everyday Backpack' }).click();
  await expect(page.getByLabel('Cart item count')).toHaveText('3 items');
  await expect(page.getByLabel('Cart total price')).toHaveText('$112.50');

  await page.reload();
  await expect(page.getByRole('heading', { name: 'Your Cart (3)' })).toBeVisible();
  await expect(page.getByLabel('Cart total price')).toHaveText('$112.50');

  await page.getByRole('button', { name: 'Remove Insulated Bottle from cart' }).click();
  await expect(page.getByLabel('Cart item count')).toHaveText('2 items');
  await expect(page.getByLabel('Cart total price')).toHaveText('$90.00');
});
