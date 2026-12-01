import Link from 'next/link';
import { connection } from 'next/server';
import { db } from '@/prisma/db';
import { getMyAthleteProfiles } from '@/features/athlete-profile/queries';
import { SubscriptionPlans } from '@/features/billing/components/subscription-plans';

export const instant = false;

interface LocaleSupportPageProps {
  params: Promise<{ locale: string }>;
}

export default async function LocaleSupportPage({
  params,
}: LocaleSupportPageProps) {
  await connection();
  const { locale } = await params;

  const ormPublic = (db as any)?.orm?.public;

  let publishedCompetitions: any[] = [];
  try {
    const rows = await ormPublic?.Competition?.all();
    publishedCompetitions = Array.isArray(rows)
      ? rows.filter((c) => Boolean(c?.isPublished)).slice(0, 3)
      : [];
  } catch {
    publishedCompetitions = [];
  }

  let featuredProfiles: any[] = [];
  try {
    const profiles = await getMyAthleteProfiles();
    featuredProfiles = Array.isArray(profiles) ? profiles.slice(0, 2) : [];
  } catch {
    featuredProfiles = [];
  }

  return (
    <main className="mx-auto max-w-6xl space-y-10 p-8">
      {/* Hero / Vitrine soutien */}
      <section className="rounded-2xl border border-neutral-800 bg-neutral-900/70 p-8 space-y-4">
        <span className="inline-block rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-300">
          Soutien &amp; Communauté
        </span>
        <h1 className="text-3xl font-bold tracking-tight text-white">
          Soutenez la performance, la préparation et chaque étape en compétition
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-neutral-300">
          Chaque don ponctuel et chaque abonnement contribuent directement aux
          frais de déplacement, à la préparation physique, au matériel et au
          suivi des compétitions.
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <Link
            href="/soutenir"
            className="rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-black hover:bg-neutral-200"
          >
            Faire un don ponctuel
          </Link>
          <a
            href="#abonnements"
            className="rounded-lg border border-neutral-700 bg-neutral-800/80 px-5 py-2.5 text-sm font-medium text-white hover:border-neutral-500"
          >
            Découvrir les abonnements
          </a>
          <Link
            href={`/${locale}/dashboard`}
            className="rounded-lg border border-neutral-800 px-4 py-2.5 text-sm font-medium text-neutral-300 hover:border-neutral-600 hover:text-white"
          >
            Mon tableau de bord →
          </Link>
        </div>
      </section>

      {/* Piliers d'impact */}
      <section className="grid gap-6 md:grid-cols-3">
        <article className="rounded-xl border border-neutral-800 bg-neutral-900/50 p-6 space-y-2">
          <h2 className="text-base font-semibold text-white">
            Préparation &amp; entraînement
          </h2>
          <p className="text-sm text-neutral-400">
            Accompagnement physique, stages et suivi régulier pour aborder les
            échéances dans les meilleures conditions.
          </p>
        </article>

        <article className="rounded-xl border border-neutral-800 bg-neutral-900/50 p-6 space-y-2">
          <h2 className="text-base font-semibold text-white">
            Déplacements &amp; compétitions
          </h2>
          <p className="text-sm text-neutral-400">
            Transport, hébergement et inscriptions aux compétitions inscrites au
            calendrier officiel.
          </p>
        </article>

        <article className="rounded-xl border border-neutral-800 bg-neutral-900/50 p-6 space-y-2">
          <h2 className="text-base font-semibold text-white">
            Transparence &amp; suivi
          </h2>
          <p className="text-sm text-neutral-400">
            Suivez l&apos;actualité des compétitions, les résultats et l&apos;état
            de votre abonnement depuis votre espace dédié.
          </p>
        </article>
      </section>

      {/* Bloc Don ponctuel mis en avant */}
      <section className="flex flex-col justify-between gap-6 rounded-2xl border border-neutral-800 bg-neutral-900/60 p-6 md:flex-row md:items-center">
        <div className="space-y-1.5">
          <h2 className="text-xl font-bold text-white">
            Envie d&apos;apporter un coup de pouce ponctuel ?
          </h2>
          <p className="text-sm text-neutral-400">
            Accédez directement à la page de don pour soutenir une étape ou un
            objectif précis.
          </p>
        </div>
        <Link
          href="/soutenir"
          className="shrink-0 rounded-lg bg-amber-400 px-5 py-2.5 text-sm font-semibold text-neutral-950 hover:bg-amber-300"
        >
          Accéder aux dons
        </Link>
      </section>

      {/* Bloc Abonnements */}
      <section id="abonnements" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-white">
              Formules d&apos;abonnement
            </h2>
            <p className="mt-1 text-sm text-neutral-400">
              Choisissez un niveau d&apos;abonnement pour soutenir la démarche
              sur la durée.
            </p>
          </div>
          <Link
            href={`/${locale}/dashboard`}
            className="text-sm underline text-neutral-300 hover:text-white"
          >
            Gérer mon abonnement actuel
          </Link>
        </div>

        <div className="rounded-2xl border border-neutral-800 bg-neutral-900/50 p-6">
          <SubscriptionPlans
            currentTier="FREE"
            currentStatus={null}
            hasStripeCustomer={false}
          />
        </div>
      </section>

      {/* Aperçu disciplines & prochaines compétitions */}
      {(featuredProfiles.length > 0 || publishedCompetitions.length > 0) && (
        <section className="grid gap-6 md:grid-cols-2">
          {featuredProfiles.length > 0 && (
            <div className="rounded-2xl border border-neutral-800 bg-neutral-900/50 p-6 space-y-3">
              <h2 className="text-base font-semibold text-white">
                Disciplines suivies
              </h2>
              <ul className="divide-y divide-neutral-800 text-sm">
                {featuredProfiles.map((p) => (
                  <li key={p.id} className="py-2.5">
                    <p className="font-medium text-white">{p.sport}</p>
                    {p.goal && (
                      <p className="text-xs text-neutral-400">
                        Objectif : {p.goal}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {publishedCompetitions.length > 0 && (
            <div className="rounded-2xl border border-neutral-800 bg-neutral-900/50 p-6 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-white">
                  Prochaines compétitions
                </h2>
                <Link
                  href={`/${locale}/competitions`}
                  className="text-xs underline text-neutral-300 hover:text-white"
                >
                  Calendrier complet
                </Link>
              </div>
              <ul className="divide-y divide-neutral-800 text-sm">
                {publishedCompetitions.map((comp) => (
                  <li
                    key={comp.id}
                    className="flex items-center justify-between gap-2 py-2.5"
                  >
                    <span className="font-medium text-white">{comp.title}</span>
                    <span className="text-xs text-neutral-400">
                      {new Date(comp.eventDate).toLocaleDateString(locale)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}
    </main>
  );
}