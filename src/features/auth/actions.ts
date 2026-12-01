'use server';

import { AuthError } from 'next-auth';
import { redirect } from 'next/navigation';
import { signIn, signOut } from './auth';

export interface LoginActionState {
  error?: string;
}

export async function loginAction(
  _prevState: LoginActionState,
  formData: FormData
): Promise<LoginActionState> {
  const email = String(formData.get('email') ?? '').trim().toLowerCase();
  const password = String(formData.get('password') ?? '');
  const locale = String(formData.get('locale') ?? 'fr');
  const rawRedirect = String(formData.get('redirectTo') ?? '');

  const safeRedirectTo =
    rawRedirect.startsWith('/') && !rawRedirect.startsWith('//')
      ? rawRedirect
      : `/${locale}/admin`;

  try {
    await signIn('credentials', {
      email,
      password,
      redirectTo: safeRedirectTo,
    });
  } catch (error) {
    if (error instanceof AuthError) {
      if (error.type === 'CredentialsSignin') {
        return { error: 'Identifiants invalides. Vérifiez votre email ou mot de passe.' };
      }
      return { error: 'Impossible d’ouvrir la session pour le moment.' };
    }
    // NextAuth lève une erreur interne NEXT_REDIRECT lors d'une redirection réussie
    throw error;
  }

  redirect(safeRedirectTo);
}

export async function logoutAction(formData?: FormData) {
  const locale = String(formData?.get('locale') ?? 'fr');
  await signOut({ redirectTo: `/${locale}/login` });
}