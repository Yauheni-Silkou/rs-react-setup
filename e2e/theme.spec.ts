import { expect, test } from '@playwright/test';
import { PRODUCTS_API_URL } from '../src/shared/config';

test('toggles light/dark theme and persists selection across reload', async ({ page }) => {
  await page.route(PRODUCTS_API_URL, async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify([]),
    });
  });

  await page.goto('/');

  const htmlRoot = page.locator('html');
  await expect(htmlRoot).toHaveAttribute('data-theme', 'light');

  const toggleButton = page.getByRole('button', { name: 'Switch to dark theme' });
  await toggleButton.click();

  await expect(htmlRoot).toHaveAttribute('data-theme', 'dark');
  await expect(page.getByRole('button', { name: 'Switch to light theme' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );

  await page.reload();
  await expect(htmlRoot).toHaveAttribute('data-theme', 'dark');
  await expect(page.getByRole('button', { name: 'Switch to light theme' })).toBeVisible();
});
