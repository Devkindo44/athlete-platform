import { Suspense } from 'react';
import { connection } from 'next/server';
import { getAdminSubscriptionsList } from '@/features/admin/operations-queries';
import { updateSubscriptionAction } from '@/features/admin/operations-actions';

interface AdminSubscriptionsPageProps {
  params: Promise<{ locale: string }>;
}

async function AdminSubscriptionsContent({
  params,
}: AdminSubscriptionsPageProps) {
  await connection();
  const { locale } = await params;
  const subscriptions = await getAdminSubscriptionsList(locale);

  const activeCount = subscriptions.filter((s) => s.status === 'ACTIVE').length;
  const premiumCount = subscriptions.filter((s) => s.tier === 'PREMIUM').length;

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-neutral-800 bg-neutral-900/70 p-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Abonnements membres</h1>
          <p className="mt-1 text-sm text-neutral-400">
            Suivi des paliers (`FREE`, `GOLD`, `PREMIUM`) et des statuts d’abonnement.
          </p>
        </div>
        <div className="flex gap-4 text-right">
          <div>
            <p className="text-xs text-neutral-400">Actifs</p>
            <p className="text-xl font-bold text-emerald-400">{activeCount}</p>
          </div>
          <div>
            <p className="text-xs text-neutral-400">Premium</p>
            <p className="text-xl font-bold text-amber-400">{premiumCount}</p>
          </div>
        </div>
      </header>

      <section className="rounded-2xl border border-neutral-800 bg-neutral-900/60 p-6">
        {subscriptions.length === 0 ? (
          <p className="text-sm text-neutral-400">Aucun abonnement enregistré.</p>
        ) : (
          <div className="divide-y divide-neutral-800">
            {subscriptions.map((sub) => (
              <div
                key={sub.id}
                className="flex flex-col justify-between gap-4 py-4 lg:flex-row lg:items-center"
              >
                <div>
                  <p className="text-sm font-semibold text-white">
                    {sub.userName ?? `Utilisateur #${sub.userId}`}{' '}
                    <span className="text-xs font-normal text-neutral-400">
                      ({sub.userEmail ?? `ID ${sub.userId}`})
                    </span>
                  </p>
                  <p className="mt-1 text-xs text-neutral-400">
                    Abonnement #{sub.id} · Mis à jour le{' '}
                    {sub.updatedAt.toLocaleDateString(locale)}
                    {sub.stripeSubscriptionId
                      ? ` · Stripe : ${sub.stripeSubscriptionId}`
                      : ''}
                  </p>
                </div>

                <form
                  action={updateSubscriptionAction}
                  className="flex flex-wrap items-center gap-2"
                >
                  <input type="hidden" name="locale" value={locale} />
                  <input type="hidden" name="subscriptionId" value={sub.id} />

                  <select
                    name="tier"
                    defaultValue={sub.tier}
                    aria-label="Palier d'abonnement"
                    className="rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-1.5 text-xs font-medium text-white"
                  >
                    <option value="FREE">FREE</option>
                    <option value="GOLD">GOLD</option>
                    <option value="PREMIUM">PREMIUM</option>
                  </select>

                  <select
                    name="status"
                    defaultValue={sub.status}
                    aria-label="Statut d'abonnement"
                    className="rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-1.5 text-xs font-medium text-white"
                  >
                    <option value="ACTIVE">ACTIVE</option>
                    <option value="PAST_DUE">PAST_DUE</option>
                    <option value="CANCELED">CANCELED</option>
                    <option value="INACTIVE">INACTIVE</option>
                  </select>

                  <button
                    type="submit"
                    className="rounded-lg bg-amber-400 px-3.5 py-1.5 text-xs font-semibold text-neutral-950 transition hover:bg-amber-300"
                  >
                    Mettre à jour
                  </button>
                </form>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default function AdminSubscriptionsPage({
  params,
}: AdminSubscriptionsPageProps) {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-neutral-400">Chargement…</div>}>
      <AdminSubscriptionsContent params={params} />
    </Suspense>
  );
}