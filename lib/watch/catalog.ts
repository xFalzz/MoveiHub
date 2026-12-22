import coreFilmsJson from '@/data/catalog-core.json';
import type { Locale } from '@/lib/i18n/dictionaries';
import { MODERN_SCREENING_FILMS } from '@/lib/watch/modern-catalog';

export type ScreeningCategory =
  | 'indonesian'
  | 'scifi'
  | 'modern_horror'
  | 'festival'
  | 'animation'
  | 'classics'
  | 'documentary'
  | 'vintage_animation';

export type LicenseType = 'public_domain' | 'cc_by' | 'cc_zero' | 'cc_by_nc_sa' | 'studio_free';

export type ScreeningMoodTag =
  | 'short'
  | 'warm'
  | 'suspense'
  | 'midnight'
  | 'scifi'
  | 'heritage';

export interface ScreeningSubtitle {
  lang: string;
  label: string;
  src: string;
}

export interface ScreeningFilm {
  slug: string;
  tmdbId: number;
  /** False when archival reel uses related TMDB artwork rather than exact theatrical feature match */
  isDirectTmdbMatch?: boolean;
  title: string;
  year: number;
  runtimeMinutes: number;
  director: string;
  countryEn: string;
  countryId: string;
  category: ScreeningCategory;
  licenseType: LicenseType;
  licenseLabelEn: string;
  licenseLabelId: string;
  rightsHolder: string;
  /** Optional Bunny Stream HLS path (e.g. /films/charade/playlist.m3u8) */
  hlsPath?: string;
  /** Optional Cloudflare Stream UID */
  cloudflareUid?: string;
  /** Verified direct HTTP 200 video/mp4 master stream (Zero-Ad Native Player) */
  directMp4Url?: string;
  /** Verified official embeddable YouTube ID (fallback or official studio release) */
  youtubeId?: string;
  archiveUrl?: string;
  subtitles?: ScreeningSubtitle[];
  accessTier?: 'FREE' | 'PRO' | 'TVOD';
  /** Hard commercial license gate: false for CC BY-NC-SA works (strictly Free tier only) */
  isCommercialAllowed?: boolean;
  allowedTerritories?: string[];
  moodTags: ScreeningMoodTag[];
  companionSlug?: string;
  companionNoteEn?: string;
  companionNoteId?: string;
  posterPath: string;
  backdropPath: string;
  rating: number;
  genresEn: string[];
  genresId: string[];
  synopsisEn: string;
  synopsisId: string;
  curatorNoteEn: string;
  curatorNoteId: string;
  featured?: boolean;
}

/**
 * 100% Legal Full-Length Screening Room Catalog (90 Verified Titles: 49 Modern + 41 Restored Classics)
 * Loaded from canonical JSON manifests (`data/catalog-modern.json` + `data/catalog-core.json`).
 */
const CORE_SCREENING_FILMS: ScreeningFilm[] = coreFilmsJson as ScreeningFilm[];

export const SCREENING_CATALOG: ScreeningFilm[] = [
  ...MODERN_SCREENING_FILMS,
  ...CORE_SCREENING_FILMS,
];

export function isNativeZeroAdFilm(film: ScreeningFilm): boolean {
  return Boolean(film.hlsPath || film.cloudflareUid || film.directMp4Url);
}

export function getScreeningFilmBySlug(slug: string): ScreeningFilm | undefined {
  return SCREENING_CATALOG.find((film) => film.slug === slug);
}

export function getScreeningFilmByTmdbId(tmdbId: number): ScreeningFilm | undefined {
  return SCREENING_CATALOG.find(
    (film) => film.tmdbId === tmdbId && film.isDirectTmdbMatch !== false
  );
}

export function localizeScreeningFilm(film: ScreeningFilm, locale: Locale) {
  return {
    ...film,
    country: locale === 'id' ? film.countryId : film.countryEn,
    licenseLabel: locale === 'id' ? film.licenseLabelId : film.licenseLabelEn,
    genres: locale === 'id' ? film.genresId : film.genresEn,
    synopsis: locale === 'id' ? film.synopsisId : film.synopsisEn,
    curatorNote: locale === 'id' ? film.curatorNoteId : film.curatorNoteEn,
    companionNote: locale === 'id' ? film.companionNoteId : film.companionNoteEn,
    zeroAdNative: isNativeZeroAdFilm(film),
  };
}
