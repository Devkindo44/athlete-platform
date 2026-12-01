'use client';

import { useActionState } from 'react';
import { loginAction, type LoginActionState } from '../actions';

interface LoginFormProps {
  locale: string;
  redirectTo?: string;
  labels: {
    email: string;
    password: string;
    submit: string;
    submitting: string;
  };
}

const initialState: LoginActionState = {};

export function LoginForm({ locale, redirectTo, labels }: LoginFormProps) {
  const [state, formAction, isPending] = useActionState(loginAction, initialState);

  return (
    <form action={formAction} className="mt-6 space-y-4">
      <input type="hidden" name="locale" value={locale} />
      <input
        type="hidden"
        name="redirectTo"
        value={redirectTo || `/${locale}/admin`}
      />

      {state.error ? (
        <div
          role="alert"
          className="rounded-lg border border-red-800 bg-red-950/70 px-3 py-2 text-sm text-red-200"
        >
          {state.error}
        </div>
      ) : null}

      <div>
        <label
          htmlFor="email"
          className="block text-sm font-medium text-neutral-300"
        >
          {labels.email}
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="athlete@test.com"
          className="mt-1 w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
        />
      </div>

      <div>
        <label
          htmlFor="password"
          className="block text-sm font-medium text-neutral-300"
        >
          {labels.password}
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className="mt-1 w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
        />
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="w-full rounded-lg bg-amber-400 px-4 py-2.5 text-sm font-semibold text-neutral-950 transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending ? labels.submitting : labels.submit}
      </button>
    </form>
  );
}