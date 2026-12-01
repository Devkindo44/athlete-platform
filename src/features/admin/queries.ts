import { db } from '@/prisma/db';
import { requireRole } from '@/features/auth/rbac';

export interface AdminOverviewKpis {
  usersCount: number;
  activeSubscriptionsCount: number;
  publishedCompetitionsCount: number;
  totalCompetitionsCount: number;
  publishedMediaCount: number;
  pendingModerationCount: number;
}

export interface RecentCompetitionSummary {
  id: number;
  slug: string;
  title: string;
  sport: string;
  location: string;
  eventDate: Date;
  accessTier: string;
  isPublished: boolean;
}

export interface RecentSubscriptionSummary {
  id: number;
  userId: number;
  tier: string;
  status: string;
  updatedAt: Date;
}

export async function requireAdminOrRedirect(locale: string) {
  return requireRole(['ADMIN'], `/${locale}`, `/${locale}/login`);
}

async function safeAll(queryFn: () => Promise<any[]>): Promise<any[]> {
  try {
    const rows = await queryFn();
    return Array.isArray(rows) ? rows : [];
  } catch {
    return [];
  }
}

export async function getAdminOverviewData(locale = 'fr'): Promise<{
  kpis: AdminOverviewKpis;
  recentCompetitions: RecentCompetitionSummary[];
  recentSubscriptions: RecentSubscriptionSummary[];
}> {
  await requireAdminOrRedirect(locale);

  const ormPublic = (db as any)?.orm?.public;

  const [users, subscriptions, competitions, mediaAssets, posts] =
    await Promise.all([
      safeAll(() => ormPublic.User.all()),
      safeAll(() => ormPublic.Subscription.all()),
      safeAll(() => ormPublic.Competition.orderBy('eventDate', 'desc').all()),
      safeAll(() => ormPublic.MediaAsset.all()),
      safeAll(() => ormPublic.Post.all()),
    ]);

  const activeSubscriptionsCount = subscriptions.filter(
    (sub: { status?: string }) => sub.status === 'ACTIVE'
  ).length;

  const publishedCompetitionsCount = competitions.filter(
    (comp: { isPublished?: boolean }) => Boolean(comp.isPublished)
  ).length;

  const publishedMediaCount = mediaAssets.filter(
    (asset: { isPublished?: boolean }) => Boolean(asset.isPublished)
  ).length;

  const pendingModerationCount = posts.filter(
    (post: { status?: string; isPublished?: boolean }) =>
      post.status === 'PENDING' || post.isPublished === false
  ).length;

  const recentCompetitions: RecentCompetitionSummary[] = competitions
    .slice(0, 5)
    .map((comp: any) => ({
      id: comp.id,
      slug: comp.slug,
      title: comp.title,
      sport: comp.sport,
      location: comp.location,
      eventDate: new Date(comp.eventDate),
      accessTier: String(comp.accessTier ?? 'PUBLIC'),
      isPublished: Boolean(comp.isPublished),
    }));

  const recentSubscriptions: RecentSubscriptionSummary[] = subscriptions
    .slice(0, 5)
    .map((sub: any) => ({
      id: sub.id,
      userId: sub.userId,
      tier: String(sub.tier ?? 'FREE'),
      status: String(sub.status ?? 'INACTIVE'),
      updatedAt: new Date(sub.updatedAt ?? Date.now()),
    }));

  return {
    kpis: {
      usersCount: users.length,
      activeSubscriptionsCount,
      publishedCompetitionsCount,
      totalCompetitionsCount: competitions.length,
      publishedMediaCount,
      pendingModerationCount,
    },
    recentCompetitions,
    recentSubscriptions,
  };
}