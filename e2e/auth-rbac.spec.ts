import { test, expect } from '@playwright/test';
import { ADMIN_AUTH_FILE, MEMBER_AUTH_FILE } from '../playwright.config';

test.describe('Authentification & RBAC', () => {
  test('redirige un utilisateur non authentifié vers /fr/login', async ({ browser }) => {
    const context = await browser.newContext({ storageState: { cookies: [], origins: [] } });
    const page = await context.newPage();

    await page.goto('/fr/admin');
    await expect(page).toHaveURL(/\/fr\/login/);

    await context.close();
  });

  test('affiche une erreur en cas de mauvais mot de passe', async ({ browser }) => {
    const context = await browser.newContext({ storageState: { cookies: [], origins: [] } });
    const page = await context.newPage();

    await page.goto('/fr/login');
    await page.getByLabel(/adresse e-mail/i).fill('athlete@test.com');
    await page.getByLabel(/mot de passe/i).fill('MauvaisMotDePasse!');
    await page.getByRole('button', { name: /se connecter/i }).click();

    await expect(page.getByRole('alert')).toBeVisible();
    await context.close();
  });

  test('bloque l’accès à /fr/admin pour un compte non-ADMIN', async ({ browser }) => {
    const context = await browser.newContext({ storageState: MEMBER_AUTH_FILE });
    const page = await context.newPage();

    await page.goto('/fr/admin');
    await expect(page).not.toHaveURL(/\/fr\/admin/);
    await expect(page.getByRole('link', { name: /^Admin$/i })).toHaveCount(0);

    await context.close();
  });

  test('autorise l’ADMIN sur /fr/admin puis permet la déconnexion', async ({ browser }) => {
    const context = await browser.newContext({ storageState: ADMIN_AUTH_FILE });
    const page = await context.newPage();

    await page.goto('/fr/admin');
    await expect(page).toHaveURL(/\/fr\/admin/);
    await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();

    await page.getByRole('button', { name: /se déconnecter|déconnexion|sign out/i }).first().click();
    await expect(page).toHaveURL(/\/fr\/login/);

    await context.close();
  });
});