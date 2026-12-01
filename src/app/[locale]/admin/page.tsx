import { Suspense } from 'react';
import { connection } from 'next/server';
import Link from 'next/link';
import { getAdminOverviewData } from '@/features/admin/queries';

interface AdminDashboardPageProps {
  params: Promise<{ locale: string }>;
}

async function AdminDashboardContent({
  params,
}: AdminDashboardPageProps) {
  await connection();
  const { locale } = await params;
  const { kpis, recentCompetitions, recentSubscriptions } =
    await getAdminOverviewData();

  const kpiCards = [
    {
      label: 'Membres inscrits',
      value: kpis.usersCount,
      detail: 'Comptes enregistrés',
      href: `/${locale}/admin/subscriptions`,
    },
    {
      label: 'Abonnements actifs',
      value: kpis.activeSubscriptionsCount,
      detail: 'Paliers GOLD & PREMIUM',
      href: `/${locale}/admin/subscriptions`,
    },
    {
      label: 'Compétitions publiées',
      value: `${kpis.publishedCompetitionsCount} / ${kpis.totalCompetitionsCount}`,
      detail: 'Visibles sur le calendrier',
      href: `/${locale}/admin/competitions`,
    },
    {
      label: 'Médias publiés',
      value: kpis.publishedMediaCount,
      detail: 'Vidéos, photos et liens',
      href: `/${locale}/admin/media`,
    },
    {
      label: 'File de modération',
      value: kpis.pendingModerationCount,
      detail: 'Publications à vérifier',
      href: `/${locale}/admin/moderation`,
    },
  ];

  return (
    <div className="space-y-8">
      <header className="flex flex-col justify-between gap-4 rounded-2xl border border-neutral-800 bg-neutral-900/70 p-6 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold text-white">Tableau de bord administrateur</h2>
          <p className="mt-1 text-sm text-neutral-400">
            Pilotage des compétitions, contenus multilingues, abonnements et modération.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            href={`/${locale}/admin/competitions`}
            className="rounded-lg bg-amber-400 px-4 py-2 text-sm font-semibold text-neutral-950 transition hover:bg-amber-300"
          >
            + Nouvelle compétition
          </Link>
          <Link
            href={`/${locale}/admin/media`}
            className="rounded-lg border border-neutral-700 bg-neutral-800 px-4 py-2 text-sm font-medium text-white transition hover:border-neutral-500"
          >
            Gérer les médias
          </Link>
        </div>
      </header>

      <section aria-label="Indicateurs clés" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {kpiCards.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className="group rounded-2xl border border-neutral-800 bg-neutral-900/60 p-5 transition hover:border-amber-400/50 hover:bg-neutral-900"
          >
            <p className="text-xs font-medium uppercase tracking-wider text-neutral-400">
              {card.label}
            </p>
            <p className="mt-2 text-3xl font-bold text-white group-hover:text-amber-300">
              {card.value}
            </p>
            <p className="mt-1 text-xs text-neutral-500">{card.detail}</p>
          </Link>
        ))}
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-neutral-800 bg-neutral-900/60 p-6">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-semibold text-white">Compétitions récentes</h3>
            <Link
              href={`/${locale}/admin/competitions`}
              className="text-xs font-medium text-amber-400 hover:underline"
            >
              Tout gérer →
            </Link>
          </div>

          {recentCompetitions.length === 0 ? (
            <p className="text-sm text-neutral-400">Aucune compétition enregistrée.</p>
          ) : (
            <ul className="divide-y divide-neutral-800">
              {recentCompetitions.map((comp) => (
                <li key={comp.id} className="flex items-center justify-between py-3">
                  <div>
                    <p className="text-sm font-medium text-white">{comp.title}</p>
                    <p className="text-xs text-neutral-400">
                      {comp.sport} · {comp.location} ·{' '}
                      {comp.eventDate.toLocaleDateString(locale)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-neutral-800 px-2.5 py-0.5 text-xs font-medium text-amber-300">
                      {comp.accessTier}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        comp.isPublished
                          ? 'bg-emerald-950 text-emerald-300'
                          : 'bg-neutral-800 text-neutral-400'
                      }`}
                    >
                      {comp.isPublished ? 'Publiée' : 'Brouillon'}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-neutral-800 bg-neutral-900/60 p-6">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-semibold text-white">Derniers abonnements</h3>
            <Link
              href={`/${locale}/admin/subscriptions`}
              className="text-xs font-medium text-amber-400 hover:underline"
            >
              Voir tout →
            </Link>
          </div>

          {recentSubscriptions.length === 0 ? (
            <p className="text-sm text-neutral-400">Aucun abonnement enregistré.</p>
          ) : (
            <ul className="divide-y divide-neutral-800">
              {recentSubscriptions.map((sub) => (
                <li key={sub.id} className="flex items-center justify-between py-3">
                  <div>
                    <p className="text-sm font-medium text-white">
                      Utilisateur #{sub.userId}
                    </p>
                    <p className="text-xs text-neutral-400">
                      Mis à jour le {sub.updatedAt.toLocaleDateString(locale)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-neutral-800 px-2.5 py-0.5 text-xs font-medium text-amber-300">
                      {sub.tier}
                    </span>
                    <span className="rounded-full bg-neutral-800 px-2.5 py-0.5 text-xs text-neutral-300">
                      {sub.status}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

export default function AdminDashboardPage({
  params,
}: AdminDashboardPageProps) {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-neutral-400">Chargement…</div>}>
      <AdminDashboardContent params={params} />
    </Suspense>
  );
}