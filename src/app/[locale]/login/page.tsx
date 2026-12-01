import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import Link from 'next/link';
import { auth } from '@/features/auth/auth';
import { LoginForm } from '@/features/auth/components/LoginForm';

interface LocalizedLoginPageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ redirectTo?: string }>;
}

const COPY: Record<
  string,
  {
    title: string;
    subtitle: string;
    email: string;
    password: string;
    submit: string;
    submitting: string;
    backHome: string;
  }
> = {
  fr: {
    title: 'Connexion',
    subtitle: 'Accédez à votre espace membre ou au back-office administrateur.',
    email: 'Adresse e-mail',
    password: 'Mot de passe',
    submit: 'Se connecter',
    submitting: 'Connexion en cours...',
    backHome: '← Retour aux compétitions',
  },
  en: {
    title: 'Sign in',
    subtitle: 'Access your member dashboard or the admin back-office.',
    email: 'Email address',
    password: 'Password',
    submit: 'Sign in',
    submitting: 'Signing in...',
    backHome: '← Back to competitions',
  },
  es: {
    title: 'Iniciar sesión',
    subtitle: 'Accede a tu panel de miembro o al panel de administración.',
    email: 'Correo electrónico',
    password: 'Contraseña',
    submit: 'Entrar',
    submitting: 'Iniciando sesión...',
    backHome: '← Volver a competiciones',
  },
};

export default async function LocalizedLoginPage({
  params,
  searchParams,
}: LocalizedLoginPageProps) {
  await connection();
  const { locale } = await params;
  const { redirectTo } = await searchParams;
  const session = await auth();

  if (session?.user) {
    const defaultTarget =
      session.user.role === 'ADMIN' ? `/${locale}/admin` : `/${locale}/dashboard`;
    redirect(redirectTo || defaultTarget);
  }

  const t = COPY[locale] ?? COPY.fr;

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-12">
      <div className="rounded-2xl border border-neutral-800 bg-neutral-900/90 p-6 text-neutral-100 shadow-xl">
        <p className="text-xs font-semibold uppercase tracking-wider text-amber-400">
          Athlete Platform
        </p>
        <h1 className="mt-1 text-2xl font-bold text-white">{t.title}</h1>
        <p className="mt-1 text-sm text-neutral-400">{t.subtitle}</p>

        <LoginForm
          locale={locale}
          redirectTo={redirectTo}
          labels={{
            email: t.email,
            password: t.password,
            submit: t.submit,
            submitting: t.submitting,
          }}
        />

        <div className="mt-6 border-t border-neutral-800 pt-4 text-center">
          <Link
            href={`/${locale}/competitions`}
            className="text-xs text-neutral-400 transition hover:text-white"
          >
            {t.backHome}
          </Link>
        </div>
      </div>
    </main>
  );
}