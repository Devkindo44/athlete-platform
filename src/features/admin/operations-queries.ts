import { cacheLife, cacheTag } from 'next/cache';
import { db } from '@/prisma/db';
import { requireRole } from '@/features/auth/rbac';

export interface AdminSubscriptionRow {
  id: number;
  userId: number;
  userEmail: string | null;
  userName: string | null;
  tier: string;
  status: string;
  stripeSubscriptionId: string | null;
  currentPeriodEnd: Date | null;
  updatedAt: Date;
}

export interface AdminDonationRow {
  id: number;
  amountCents: number;
  currency: string;
  status: string;
  donorName: string | null;
  donorEmail: string | null;
  isAnonymous: boolean;
  createdAt: Date;
}

export interface AdminModerationPostRow {
  id: number;
  authorId: number | null;
  authorLabel: string;
  title: string;
  excerpt: string;
  status: string;
  isPublished: boolean;
  createdAt: Date;
}

function getPgErrorCode(err: unknown): string | undefined {
  if (!err || typeof err !== 'object') return undefined;
  const e = err as {
    code?: string;
    sqlState?: string;
    cause?: { code?: string; sqlState?: string };
  };
  return e.code ?? e.sqlState ?? e.cause?.code ?? e.cause?.sqlState;
}

function isUndefinedTableError(err: unknown): boolean {
  if (getPgErrorCode(err) === '42P01') return true;
  const message =
    err instanceof Error
      ? `${err.message} ${err.cause instanceof Error ? err.cause.message : ''}`
      : String(err ?? '');
  return message.includes('42P01') || /relation ".*" does not exist/i.test(message);
}

async function safeAll(
  label: string,
  queryFn: () => Promise<any[]>,
  options?: { ignoreMissingTable?: boolean }
): Promise<any[]> {
  try {
    const rows = await queryFn();
    return Array.isArray(rows) ? rows : [];
  } catch (err) {
    if (options?.ignoreMissingTable && isUndefinedTableError(err)) {
      return [];
    }
    console.error(`[operations-queries:${label}]`, err);
    return [];
  }
}

function sortByIdDesc(rows: any[]): any[] {
  return [...rows].sort((a, b) => Number(b?.id ?? 0) - Number(a?.id ?? 0));
}

async function loadSubscriptionsListData(): Promise<AdminSubscriptionRow[]> {
  'use cache';
  cacheLife('minutes');
  cacheTag('admin-subscriptions');

  const ormPublic = (db as any)?.orm?.public;
  const [subscriptions, users] = await Promise.all([
    safeAll('Subscription', async () => {
      const rows = await ormPublic.Subscription.all();
      return sortByIdDesc(rows);
    }),
    safeAll('User', () => ormPublic.User.all()),
  ]);

  const userMap = new Map<number, { email: string | null; name: string | null }>();
  for (const u of users) {
    userMap.set(Number(u.id), {
      email: u.email ?? null,
      name: u.name ?? u.username ?? null,
    });
  }

  return subscriptions.map((sub: any) => {
    const info = userMap.get(Number(sub.userId));
    return {
      id: Number(sub.id),
      userId: Number(sub.userId),
      userEmail: info?.email ?? null,
      userName: info?.name ?? null,
      tier: String(sub.tier ?? 'FREE'),
      status: String(sub.status ?? 'INACTIVE'),
      stripeSubscriptionId: sub.stripeSubscriptionId ?? null,
      currentPeriodEnd: sub.currentPeriodEnd ? new Date(sub.currentPeriodEnd) : null,
      updatedAt: new Date(sub.updatedAt ?? Date.now()),
    };
  });
}

async function loadDonationsSummaryData(): Promise<{
  donations: AdminDonationRow[];
  totalAmountCents: number;
  succeededCount: number;
}> {
  'use cache';
  cacheLife('minutes');

  const ormPublic = (db as any)?.orm?.public;
  if (!ormPublic?.Donation) {
    return { donations: [], totalAmountCents: 0, succeededCount: 0 };
  }

  const rows = await safeAll(
    'Donation',
    async () => {
      const list = await ormPublic.Donation.all();
      return sortByIdDesc(list);
    },
    { ignoreMissingTable: true }
  );

  const donations: AdminDonationRow[] = rows.map((d: any) => ({
    id: Number(d.id),
    amountCents: Number(d.amountCents ?? d.amount ?? 0),
    currency: String(d.currency ?? 'EUR').toUpperCase(),
    status: String(d.status ?? 'SUCCEEDED').toUpperCase(),
    donorName: d.donorName ?? null,
    donorEmail: d.donorEmail ?? null,
    isAnonymous: Boolean(d.isAnonymous),
    createdAt: new Date(d.createdAt ?? Date.now()),
  }));

  const succeeded = donations.filter((d) => d.status === 'SUCCEEDED');
  const totalAmountCents = succeeded.reduce((acc, item) => acc + item.amountCents, 0);

  return {
    donations,
    totalAmountCents,
    succeededCount: succeeded.length,
  };
}

async function loadModerationPostsData(): Promise<AdminModerationPostRow[]> {
  'use cache';
  cacheLife('minutes');

  const ormPublic = (db as any)?.orm?.public;
  const [posts, users] = await Promise.all([
    safeAll('Post', async () => {
      const rows = await ormPublic.Post.all();
      return sortByIdDesc(rows);
    }),
    safeAll('User', () => ormPublic.User.all()),
  ]);

  const userMap = new Map<number, string>();
  for (const u of users) {
    userMap.set(Number(u.id), u.name ?? u.email ?? `Membre #${u.id}`);
  }

  return posts.map((p: any) => {
    const rawBody = String(p.content ?? p.body ?? '');
    const inferredStatus =
      p.status ?? (p.isPublished === false ? 'PENDING' : 'APPROVED');
    return {
      id: Number(p.id),
      authorId: p.authorId != null ? Number(p.authorId) : null,
      authorLabel:
        p.authorId != null
          ? userMap.get(Number(p.authorId)) ?? `Membre #${p.authorId}`
          : 'Auteur inconnu',
      title: String(p.title ?? `Publication #${p.id}`),
      excerpt: rawBody.length > 180 ? `${rawBody.slice(0, 180)}…` : rawBody,
      status: String(inferredStatus).toUpperCase(),
      isPublished: Boolean(p.isPublished),
      createdAt: new Date(p.createdAt ?? Date.now()),
    };
  });
}

export async function getAdminSubscriptionsList(
  locale = 'fr'
): Promise<AdminSubscriptionRow[]> {
  await requireRole(['ADMIN'], `/${locale}`, `/${locale}/login`);
  return loadSubscriptionsListData();
}

export async function getAdminDonationsSummary(locale = 'fr'): Promise<{
  donations: AdminDonationRow[];
  totalAmountCents: number;
  succeededCount: number;
}> {
  await requireRole(['ADMIN'], `/${locale}`, `/${locale}/login`);
  return loadDonationsSummaryData();
}

export async function getAdminModerationPosts(
  locale = 'fr'
): Promise<AdminModerationPostRow[]> {
  await requireRole(['ADMIN'], `/${locale}`, `/${locale}/login`);
  return loadModerationPostsData();
}