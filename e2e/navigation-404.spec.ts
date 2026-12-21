import { expect, test } from '@playwright/test';
import { EXTERNAL_LINKS } from '../src/shared/config';
import { mockCharacterApi } from './fixtures/mockCharacterApi';

test.describe('Navigation and 404 fallback page', () => {
  test('navigates to About page and returns to catalog', async ({ page }) => {
    await mockCharacterApi(page);
    await page.goto('/?page=1');

    await page.getByRole('link', { name: 'About' }).click();
    await expect(page).toHaveURL(/\/about$/u);
    await expect(page.getByRole('heading', { name: 'About Character Catalog' })).toBeVisible();
    await expect(
      page.getByRole('link', { name: 'Rolling Scopes School React Course' }),
    ).toHaveAttribute('href', EXTERNAL_LINKS.rsSchoolReactCourse);

    await page.getByRole('link', { name: 'Back to Catalog' }).click();
    await expect(page).toHaveURL(/\/\?page=1$/u);
  });

  test('renders 404 page in place on unknown route and links back to catalog', async ({ page }) => {
    await mockCharacterApi(page);
    await page.goto('/non-existent-route');

    await expect(page).toHaveURL(/\/non-existent-route$/u);
    await expect(page.getByRole('heading', { name: '404 — Page Not Found' })).toBeVisible();
    await expect(page.getByText('/non-existent-route')).toBeVisible();

    await page.getByRole('link', { name: 'Return to Catalog' }).click();
    await expect(page).toHaveURL(/\/\?page=1$/u);
  });
});
