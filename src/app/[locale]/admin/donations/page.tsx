import { Suspense } from 'react';
import { connection } from 'next/server';
import { getAdminDonationsSummary } from '@/features/admin/operations-queries';
import { updateDonationStatusAction } from '@/features/admin/operations-actions';

interface AdminDonationsPageProps {
  params: Promise<{ locale: string }>;

}

function formatAmount(amountCents: number, currency: string, locale: string) {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: currency || 'EUR',
  }).format(amountCents / 100);
}

async function AdminDonationsContent({
  params,
}: AdminDonationsPageProps) {
  await connection();
  const { locale } = await params;
  const { donations, totalAmountCents, succeededCount } =
    await getAdminDonationsSummary(locale);

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-neutral-800 bg-neutral-900/70 p-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Suivi des dons</h1>
          <p className="mt-1 text-sm text-neutral-400">
            Historique des contributions et suivi des paiements validés.
          </p>
        </div>
        <div className="flex gap-6 text-right">
          <div>
            <p className="text-xs text-neutral-400">Dons confirmés</p>
            <p className="text-xl font-bold text-white">{succeededCount}</p>
          </div>
          <div>
            <p className="text-xs text-neutral-400">Total collecté</p>
            <p className="text-xl font-bold text-amber-400">
              {formatAmount(totalAmountCents, 'EUR', locale)}
            </p>
          </div>
        </div>
      </header>

      <section className="rounded-2xl border border-neutral-800 bg-neutral-900/60 p-6">
        {donations.length === 0 ? (
          <p className="text-sm text-neutral-400">Aucun don enregistré pour le moment.</p>
        ) : (
          <div className="divide-y divide-neutral-800">
            {donations.map((don) => {
              const donorLabel = don.isAnonymous
                ? 'Donateur anonyme'
                : don.donorName || don.donorEmail || `Don #${don.id}`;

              return (
                <div
                  key={don.id}
                  className="flex flex-col justify-between gap-4 py-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <p className="text-sm font-semibold text-white">
                      {formatAmount(don.amountCents, don.currency, locale)} ·{' '}
                      <span className="font-normal text-neutral-300">{donorLabel}</span>
                    </p>
                    <p className="mt-1 text-xs text-neutral-400">
                      {don.createdAt.toLocaleDateString(locale)} · Statut : {don.status}
                    </p>
                  </div>

                  <form
                    action={updateDonationStatusAction}
                    className="flex items-center gap-2"
                  >
                    <input type="hidden" name="locale" value={locale} />
                    <input type="hidden" name="donationId" value={don.id} />
                    <select
                      name="status"
                      defaultValue={don.status}
                      className="rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-1.5 text-xs text-white"
                    >
                      <option value="PENDING">PENDING</option>
                      <option value="SUCCEEDED">SUCCEEDED</option>
                      <option value="REFUNDED">REFUNDED</option>
                    </select>
                    <button
                      type="submit"
                      className="rounded-lg bg-neutral-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-neutral-700"
                    >
                      Enregistrer
                    </button>
                  </form>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default function AdminDonationsPage({
  params,
}: AdminDonationsPageProps) {
  return (
    <Suspense
      fallback={
        <div className="rounded-2xl border border-neutral-800 bg-neutral-900/60 p-6 text-sm text-neutral-400">
          Chargement du suivi des dons...
        </div>
      }
    >
      <AdminDonationsContent params={params} />
    </Suspense>
  );
}