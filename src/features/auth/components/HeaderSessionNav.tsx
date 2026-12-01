import Link from 'next/link';
import { logoutAction } from '../actions';

interface HeaderSessionNavProps {
  locale: string;
  isAuthenticated: boolean;
  userLabel?: string | null;
  isAdmin: boolean;
}

const LABELS: Record<
  string,
  {
    login: string;
    logout: string;
    admin: string;
  }
> = {
  fr: {
    login: 'Connexion',
    logout: 'Déconnexion',
    admin: 'Admin',
  },
  en: {
    login: 'Sign in',
    logout: 'Sign out',
    admin: 'Admin',
  },
  es: {
    login: 'Iniciar sesión',
    logout: 'Cerrar sesión',
    admin: 'Admin',
  },
};

export function HeaderSessionNav({
  locale,
  isAuthenticated,
  userLabel,
  isAdmin,
}: HeaderSessionNavProps) {
  const t = LABELS[locale] ?? LABELS.fr;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {isAdmin ? (
        <Link
          href={`/${locale}/admin`}
          className="rounded-lg bg-amber-400 px-3 py-1.5 text-xs font-semibold text-neutral-950 transition hover:bg-amber-300"
        >
          {t.admin}
        </Link>
      ) : null}

      {isAuthenticated ? (
        <>
          {userLabel ? (
            <span className="hidden text-xs text-neutral-400 md:inline">
              {userLabel}
            </span>
          ) : null}

          <form action={logoutAction}>
            <input type="hidden" name="locale" value={locale} />
            <button
              type="submit"
              className="rounded-lg border border-neutral-700 bg-neutral-900 px-3 py-1.5 text-xs font-medium text-neutral-200 transition hover:border-neutral-500 hover:text-white"
            >
              {t.logout}
            </button>
          </form>
        </>
      ) : (
        <Link
          href={`/${locale}/login`}
          className="rounded-lg border border-neutral-700 bg-neutral-900 px-3 py-1.5 text-xs font-medium text-neutral-200 transition hover:border-amber-400/60 hover:text-white"
        >
          {t.login}
        </Link>
      )}
    </div>
  );
}