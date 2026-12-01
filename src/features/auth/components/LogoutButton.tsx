import { logoutAction } from '../actions';

interface LogoutButtonProps {
  locale: string;
  label?: string;
}

export function LogoutButton({
  locale,
  label = 'Se déconnecter',
}: LogoutButtonProps) {
  return (
    <form action={logoutAction}>
      <input type="hidden" name="locale" value={locale} />
      <button
        type="submit"
        className="w-full rounded-lg border border-red-900/70 bg-red-950/40 px-3 py-2 text-xs font-medium text-red-200 transition hover:bg-red-900/50"
      >
        {label}
      </button>
    </form>
  );
}