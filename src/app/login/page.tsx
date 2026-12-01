import { redirect } from "next/navigation";
import { signIn } from "@/features/auth/auth";

export default function LoginPage() {
  async function handleLogin(formData: FormData) {
    "use server";
    const email = String(formData.get("email") ?? "");
    const password = String(formData.get("password") ?? "");
    const redirectTo = String(formData.get("redirectTo") ?? "/fr/admin");

    await signIn("credentials", {
      email,
      password,
      redirectTo,
    });
    redirect(redirectTo);
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4">
      <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-6 text-neutral-100">
        <h1 className="text-xl font-bold">Connexion</h1>
        <p className="mt-1 text-sm text-neutral-400">
          Connectez-vous avec votre compte (ex. <code>athlete@test.com</code>).
        </p>

        <form action={handleLogin} className="mt-6 space-y-4">
          <input type="hidden" name="redirectTo" value="/fr/admin" />

          <div>
            <label className="block text-sm font-medium text-neutral-300">
              Email
            </label>
            <input
              type="email"
              name="email"
              required
              defaultValue="athlete@test.com"
              className="mt-1 w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-neutral-300">
              Mot de passe
            </label>
            <input
              type="password"
              name="password"
              required
              className="mt-1 w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-amber-400 px-4 py-2 text-sm font-semibold text-neutral-950 hover:bg-amber-300"
          >
            Se connecter
          </button>
        </form>
      </div>
    </main>
  );
}