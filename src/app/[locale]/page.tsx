import { Suspense } from "react";
import Link from "next/link";
import { getDictionary, resolveLocale } from "@/features/i18n/dictionaries";

async function LocaleHomeContent({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = resolveLocale(rawLocale);
  const dict = getDictionary(locale);

  return (
    <main className="mx-auto max-w-4xl space-y-6 p-6">
      <h1 className="text-2xl font-bold">{dict.nav.dashboard}</h1>
      <p className="text-sm text-neutral-600">{dict.donations.subtitle}</p>
      <div className="flex flex-wrap gap-3">
        <Link
          href={`/${locale}/competitions`}
          className="rounded border px-4 py-2 text-sm font-medium"
        >
          {dict.nav.competitions}
        </Link>
        <Link
          href={`/${locale}/admin`}
          className="rounded border px-4 py-2 text-sm font-medium"
        >
          {dict.nav.coachZone}
        </Link>
      </div>
    </main>
  );
}

export default function LocaleHomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  return (
    <Suspense fallback={<div className="p-6">Chargement…</div>}>
      <LocaleHomeContent params={params} />
    </Suspense>
  );
}