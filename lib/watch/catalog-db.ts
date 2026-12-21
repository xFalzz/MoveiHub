import 'server-only';
import { getPrismaClient } from '@/lib/db/prisma';
import {
  getScreeningFilmBySlug as getStaticFilmBySlug,
  SCREENING_CATALOG,
  type LicenseType,
  type ScreeningCategory,
  type ScreeningFilm,
  type ScreeningMoodTag,
} from '@/lib/watch/catalog';

const VALID_CATEGORIES = new Set<ScreeningCategory>([
  'indonesian',
  'scifi',
  'modern_horror',
  'festival',
  'animation',
  'classics',
  'documentary',
  'vintage_animation',
]);

const VALID_MOODS = new Set<ScreeningMoodTag>([
  'short',
  'warm',
  'suspense',
  'midnight',
  'scifi',
  'heritage',
]);

function mapDbLicenseType(cat?: string): LicenseType {
  switch (cat) {
    case 'PUBLIC_DOMAIN':
      return 'public_domain';
    case 'CC0':
      return 'cc_zero';
    case 'CC_BY':
    case 'CC_BY_SA':
      return 'cc_by';
    case 'CC_BY_NC_SA':
      return 'cc_by_nc_sa';
    default:
      return 'studio_free';
  }
}

function formatLicenseLabel(cat?: string, hasNative?: boolean): { en: string; id: string } {
  const nativeSuffixEn = hasNative ? ' · Native Ad-Free' : '';
  const nativeSuffixId = hasNative ? ' · Native Tanpa Iklan' : '';
  switch (cat) {
    case 'PUBLIC_DOMAIN':
      return { en: `Public Domain${nativeSuffixEn}`, id: `Domain Publik${nativeSuffixId}` };
    case 'CC0':
      return { en: `CC0 Public Domain${nativeSuffixEn}`, id: `CC0 Domain Publik${nativeSuffixId}` };
    case 'CC_BY':
    case 'CC_BY_SA':
      return {
        en: `Creative Commons CC BY${nativeSuffixEn}`,
        id: `Creative Commons CC BY${nativeSuffixId}`,
      };
    case 'CC_BY_NC_SA':
      return {
        en: 'CC BY-NC-SA · Non-Commercial Free',
        id: 'CC BY-NC-SA · Gratis Non-Komersial',
      };
    case 'DIRECT_NON_EXCLUSIVE':
      return {
        en: `Direct Creator License${nativeSuffixEn}`,
        id: `Lisensi Langsung Kreator${nativeSuffixId}`,
      };
    default:
      return {
        en: `Official Studio Release${nativeSuffixEn}`,
        id: `Rilis Resmi Studio${nativeSuffixId}`,
      };
  }
}

function normalizeCategory(strand: string): ScreeningCategory {
  return VALID_CATEGORIES.has(strand as ScreeningCategory)
    ? (strand as ScreeningCategory)
    : 'festival';
}

function normalizeMoods(tags: string[], runtimeMin: number): ScreeningMoodTag[] {
  const filtered = tags.filter((t): t is ScreeningMoodTag =>
    VALID_MOODS.has(t as ScreeningMoodTag)
  );
  if (filtered.length > 0) return filtered;
  return runtimeMin <= 20 ? ['short', 'warm'] : ['warm'];
}

/**
 * Loads all PUBLISHED ScreeningAsset rows from Neon PostgreSQL and merges them cleanly
 * with the built-in 65-title verified SCREENING_CATALOG.
 * - Brand-new DB films appear first (newest published on top).
 * - DB records sharing a slug with a static film override its stream/subtitles/metadata.
 * - DB records marked TAKEDOWN or DRAFT for an existing static slug hide/pause that slug cleanly.
 */
export async function getAllPublishedScreeningFilms(): Promise<ScreeningFilm[]> {
  const prisma = getPrismaClient();
  if (!prisma) return SCREENING_CATALOG;

  try {
    const dbAssets = await prisma.screeningAsset.findMany({
      include: {
        license: true,
        subtitleTracks: true,
      },
      orderBy: [{ featured: 'desc' }, { createdAt: 'desc' }],
    });

    if (dbAssets.length === 0) return SCREENING_CATALOG;

    const blockedSlugs = new Set<string>();
    const overrideMap = new Map<string, ScreeningFilm>();
    const brandNewDbFilms: ScreeningFilm[] = [];
    const staticSlugs = new Set(SCREENING_CATALOG.map((f) => f.slug));

    for (const asset of dbAssets) {
      if (asset.status !== 'PUBLISHED') {
        if (asset.status === 'TAKEDOWN') {
          blockedSlugs.add(asset.slug);
        }
        continue;
      }

      const baseStatic = getStaticFilmBySlug(asset.slug);
      const hasNative = Boolean(asset.hlsMasterPath || asset.directMp4Url || asset.providerAssetId);
      const licLabels = formatLicenseLabel(asset.license?.licenseType, hasNative);
      const runtimeMin = Math.max(1, Math.round(asset.runtimeSec / 60));

      const merged: ScreeningFilm = {
        slug: asset.slug,
        tmdbId: asset.tmdbId,
        isDirectTmdbMatch: baseStatic?.isDirectTmdbMatch ?? true,
        title: asset.title || baseStatic?.title || asset.slug,
        year: asset.releaseYear || baseStatic?.year || 2024,
        runtimeMinutes: runtimeMin,
        director: asset.director || baseStatic?.director || 'Independent',
        countryEn: asset.countryEn || baseStatic?.countryEn || 'International',
        countryId: asset.countryId || baseStatic?.countryId || 'Internasional',
        category: normalizeCategory(asset.strand || baseStatic?.category || 'festival'),
        licenseType: mapDbLicenseType(asset.license?.licenseType),
        licenseLabelEn: licLabels.en,
        licenseLabelId: licLabels.id,
        rightsHolder:
          asset.license?.rightsHolderName || baseStatic?.rightsHolder || 'Verified Rights Holder',
        hlsPath: asset.hlsMasterPath ?? baseStatic?.hlsPath,
        cloudflareUid: baseStatic?.cloudflareUid,
        directMp4Url: asset.directMp4Url ?? baseStatic?.directMp4Url,
        youtubeId: asset.youtubeId ?? baseStatic?.youtubeId,
        archiveUrl: asset.archiveUrl ?? baseStatic?.archiveUrl,
        subtitles:
          asset.subtitleTracks.length > 0
            ? asset.subtitleTracks.map((t) => ({
                lang: t.langCode,
                label: t.label,
                src: t.vttUrl,
              }))
            : baseStatic?.subtitles,
        accessTier: asset.license?.isCommercialAllowed === false ? 'FREE' : asset.accessTier,
        isCommercialAllowed: asset.license?.isCommercialAllowed ?? true,
        allowedTerritories: asset.license?.allowedTerritories ?? ['GLOBAL'],
        moodTags: normalizeMoods(
          asset.moodTags.length > 0 ? asset.moodTags : (baseStatic?.moodTags ?? []),
          runtimeMin
        ),
        companionSlug: baseStatic?.companionSlug,
        companionNoteEn: baseStatic?.companionNoteEn,
        companionNoteId: baseStatic?.companionNoteId,
        posterPath: asset.posterPath || baseStatic?.posterPath || '',
        backdropPath: asset.backdropPath || baseStatic?.backdropPath || '',
        rating: asset.rating || baseStatic?.rating || 7.0,
        genresEn: asset.genresEn.length > 0 ? asset.genresEn : (baseStatic?.genresEn ?? ['Drama']),
        genresId: asset.genresId.length > 0 ? asset.genresId : (baseStatic?.genresId ?? ['Drama']),
        synopsisEn: asset.synopsisEn || baseStatic?.synopsisEn || '',
        synopsisId: asset.synopsisId || baseStatic?.synopsisId || asset.synopsisEn || '',
        curatorNoteEn:
          asset.curatorNoteEn ||
          baseStatic?.curatorNoteEn ||
          'Curated legal screening in MoveiHub Theater.',
        curatorNoteId:
          asset.curatorNoteId ||
          baseStatic?.curatorNoteId ||
          asset.curatorNoteEn ||
          'Tayangan legal terkurasi di Ruang Tayang MoveiHub.',
        featured: asset.featured || baseStatic?.featured || false,
      };

      if (staticSlugs.has(asset.slug)) {
        overrideMap.set(asset.slug, merged);
      } else {
        brandNewDbFilms.push(merged);
      }
    }

    const mergedStatic = SCREENING_CATALOG.filter((f) => !blockedSlugs.has(f.slug)).map(
      (f) => overrideMap.get(f.slug) ?? f
    );

    return [...brandNewDbFilms, ...mergedStatic];
  } catch (err) {
    console.error('[CatalogDB] Falling back to static catalog:', err);
    return SCREENING_CATALOG;
  }
}

export async function getPublishedScreeningFilmBySlug(
  slug: string
): Promise<ScreeningFilm | undefined> {
  const all = await getAllPublishedScreeningFilms();
  return all.find((film) => film.slug === slug);
}
