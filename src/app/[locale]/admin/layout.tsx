import { ReactNode, Suspense } from 'react';
import Link from 'next/link';
import { requireRole } from '@/features/auth/rbac';
import { LogoutButton } from '@/features/auth/components/LogoutButton';
import { connection } from 'next/server';
export const instant = false

interface AdminLayoutProps {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}

const NAV_ITEMS = [
  { href: '', label: 'Vue d’ensemble & KPIs' },
  { href: '/competitions', label: 'Compétitions' },
  { href: '/media', label: 'Médias & Traductions' },
  { href: '/subscriptions', label: 'Abonnements' },
  { href: '/donations', label: 'Dons' },
  { href: '/moderation', label: 'Modération' },
];

export default async function AdminLayout({
  children,
  params,
}: AdminLayoutProps) {
  await connection();
  const { locale } = await params;
  const session = await requireRole(['ADMIN'], `/${locale}`, `/${locale}/login`);

  const role = session.user.role ?? 'ADMIN';
  const displayName = session.user.name ?? session.user.email ?? 'Administrateur';

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-8 lg:flex-row">
        <aside className="w-full shrink-0 lg:w-64">
          <div className="rounded-2xl border border-neutral-800 bg-neutral-900/80 p-5">
            <div className="mb-6 border-b border-neutral-800 pb-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-amber-400">
                Back-Office Admin
              </p>
              <h1 className="mt-1 text-lg font-bold text-white">
                Gestion Plateforme
              </h1>
              <p className="mt-1 truncate text-xs text-neutral-400">
                {displayName} · <span className="font-medium text-amber-300">{role}</span>
              </p>
            </div>

            <nav aria-label="Navigation administration" className="flex flex-col gap-1.5">
              {NAV_ITEMS.map((item) => (
                <Link
                  key={item.href}
                  href={`/${locale}/admin${item.href}`}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-neutral-300 transition hover:bg-neutral-800 hover:text-white"
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            <div className="mt-6 space-y-2 border-t border-neutral-800 pt-4">
              <Link
                href={`/${locale}/competitions`}
                className="block rounded-lg border border-neutral-700 px-3 py-2 text-center text-xs font-medium text-neutral-300 transition hover:border-neutral-500 hover:text-white"
              >
                ← Retour au site public
              </Link>
              <LogoutButton locale={locale} />
            </div>
          </div>
        </aside>

        <main className="min-w-0 flex-1">
          <Suspense
            fallback={
              <div className="rounded-2xl border border-neutral-800 bg-neutral-900/50 p-8 text-sm text-neutral-400">
                Chargement des données d’administration...
              </div>
            }
          >
            {children}
          </Suspense>
        </main>
      </div>
    </div>
  );
}