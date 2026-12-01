'use server';

import { revalidatePath } from 'next/cache';
import { db } from '@/prisma/db';
import { requireRole } from '@/features/auth/rbac';

export interface AdminActionState {
  ok: boolean;
  message?: string;
  error?: string;
}

type AccessTier = 'PUBLIC' | 'GOLD' | 'PREMIUM';
type MediaAssetType = 'VIDEO' | 'PHOTO' | 'COMPETITION_LINK';

const SUPPORTED_LOCALES = ['fr', 'en', 'es'] as const;
const VALID_ACCESS_TIERS: readonly AccessTier[] = ['PUBLIC', 'GOLD', 'PREMIUM'];
const VALID_MEDIA_TYPES: readonly MediaAssetType[] = [
  'VIDEO',
  'PHOTO',
  'COMPETITION_LINK',
];

function normalizeAccessTier(raw: string): AccessTier {
  const upper = raw.trim().toUpperCase();
  return (VALID_ACCESS_TIERS as readonly string[]).includes(upper)
    ? (upper as AccessTier)
    : 'PUBLIC';
}

function normalizeMediaType(raw: string): MediaAssetType {
  const upper = raw.trim().toUpperCase();
  return (VALID_MEDIA_TYPES as readonly string[]).includes(upper)
    ? (upper as MediaAssetType)
    : 'VIDEO';
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

function revalidateLocalePaths(locale: string) {
  for (const loc of SUPPORTED_LOCALES) {
    revalidatePath(`/${loc}/competitions`);
    revalidatePath(`/${loc}/admin`);
    revalidatePath(`/${loc}/admin/competitions`);
    revalidatePath(`/${loc}/admin/media`);
  }
  revalidatePath(`/${locale}/admin/competitions`);
  revalidatePath(`/${locale}/admin/media`);
}

export async function upsertCompetitionAction(
  _prevState: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  const locale = String(formData.get('locale') ?? 'fr');
  await requireRole(['ADMIN'], `/${locale}`, `/${locale}/login`);

  const idRaw = String(formData.get('id') ?? '').trim();
  const title = String(formData.get('title') ?? '').trim();
  const rawSlug = String(formData.get('slug') ?? '').trim();
  const slug = slugify(rawSlug || title);
  const sport = String(formData.get('sport') ?? 'Athlétisme').trim();
  const location = String(formData.get('location') ?? '').trim();
  const country = String(formData.get('country') ?? '').trim();
  const eventDateRaw = String(formData.get('eventDate') ?? '').trim();
  const resultSummary = String(formData.get('resultSummary') ?? '').trim() || null;
  const externalUrl = String(formData.get('externalUrl') ?? '').trim() || null;
  const streamUrl = String(formData.get('streamUrl') ?? '').trim() || null;
  const accessTier: AccessTier = normalizeAccessTier(
    String(formData.get('accessTier') ?? 'PUBLIC')
  );
  const isPublished = formData.get('isPublished') === 'on' || formData.get('isPublished') === 'true';

  if (!title || !slug || !location || !country || !eventDateRaw) {
    return {
      ok: false,
      error: 'Titre, slug, ville, pays et date de compétition sont obligatoires.',
    };
  }

  const parsedDate = new Date(eventDateRaw);
  if (Number.isNaN(parsedDate.getTime())) {
    return {
      ok: false,
      error: 'La date de la compétition est invalide.',
    };
  }

  const now = new Date();

  try {
    if (idRaw) {
      const id = Number(idRaw);
      await db.orm.public.Competition.whereUnique({ id }).update({
        title,
        slug,
        sport,
        location,
        country,
        eventDate: parsedDate,
        resultSummary,
        externalUrl,
        streamUrl,
        accessTier,
        isPublished,
        updatedAt: now,
      });
    } else {
      await db.orm.public.Competition.create({
        title,
        slug,
        sport,
        location,
        country,
        eventDate: parsedDate,
        resultSummary,
        externalUrl,
        streamUrl,
        accessTier,
        isPublished,
        createdAt: now,
        updatedAt: now,
      });
    }

    revalidateLocalePaths(locale);
    return {
      ok: true,
      message: idRaw
        ? `Compétition "${title}" mise à jour.`
        : `Compétition "${title}" créée.`,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Erreur base de données';
    return { ok: false, error: `Échec de l’enregistrement : ${message}` };
  }
}

export async function toggleCompetitionPublishAction(formData: FormData): Promise<void> {
  const locale = String(formData.get('locale') ?? 'fr');
  await requireRole(['ADMIN'], `/${locale}`, `/${locale}/login`);

  const id = Number(formData.get('id'));
  const nextPublished = String(formData.get('nextPublished')) === 'true';

  if (!Number.isFinite(id) || id <= 0) return;

  await db.orm.public.Competition.whereUnique({ id }).update({
    isPublished: nextPublished,
    updatedAt: new Date(),
  });

  revalidateLocalePaths(locale);
}

export async function deleteCompetitionAction(formData: FormData): Promise<void> {
  const locale = String(formData.get('locale') ?? 'fr');
  await requireRole(['ADMIN'], `/${locale}`, `/${locale}/login`);

  const id = Number(formData.get('id'));
  if (!Number.isFinite(id) || id <= 0) return;

  await db.orm.public.Competition.whereUnique({ id }).delete();
  revalidateLocalePaths(locale);
}

export async function createMediaAssetAction(
  _prevState: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  const locale = String(formData.get('locale') ?? 'fr');
  const session = await requireRole(['ADMIN'], `/${locale}`, `/${locale}/login`);

  const authorId = Number(session.user.id) || 1;
  const competitionIdRaw = String(formData.get('competitionId') ?? '').trim();
  const competitionId = competitionIdRaw ? Number(competitionIdRaw) : null;

  const type: MediaAssetType = normalizeMediaType(
    String(formData.get('type') ?? 'VIDEO')
  );

  const accessTier: AccessTier = normalizeAccessTier(
    String(formData.get('accessTier') ?? 'PUBLIC')
  );

  const streamKey =
    String(formData.get('streamKey') ?? '').trim() || `media-${Date.now()}`;
  const playbackUrl =
  String(formData.get('playbackUrl') ?? '').trim() || '';
  const thumbnailUrl = String(formData.get('thumbnailUrl') ?? '').trim() || undefined;
  const durationRaw = String(formData.get('durationSec') ?? '').trim();
  const durationSec = durationRaw ? Math.max(0, Number(durationRaw)) : null;
  const sport = String(formData.get('sport') ?? 'Athlétisme').trim() || 'Athlétisme';
  const isPublished = formData.get('isPublished') === 'on' || formData.get('isPublished') === 'true';

  const titleFr = String(formData.get('title_fr') ?? '').trim();
  const descFr = String(formData.get('description_fr') ?? '').trim() || null;
  const titleEn = String(formData.get('title_en') ?? '').trim();
  const descEn = String(formData.get('description_en') ?? '').trim() || null;
  const titleEs = String(formData.get('title_es') ?? '').trim();
  const descEs = String(formData.get('description_es') ?? '').trim() || null;

  if (!titleFr && !titleEn && !titleEs) {
    return {
      ok: false,
      error: 'Renseignez au moins un titre (FR, EN ou ES) pour le média.',
    };
  }

  const now = new Date();

  try {
    const created = await db.orm.public.MediaAsset.create({
      authorId,
      competitionId: competitionId && Number.isFinite(competitionId) ? competitionId : null,
      type,
      accessTier,
      streamKey,
      playbackUrl,
      thumbnailUrl,
      durationSec: durationSec && Number.isFinite(durationSec) ? durationSec : null,
      sport,
      isPublished,
      createdAt: now,
      updatedAt: now,
    });

    const entries = [
      { loc: 'fr', title: titleFr || titleEn || titleEs, description: descFr },
      { loc: 'en', title: titleEn || titleFr || titleEs, description: descEn },
      { loc: 'es', title: titleEs || titleFr || titleEn, description: descEs },
    ];

    for (const entry of entries) {
      if (!entry.title) continue;
      await db.orm.public.MediaTranslation.create({
        mediaId: created.id,
        locale: entry.loc,
        title: entry.title,
        description: entry.description,
        createdAt: now,
        updatedAt: now,
      });
    }

    revalidateLocalePaths(locale);
    return {
      ok: true,
      message: `Média #${created.id} et ses traductions FR/EN/ES ont été créés.`,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Erreur base de données';
    return { ok: false, error: `Impossible de créer le média : ${message}` };
  }
}

export async function upsertMediaTranslationAction(
  _prevState: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  const locale = String(formData.get('locale') ?? 'fr');
  await requireRole(['ADMIN'], `/${locale}`, `/${locale}/login`);

  const mediaId = Number(formData.get('mediaId'));
  const targetLocale = String(formData.get('targetLocale') ?? 'fr').toLowerCase();
  const title = String(formData.get('title') ?? '').trim();
  const description = String(formData.get('description') ?? '').trim() || null;
  const subtitlesUrl = String(formData.get('subtitlesUrl') ?? '').trim() || null;

  if (!Number.isFinite(mediaId) || mediaId <= 0) {
    return { ok: false, error: 'Identifiant média invalide.' };
  }

  if (!SUPPORTED_LOCALES.includes(targetLocale as (typeof SUPPORTED_LOCALES)[number])) {
    return { ok: false, error: 'Langue non supportée (fr, en, es uniquement).' };
  }

  if (!title) {
    return { ok: false, error: 'Le titre traduit est obligatoire.' };
  }

  const now = new Date();

  try {
    const existing = await db.orm.public.MediaTranslation.where({
      mediaId,
      locale: targetLocale,
    }).first();

    if (existing) {
      await db.orm.public.MediaTranslation.whereUnique({ id: existing.id }).update({
        title,
        description,
        subtitlesUrl,
        updatedAt: now,
      });
    } else {
      await db.orm.public.MediaTranslation.create({
        mediaId,
        locale: targetLocale,
        title,
        description,
        subtitlesUrl,
        createdAt: now,
        updatedAt: now,
      });
    }

    revalidateLocalePaths(locale);
    return {
      ok: true,
      message: `Traduction [${targetLocale.toUpperCase()}] enregistrée pour le média #${mediaId}.`,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Erreur base de données';
    return { ok: false, error: `Échec de sauvegarde de traduction : ${message}` };
  }
}

export async function toggleMediaPublishAction(formData: FormData): Promise<void> {
  const locale = String(formData.get('locale') ?? 'fr');
  await requireRole(['ADMIN'], `/${locale}`, `/${locale}/login`);

  const id = Number(formData.get('id'));
  const nextPublished = String(formData.get('nextPublished')) === 'true';

  if (!Number.isFinite(id) || id <= 0) return;

  await db.orm.public.MediaAsset.whereUnique({ id }).update({
    isPublished: nextPublished,
    updatedAt: new Date(),
  });

  revalidateLocalePaths(locale);
}