'use server';

import { revalidatePath } from 'next/cache';
import { db } from '@/prisma/db';
import { requireRole } from '@/features/auth/rbac';

const SUPPORTED_LOCALES = ['fr', 'en', 'es'] as const;
const VALID_TIERS = ['FREE', 'GOLD', 'PREMIUM'] as const;
const VALID_SUB_STATUSES = ['ACTIVE', 'CANCELED', 'PAST_DUE', 'INACTIVE'] as const;
const VALID_MOD_STATUSES = ['APPROVED', 'HIDDEN', 'REJECTED', 'PENDING'] as const;

function revalidateOperationsPaths(locale: string) {
  for (const loc of SUPPORTED_LOCALES) {
    revalidatePath(`/${loc}/admin`);
    revalidatePath(`/${loc}/admin/subscriptions`);
    revalidatePath(`/${loc}/admin/donations`);
    revalidatePath(`/${loc}/admin/moderation`);
  }
  revalidatePath(`/${locale}/admin`);
}

export async function updateSubscriptionAction(formData: FormData): Promise<void> {
  const locale = String(formData.get('locale') ?? 'fr');
  await requireRole(['ADMIN'], `/${locale}`, `/${locale}/login`);

  const subscriptionId = Number(formData.get('subscriptionId'));
  const rawTier = String(formData.get('tier') ?? 'FREE').toUpperCase();
  const rawStatus = String(formData.get('status') ?? 'INACTIVE').toUpperCase();

  if (!Number.isFinite(subscriptionId) || subscriptionId <= 0) return;

  const tier = VALID_TIERS.includes(rawTier as (typeof VALID_TIERS)[number])
    ? rawTier
    : 'FREE';
  const status = VALID_SUB_STATUSES.includes(
    rawStatus as (typeof VALID_SUB_STATUSES)[number]
  )
    ? rawStatus
    : 'INACTIVE';

  const ormPublic = (db as any)?.orm?.public;
  await ormPublic.Subscription.whereUnique({ id: subscriptionId }).update({
    tier,
    status,
    updatedAt: new Date(),
  });

  revalidateOperationsPaths(locale);
}

export async function updateDonationStatusAction(formData: FormData): Promise<void> {
  const locale = String(formData.get('locale') ?? 'fr');
  await requireRole(['ADMIN'], `/${locale}`, `/${locale}/login`);

  const donationId = Number(formData.get('donationId'));
  const status = String(formData.get('status') ?? 'SUCCEEDED').toUpperCase();

  if (!Number.isFinite(donationId) || donationId <= 0) return;

  const ormPublic = (db as any)?.orm?.public;
  await ormPublic.Donation.whereUnique({ id: donationId }).update({
    status,
    updatedAt: new Date(),
  });

  revalidateOperationsPaths(locale);
}

export async function moderatePostAction(formData: FormData): Promise<void> {
  const locale = String(formData.get('locale') ?? 'fr');
  await requireRole(['ADMIN'], `/${locale}`, `/${locale}/login`);

  const postId = Number(formData.get('postId'));
  const rawStatus = String(formData.get('status') ?? 'APPROVED').toUpperCase();

  if (!Number.isFinite(postId) || postId <= 0) return;

  const status = VALID_MOD_STATUSES.includes(
    rawStatus as (typeof VALID_MOD_STATUSES)[number]
  )
    ? rawStatus
    : 'APPROVED';

  const isPublished = status === 'APPROVED';
  const ormPublic = (db as any)?.orm?.public;

  await ormPublic.Post.whereUnique({ id: postId }).update({
    status,
    isPublished,
    updatedAt: new Date(),
  });

  revalidateOperationsPaths(locale);
}