import { test, expect } from '@playwright/test';
import { ADMIN_AUTH_FILE, MEMBER_AUTH_FILE } from '../playwright.config';

test.describe('Accès médias & traductions FR / EN / ES', () => {
  test('crée un média PREMIUM multilingue et vérifie l’affichage par locale et palier', async ({
    browser,
  }) => {
    const stamp = Date.now();
    const titleFr = `Média Finale FR ${stamp}`;
    const titleEn = `Final Media EN ${stamp}`;
    const titleEs = `Medio Final ES ${stamp}`;

    const adminContext = await browser.newContext({ storageState: ADMIN_AUTH_FILE });
    const adminPage = await adminContext.newPage();

    await adminPage.goto('/fr/admin/media');
    await adminPage.locator('select[name="accessTier"]').first().selectOption('PREMIUM');
    await adminPage.locator('input[name="title_fr"]').fill(titleFr);
    await adminPage.locator('input[name="title_en"]').fill(titleEn);
    await adminPage.locator('input[name="title_es"]').fill(titleEs);
    await adminPage.getByRole('button', { name: /créer le média/i }).click();

    await expect(adminPage.getByRole('status')).toBeVisible();
    await adminContext.close();

    const memberContext = await browser.newContext({ storageState: MEMBER_AUTH_FILE });
    const page = await memberContext.newPage();

    await page.goto('/fr/competitions');
    await expect(page.getByText(titleFr)).toBeVisible();
    await expect(page.getByText(/PREMIUM/).first()).toBeVisible();

    await page.goto('/en/competitions');
    await expect(page.getByText(titleEn)).toBeVisible();

    await page.goto('/es/competitions');
    await expect(page.getByText(titleEs)).toBeVisible();

    await memberContext.close();
  });
});