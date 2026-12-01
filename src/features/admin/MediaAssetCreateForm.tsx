'use client';

import { useActionState } from 'react';
import { createMediaAssetAction, type AdminActionState } from './actions';

const initialState: AdminActionState = { ok: false };

interface MediaAssetCreateFormProps {
  locale: string;
  competitions: Array<{ id: number; title: string }>;
}

export function MediaAssetCreateForm({
  locale,
  competitions,
}: MediaAssetCreateFormProps) {
  const [state, formAction, isPending] = useActionState(
    createMediaAssetAction,
    initialState
  );

  return (
    <form
      action={formAction}
      className="space-y-4 rounded-2xl border border-neutral-800 bg-neutral-900/60 p-6"
    >
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="isPublished" value="true" />
      <input type="hidden" name="durationSec" value="120" />
      <input type="hidden" name="playbackUrl" value="https://example.com/stream.mp4" />

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label
            htmlFor="type"
            className="block text-xs font-medium text-neutral-300"
          >
            Type de média
          </label>
          <select
            id="type"
            name="type"
            defaultValue="VIDEO"
            className="mt-1 w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white"
          >
            <option value="VIDEO">VIDEO</option>
            <option value="PHOTO">PHOTO</option>
            <option value="COMPETITION_LINK">COMPETITION_LINK</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="accessTier"
            className="block text-xs font-medium text-neutral-300"
          >
            Palier d&apos;accès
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
          <label
            htmlFor="competitionId"
            className="block text-xs font-medium text-neutral-300"
          >
            Compétition associée
          </label>
          <select
            id="competitionId"
            name="competitionId"
            defaultValue={competitions[0]?.id ? String(competitions[0].id) : ''}
            className="mt-1 w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white"
          >
            <option value="">Aucune</option>
            {competitions.map((comp) => (
              <option key={comp.id} value={comp.id}>
                {comp.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div>
          <label
            htmlFor="title_fr"
            className="block text-xs font-medium text-neutral-300"
          >
            Titre (FR)
          </label>
          <input
            id="title_fr"
            name="title_fr"
            type="text"
            className="mt-1 w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white"
          />
        </div>

        <div>
          <label
            htmlFor="title_en"
            className="block text-xs font-medium text-neutral-300"
          >
            Titre (EN)
          </label>
          <input
            id="title_en"
            name="title_en"
            type="text"
            className="mt-1 w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white"
          />
        </div>

        <div>
          <label
            htmlFor="title_es"
            className="block text-xs font-medium text-neutral-300"
          >
            Titre (ES)
          </label>
          <input
            id="title_es"
            name="title_es"
            type="text"
            className="mt-1 w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white"
          />
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button
          type="submit"
          disabled={isPending}
          className="rounded-lg bg-amber-400 px-4 py-2 text-xs font-semibold text-neutral-950 transition hover:bg-amber-300 disabled:opacity-50"
        >
          {isPending ? 'Création...' : 'Créer le média'}
        </button>

        {state.ok && (
          <p role="status" className="text-xs font-medium text-emerald-400">
            {state.message ?? 'Média créé avec succès.'}
          </p>
        )}

        {!state.ok && state.error && (
          <p role="alert" className="text-xs font-medium text-rose-400">
            {state.error}
          </p>
        )}
      </div>
    </form>
  );
}
