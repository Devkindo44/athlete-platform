// src/app/[locale]/layout.tsx
import { ReactNode, Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { auth } from "@/features/auth/auth";
import { HeaderSessionNav } from "@/features/auth/components/HeaderSessionNav";

interface LocaleLayoutProps {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}

async function SessionControls({ locale }: { locale: string }) {
  await connection();
  const session = await auth();
  const isAuthenticated = Boolean(session?.user);
  const isAdmin = session?.user?.role === "ADMIN";
  const userLabel = session?.user?.name ?? session?.user?.email ?? null;

  return (
    <HeaderSessionNav
      locale={locale}
      isAuthenticated={isAuthenticated}
      userLabel={userLabel}
      isAdmin={isAdmin}
    />
  );
}

async function LocalizedHeader({
  localePromise,
}: {
  localePromise: Promise<{ locale: string }>;
}) {
  const { locale } = await localePromise;

  return (
    <header className="sticky top-0 z-30 border-b border-neutral-800 bg-neutral-950/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3">
        <nav
          aria-label="Navigation principale"
          className="flex flex-wrap items-center gap-4 text-sm"
        >
          <Link
            href={`/${locale}`}
            className="font-bold text-white transition hover:text-amber-300"
          >
            Athlete Platform
          </Link>
          <Link
            href={`/${locale}/competitions`}
            className="text-neutral-300 transition hover:text-white"
          >
            Compétitions
          </Link>
          <Link
            href={`/${locale}/dashboard`}
            className="text-neutral-300 transition hover:text-white"
          >
            Dashboard
          </Link>
          <Link
            href={`/${locale}/support`}
            className="text-neutral-300 transition hover:text-white"
          >
            Support
          </Link>
        </nav>

        <Suspense fallback={<div className="h-7 w-24 rounded-lg bg-neutral-900" />}>
          <SessionControls locale={locale} />
        </Suspense>
      </div>
    </header>
  );
}

export default function LocaleLayout({ children, params }: LocaleLayoutProps) {
  return (
    <>
      <Suspense fallback={<header className="h-14 border-b border-neutral-800 bg-neutral-950" />}>
        <LocalizedHeader localePromise={params} />
      </Suspense>
      <main className="flex-1">{children}</main>
    </>
  );
}