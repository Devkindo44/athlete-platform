'use client';

import { useActionState } from 'react';
import {
  upsertCompetitionAction,
  type AdminActionState,
} from '@/features/admin/actions';

interface CompetitionFormProps {
  locale: string;
}

const INITIAL_STATE: AdminActionState = { ok: false };

export function CompetitionForm({ locale }: CompetitionFormProps) {
  const [state, formAction, isPending] = useActionState(
    upsertCompetitionAction,
    INITIAL_STATE
  );

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="locale" value={locale} />

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="title" className="block text-xs font-medium text-neutral-300">
            Titre *
          </label>
          <input
            id="title"
            name="title"
            type="text"
            required
            placeholder="Meeting d'Athlétisme de Paris"
            className="mt-1 w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white"
          />
        </div>

        <div>
          <label htmlFor="slug" className="block text-xs font-medium text-neutral-300">
            Slug (optionnel)
          </label>
          <input
            id="slug"
            name="slug"
            type="text"
            placeholder="meeting-athletisme-paris"
            className="mt-1 w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white"
          />
        </div>

        <div>
          <label htmlFor="sport" className="block text-xs font-medium text-neutral-300">
            Discipline
          </label>
          <input
            id="sport"
            name="sport"
            type="text"
            defaultValue="Athlétisme"
            className="mt-1 w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white"
          />
        </div>

        <div>
          <label htmlFor="eventDate" className="block text-xs font-medium text-neutral-300">
            Date *
          </label>
          <input
            id="eventDate"
            name="eventDate"
            type="date"
            required
            className="mt-1 w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white"
          />
        </div>

        <div>
          <label htmlFor="location" className="block text-xs font-medium text-neutral-300">
            Ville / Lieu *
          </label>
          <input
            id="location"
            name="location"
            type="text"
            required
            placeholder="Paris"
            className="mt-1 w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white"
          />
        </div>

        <div>
          <label htmlFor="country" className="block text-xs font-medium text-neutral-300">
            Pays *
          </label>
          <input
            id="country"
            name="country"
            type="text"
            required
            placeholder="France"
            className="mt-1 w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white"
          />
        </div>

        <div>
          <label htmlFor="accessTier" className="block text-xs font-medium text-neutral-300">
            Palier d’accès
          </label>
          <select
            id="accessTier"
            name="accessTier"
            defaultValue="PUBLIC"
            className="mt-1 w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white"
          >
            <option value="PUBLIC">PUBLIC</option>
            <option value="GOLD">GOLD</option>
            <option value="PREMIUM">PREMIUM</option>
          </select>
        </div>

        <div>
          <label htmlFor="resultSummary" className="block text-xs font-medium text-neutral-300">
            Résumé / Résultats
          </label>
          <input
            id="resultSummary"
            name="resultSummary"
            type="text"
            className="mt-1 w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white"
          />
        </div>

        <div>
          <label htmlFor="externalUrl" className="block text-xs font-medium text-neutral-300">
            Lien externe (optionnel)
          </label>
          <input
            id="externalUrl"
            name="externalUrl"
            type="url"
            placeholder="https://..."
            className="mt-1 w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white"
          />
        </div>

        <div>
          <label htmlFor="streamUrl" className="block text-xs font-medium text-neutral-300">
            Lien direct / stream (optionnel)
          </label>
          <input
            id="streamUrl"
            name="streamUrl"
            type="url"
            placeholder="https://..."
            className="mt-1 w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white"
          />
        </div>
      </div>

      <label className="flex items-center gap-2 text-xs text-neutral-300">
        <input
          type="checkbox"
          name="isPublished"
          defaultChecked
          className="rounded border-neutral-700 bg-neutral-950"
        />
        Publier immédiatement sur le calendrier
      </label>

      {state.error ? (
        <p className="text-xs font-medium text-red-400">{state.error}</p>
      ) : null}
      {state.ok && state.message ? (
        <p className="text-xs font-medium text-emerald-400">{state.message}</p>
      ) : null}

      <button
        type="submit"
        disabled={isPending}
        className="rounded-lg bg-amber-400 px-4 py-2 text-sm font-semibold text-neutral-950 transition hover:bg-amber-300 disabled:opacity-50"
      >
        {isPending ? 'Enregistrement...' : 'Enregistrer la compétition'}
      </button>
    </form>
  );
}