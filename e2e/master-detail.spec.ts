import { expect, test } from '@playwright/test';
import { mockCharacterApi } from './fixtures/mockCharacterApi';

test.describe('Master-detail Outlet interactions', () => {
  test('opens details beside list with loading indicator, switches item, and closes preserving query', async ({
    page,
  }) => {
    await mockCharacterApi(page, { detailDelayMs: 250 });
    await page.goto('/?page=1&search=rick');

    const detailPanel = page.getByRole('complementary', {
      name: 'Character details',
    });
    await expect(detailPanel).toBeHidden();

    await page.getByRole('link', { name: /Pickle Rick/u }).click();
    await expect(page).toHaveURL(/\/character\/4\?page=1&search=rick$/u);
    await expect(detailPanel.getByText('Loading character details...')).toBeVisible();
    await expect(detailPanel.getByRole('heading', { name: 'Pickle Rick' })).toBeVisible();

    await page.getByRole('link', { name: /Rick Sanchez/u }).click();
    await expect(page).toHaveURL(/\/character\/1\?page=1&search=rick$/u);
    await expect(detailPanel.getByRole('heading', { name: 'Rick Sanchez' })).toBeVisible();

    await detailPanel.getByRole('link', { name: 'Close character details' }).click();
    await expect(page).toHaveURL(/\/\?page=1&search=rick$/u);
    await expect(detailPanel).toBeHidden();
  });
});

test.describe('Master-detail deep linking', () => {
  test('supports direct deep-link navigation to /character/:id', async ({ page }) => {
    await mockCharacterApi(page);
    await page.goto('/character/2?page=1');

    await expect(page.getByRole('heading', { name: 'Rick Sanchez' })).toBeVisible();
    const detailPanel = page.getByRole('complementary', {
      name: 'Character details',
    });
    await expect(detailPanel.getByRole('heading', { name: 'Morty Smith' })).toBeVisible();
  });
});
