import { Suspense } from 'react';
import { connection } from 'next/server';
import { db } from '@/prisma/db';
import {
  toggleCompetitionPublishAction,
  deleteCompetitionAction,
} from '@/features/admin/actions';
import { requireAdminOrRedirect } from '@/features/admin/queries';
import { CompetitionForm } from '@/features/admin/CompetitionForm';

interface AdminCompetitionsPageProps {
  params: Promise<{ locale: string }>;
}

async function safeCompetitionsAll(ormPublic: any): Promise<any[]> {
  try {
    const rows = await ormPublic.Competition.orderBy('eventDate', 'desc').all();
    return Array.isArray(rows) ? rows : [];
  } catch {
    try {
      const rows = await ormPublic.Competition.all();
      return Array.isArray(rows)
        ? [...rows].sort(
            (a, b) =>
              new Date(b.eventDate).getTime() - new Date(a.eventDate).getTime()
          )
        : [];
    } catch {
      return [];
    }
  }
}

async function AdminCompetitionsContent({
  params,
}: AdminCompetitionsPageProps) {
  await connection();
  const { locale } = await params;
  await requireAdminOrRedirect(locale);

  const ormPublic = (db as any)?.orm?.public;
  const competitions = await safeCompetitionsAll(ormPublic);

  return (
    <div className="space-y-8">
      <header className="rounded-2xl border border-neutral-800 bg-neutral-900/70 p-6">
        <h1 className="text-2xl font-bold text-white">Gestion des compétitions</h1>
        <p className="mt-1 text-sm text-neutral-400">
          Création, publication et suppression des compétitions du calendrier.
        </p>
      </header>

      <section className="rounded-2xl border border-neutral-800 bg-neutral-900/60 p-6">
        <h2 className="mb-4 text-base font-semibold text-white">Nouvelle compétition</h2>
        <CompetitionForm locale={locale} />
      </section>

      <section className="rounded-2xl border border-neutral-800 bg-neutral-900/60 p-6">
        <h2 className="mb-4 text-base font-semibold text-white">
          Compétitions enregistrées ({competitions.length})
        </h2>

        {competitions.length === 0 ? (
          <p className="text-sm text-neutral-400">Aucune compétition enregistrée.</p>
        ) : (
          <div className="divide-y divide-neutral-800">
            {competitions.map((comp) => (
              <div
                key={comp.id}
                className="flex flex-col justify-between gap-4 py-4 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="text-sm font-semibold text-white">{comp.title}</p>
                  <p className="mt-1 text-xs text-neutral-400">
                    {comp.sport} · {comp.location}, {comp.country} ·{' '}
                    {new Date(comp.eventDate).toLocaleDateString(locale)} ·{' '}
                    <span className="text-amber-300">{comp.accessTier ?? 'PUBLIC'}</span>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <form action={toggleCompetitionPublishAction}>
                    <input type="hidden" name="locale" value={locale} />
                    <input type="hidden" name="id" value={comp.id} />
                    <input
                      type="hidden"
                      name="nextPublished"
                      value={String(!Boolean(comp.isPublished))}
                    />
                    <button
                      type="submit"
                      className="rounded-lg border border-neutral-700 bg-neutral-800 px-3 py-1.5 text-xs font-medium text-white hover:border-neutral-500"
                    >
                      {comp.isPublished ? 'Dépublier' : 'Publier'}
                    </button>
                  </form>

                  <form action={deleteCompetitionAction}>
                    <input type="hidden" name="locale" value={locale} />
                    <input type="hidden" name="id" value={comp.id} />
                    <button
                      type="submit"
                      className="rounded-lg border border-red-900/60 bg-red-950/40 px-3 py-1.5 text-xs font-medium text-red-300 hover:bg-red-950/70"
                    >
                      Supprimer
                    </button>
                  </form>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default function AdminCompetitionsPage({
  params,
}: AdminCompetitionsPageProps) {
  return (
    <Suspense
      fallback={
        <div className="rounded-2xl border border-neutral-800 bg-neutral-900/60 p-6 text-sm text-neutral-400">
          Chargement des compétitions...
        </div>
      }
    >
      <AdminCompetitionsContent params={params} />
    </Suspense>
  );
}