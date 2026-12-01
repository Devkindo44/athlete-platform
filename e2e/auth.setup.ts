import fs from 'node:fs';
import path from 'node:path';
import { test as setup, expect } from '@playwright/test';
import {
  ADMIN_AUTH_FILE,
  MEMBER_AUTH_FILE,
  E2E_TEST_PASSWORD,
} from '../playwright.config';

function ensureAuthDir() {
  const authDir = path.dirname(ADMIN_AUTH_FILE);
  fs.mkdirSync(authDir, { recursive: true });
}

setup('authenticate as ADMIN', async ({ page }) => {
  ensureAuthDir();

  await page.goto('/fr/login');
  await page.getByLabel(/adresse e-mail|email/i).fill('athlete@test.com');
  await page.getByLabel(/mot de passe|password/i).fill(E2E_TEST_PASSWORD);
  await page.getByRole('button', { name: /se connecter|sign in/i }).click();

  await page.waitForURL('**/fr/admin');
  await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();

  await page.context().storageState({ path: ADMIN_AUTH_FILE });
});

setup('authenticate as non-admin member', async ({ page }) => {
  ensureAuthDir();

  await page.goto('/fr/login?redirectTo=/fr/competitions');
  await page.getByLabel(/adresse e-mail|email/i).fill('coach@test.com');
  await page.getByLabel(/mot de passe|password/i).fill(E2E_TEST_PASSWORD);
  await page.getByRole('button', { name: /se connecter|sign in/i }).click();

  await page.waitForURL('**/fr/competitions');
  await page.context().storageState({ path: MEMBER_AUTH_FILE });
});