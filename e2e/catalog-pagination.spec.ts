import { expect, test } from '@playwright/test';
import { mockCharacterApi } from './fixtures/mockCharacterApi';

test.describe('Catalog URL normalization and pagination', () => {
  test('normalizes root / to /?page=1 and paginates forward and back', async ({ page }) => {
    await mockCharacterApi(page);
    await page.goto('/');

    await expect(page).toHaveURL(/\/\?page=1$/u);
    await expect(page.getByRole('heading', { name: 'Rick Sanchez' })).toBeVisible();
    await expect(page.getByText('Page 1 of 2')).toBeVisible();

    await page.getByRole('button', { name: 'Next' }).click();
    await expect(page).toHaveURL(/\/\?page=2$/u);
    await expect(page.getByRole('heading', { name: 'Summer Smith' })).toBeVisible();

    await page.goBack();
    await expect(page).toHaveURL(/\/\?page=1$/u);
    await expect(page.getByRole('heading', { name: 'Rick Sanchez' })).toBeVisible();
  });

  test('normalizes invalid page query param to ?page=1', async ({ page }) => {
    await mockCharacterApi(page);
    await page.goto('/?page=abc');

    await expect(page).toHaveURL(/\/\?page=1$/u);
    await expect(page.getByRole('heading', { name: 'Rick Sanchez' })).toBeVisible();
  });
});

test.describe('Catalog search filtering', () => {
  test('filters by search, resets page from 2 to 1, and clears search', async ({ page }) => {
    await mockCharacterApi(page);
    await page.goto('/?page=2');
    await expect(page.getByRole('heading', { name: 'Summer Smith' })).toBeVisible();

    await page.getByPlaceholder('Search characters by name...').fill('rick');
    await page.getByRole('button', { name: 'Search' }).click();

    await expect(page).toHaveURL(/\/\?page=1&search=rick$/u);
    await expect(page.getByRole('heading', { name: 'Pickle Rick' })).toBeVisible();

    await page.getByRole('button', { name: 'Clear' }).click();
    await expect(page).toHaveURL(/\/\?page=1$/u);
    await expect(page.getByRole('heading', { name: 'Morty Smith' })).toBeVisible();
  });
});
