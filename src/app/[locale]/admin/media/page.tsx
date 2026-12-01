import { Suspense } from 'react';
import { cacheLife } from 'next/cache';
import { requireRole } from '@/features/auth/rbac';
import { db } from '@/prisma/db';
import { MediaAssetCreateForm } from '@/features/admin/MediaAssetCreateForm';

interface AdminMediaPageProps {
  params: Promise<{ locale: string }>;
}

async function loadAdminMediaData() {
  'use cache';
  cacheLife('minutes');

  const ormPublic = (db as any)?.orm?.public;
  const [competitions, mediaAssets] = await Promise.all([
    ormPublic?.Competition?.all ? ormPublic.Competition.all() : [],
    ormPublic?.MediaAsset?.all ? ormPublic.MediaAsset.all() : [],
  ]);

  const compOptions = (Array.isArray(competitions) ? competitions : []).map(
    (c: any) => ({
      id: Number(c.id),
      title: String(c.title ?? `Compétition #${c.id}`),
    })
  );

  const mediaList = (Array.isArray(mediaAssets) ? mediaAssets : [])
    .slice(-10)
    .map((m: any) => ({
      id: Number(m.id),
      streamKey: String(m.streamKey ?? ''),
      type: String(m.type ?? ''),
      accessTier: String(m.accessTier ?? ''),
    }));

  return { compOptions, mediaList };
}

async function AdminMediaContent({ params }: AdminMediaPageProps) {
  const { locale } = await params;
  await requireRole(['ADMIN'], `/${locale}`, `/${locale}/login`);

  const { compOptions, mediaList } = await loadAdminMediaData();

  return (
    <div className="space-y-8">
      <header className="rounded-2xl border border-neutral-800 bg-neutral-900/70 p-6">
        <h1 className="text-2xl font-bold text-white">Médias &amp; Traductions</h1>
        <p className="mt-1 text-sm text-neutral-400">
          Création de contenus multimédias multilingues (FR / EN / ES) et gestion des paliers d&apos;accès.
        </p>
      </header>

      <MediaAssetCreateForm locale={locale} competitions={compOptions} />

      <section className="rounded-2xl border border-neutral-800 bg-neutral-900/60 p-6">
        <h2 className="text-base font-semibold text-white">
          Médias enregistrés ({mediaList.length})
        </h2>
        {mediaList.length === 0 ? (
          <p className="mt-2 text-sm text-neutral-400">Aucun média enregistré.</p>
        ) : (
          <ul className="mt-4 divide-y divide-neutral-800 text-sm text-neutral-200">
            {mediaList.map((m) => (
              <li key={m.id} className="flex items-center justify-between py-2.5">
                <span>
                  Média #{m.id} · {m.streamKey}
                </span>
                <span className="text-xs text-neutral-400">
                  {m.type} · {m.accessTier}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export default function AdminMediaPage({ params }: AdminMediaPageProps) {
  return (
    <Suspense
      fallback={
        <div className="rounded-2xl border border-neutral-800 bg-neutral-900/60 p-6 text-sm text-neutral-400">
          Chargement des médias et traductions...
        </div>
      }
    >
      <AdminMediaContent params={params} />
    </Suspense>
  );
}