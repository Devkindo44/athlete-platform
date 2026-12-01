import { Suspense } from "react";
import { connection } from "next/server";
import { auth } from "@/features/auth/auth";
import { resolveLocale } from "@/features/i18n/dictionaries";
import { LoginForm } from "@/features/auth/components/LoginForm";

interface LocalizedLoginPageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ redirectTo?: string }>;
}

function getLoginLabels(locale: "fr" | "en" | "es") {
  if (locale === "en") {
    return {
      email: "Email",
      password: "Password",
      submit: "Sign in",
      submitting: "Signing in…",
    };
  }
  if (locale === "es") {
    return {
      email: "Correo electrónico",
      password: "Contraseña",
      submit: "Iniciar sesión",
      submitting: "Iniciando sesión…",
    };
  }
  return {
    email: "Adresse e-mail",
    password: "Mot de passe",
    submit: "Se connecter",
    submitting: "Connexion en cours…",
  };
}

async function LocalizedLoginContent({
  params,
  searchParams,
}: LocalizedLoginPageProps) {
  await connection();
  const { locale: rawLocale } = await params;
  const { redirectTo } = await searchParams;
  const locale = resolveLocale(rawLocale);
  const session = await auth();
  const labels = getLoginLabels(locale);

  return (
    <main className="mx-auto max-w-md space-y-6 p-6">
      {session?.user?.email ? (
        <p className="text-sm text-neutral-400">
          Connecté en tant que {session.user.email}
        </p>
      ) : null}
      <LoginForm
        locale={locale}
        redirectTo={redirectTo}
        labels={labels}
      />
    </main>
  );
}

export default function LocalizedLoginPage(props: LocalizedLoginPageProps) {
  return (
    <Suspense fallback={<div className="p-6">Chargement de la connexion…</div>}>
      <LocalizedLoginContent {...props} />
    </Suspense>
  );
}