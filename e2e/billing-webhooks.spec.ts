import { test, expect } from '@playwright/test';
import Stripe from 'stripe';
import { ADMIN_AUTH_FILE } from '../playwright.config';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_placeholder');
const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET || '';

test.describe('Abonnements Stripe & Dons', () => {
  test('enregistre un abonnement via webhook checkout.session.completed', async ({
    request,
    browser,
  }) => {
    test.skip(!webhookSecret, 'STRIPE_WEBHOOK_SECRET non défini');

    const subId = `sub_e2e_${Date.now()}`;
    const payload = JSON.stringify({
      id: `evt_sub_${Date.now()}`,
      object: 'event',
      type: 'checkout.session.completed',
      data: {
        object: {
          id: `cs_sub_${Date.now()}`,
          object: 'checkout.session',
          mode: 'subscription',
          payment_status: 'paid',
          customer: 'cus_e2e_sub',
          subscription: subId,
          metadata: {
            userId: '1',
            tier: 'PRO',
          },
        },
      },
    });

    const sig = stripe.webhooks.generateTestHeaderString({
      payload,
      secret: webhookSecret,
    });

    const res = await request.post('/api/webhooks/stripe', {
      headers: {
        'content-type': 'application/json',
        'stripe-signature': sig,
      },
      data: payload,
    });

    expect(res.status()).toBe(200);

    const context = await browser.newContext({ storageState: ADMIN_AUTH_FILE });
    const page = await context.newPage();
    await page.goto('/fr/admin/subscriptions');
    await expect(page.getByText(subId).first()).toBeVisible();
    await context.close();
  });

  test('acquitte un webhook de don checkout.session.completed sans erreur', async ({
    request,
    browser,
  }) => {
    test.skip(!webhookSecret, 'STRIPE_WEBHOOK_SECRET non défini');

    const donorName = `Donateur E2E ${Date.now()}`;
    const payload = JSON.stringify({
      id: `evt_don_${Date.now()}`,
      object: 'event',
      type: 'checkout.session.completed',
      data: {
        object: {
          id: `cs_don_${Date.now()}`,
          object: 'checkout.session',
          mode: 'payment',
          payment_status: 'paid',
          amount_total: 2500,
          currency: 'eur',
          customer_details: {
            email: 'donateur.e2e@test.com',
            name: donorName,
          },
          metadata: {
            kind: 'DONATION',
            isAnonymous: 'false',
          },
        },
      },
    });

    const sig = stripe.webhooks.generateTestHeaderString({
      payload,
      secret: webhookSecret,
    });

    const res = await request.post('/api/webhooks/stripe', {
      headers: {
        'content-type': 'application/json',
        'stripe-signature': sig,
      },
      data: payload,
    });

    expect(res.status()).toBe(200);

    const context = await browser.newContext({ storageState: ADMIN_AUTH_FILE });
    const page = await context.newPage();
    const pageRes = await page.goto('/fr/admin/donations');
    expect(pageRes?.status()).toBeLessThan(400);
    await expect(page.locator('body')).toBeVisible();
    await context.close();
  });
});