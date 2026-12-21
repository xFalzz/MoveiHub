import type { Locale } from '@/lib/i18n/dictionaries';
import type { WatchlistEntry } from '@/features/watchlist/WatchlistContext';
import type { SavedPlaybackProgress } from '@/lib/watch/progress';
import {
  getScreeningFilmBySlug,
  isNativeZeroAdFilm,
  localizeScreeningFilm,
  SCREENING_CATALOG,
  type ScreeningFilm,
  type ScreeningMoodTag,
} from '@/lib/watch/catalog';

export interface MoodFilterPreset {
  id: ScreeningMoodTag;
  labelEn: string;
  labelId: string;
  hintEn: string;
  hintId: string;
}

export const SCREENING_MOOD_PRESETS: MoodFilterPreset[] = [
  {
    id: 'short',
    labelEn: 'Quick Watch (<= 20m)',
    labelId: 'Singkat (<= 20 mnt)',
    hintEn: 'Sharp award-winning shorts for a quick break',
    hintId: 'Film pendek pilihan untuk jeda singkat',
  },
  {
    id: 'suspense',
    labelEn: 'Smart Suspense & Noir',
    labelId: 'Thriller & Noir Cerdas',
    hintEn: 'Hitchcock, Parisian intrigue, and ticking-clock mysteries',
    hintId: 'Hitchcock, intrik Paris, dan misteri penuh ketegangan',
  },
  {
    id: 'midnight',
    labelEn: 'Midnight Horror & Cult',
    labelId: 'Horor & Kultus Malam',
    hintEn: 'Expressionist nightmares, Romero, and Vincent Price',
    hintId: 'Horor ekspresionis, Romero, hingga klasik Vincent Price',
  },
  {
    id: 'scifi',
    labelEn: 'Sci-Fi Worlds',
    labelId: 'Dunia Fiksi Ilmiah',
    hintEn: 'Dystopian megacities, alien resistance, and cyberpunk',
    hintId: 'Megakota distopia, perlawanan alien, dan cyberpunk',
  },
  {
    id: 'warm',
    labelEn: 'Warm & Witty',
    labelId: 'Hangat & Jenaka',
    hintEn: 'Indonesian comedy, Chaplin, Keaton, and musical animation',
    hintId: 'Komedi Indonesia, Chaplin, Keaton, dan animasi musikal',
  },
  {
    id: 'heritage',
    labelEn: 'Docs & Film Heritage',
    labelId: 'Dokumenter & Warisan',
    hintEn: 'Oscar winners, NASA 16mm, and open-access documentaries',
    hintId: 'Peraih Oscar, arsip 16mm NASA, dan dokumenter terbuka',
  },
];

export interface ScoredRecommendation {
  film: ScreeningFilm;
  score: number;
  reasonEn: string;
  reasonId: string;
}

/**
 * Layer 1: Taste DNA + Playback History Scoring Engine (Client-safe, zero PII leakage)
 */
export function scoreFilmsForTasteDna(
  vaultItems: WatchlistEntry[],
  progressMap: Record<string, SavedPlaybackProgress>,
  limit = 6,
  catalog: ScreeningFilm[] = SCREENING_CATALOG
): ScoredRecommendation[] {
  const savedRatings = vaultItems.map((i) => i.rating).filter((r) => r > 0);
  const avgUserRating =
    savedRatings.length > 0
      ? savedRatings.reduce((sum, v) => sum + v, 0) / savedRatings.length
      : 7.5;

  const savedYears = vaultItems
    .map((i) => Number.parseInt(i.releaseYear, 10))
    .filter((y) => Number.isFinite(y) && y > 1900);
  const prefersClassics =
    savedYears.length > 0 && savedYears.filter((y) => y < 1995).length / savedYears.length >= 0.3;

  const watchedSlugs = new Set(
    Object.values(progressMap)
      .filter((p) => p.completed)
      .map((p) => p.slug)
  );
  const savedTmdbIds = new Set(vaultItems.map((v) => v.id));

  // Detect favorite strands from user's playback history
  const strandAffinity = new Map<string, number>();
  for (const prog of Object.values(progressMap)) {
    const f = catalog.find((c) => c.slug === prog.slug) ?? getScreeningFilmBySlug(prog.slug);
    if (f) {
      strandAffinity.set(f.category, (strandAffinity.get(f.category) ?? 0) + 1);
    }
  }

  const scored: ScoredRecommendation[] = catalog.filter(
    (film) => !watchedSlugs.has(film.slug)
  ).map((film) => {
    let score = film.rating * 10;
    let reasonEn = 'Curator essential rated high by global audiences';
    let reasonId = 'Pilihan utama kurator dengan skor audiens tinggi';

    if (isNativeZeroAdFilm(film)) {
      score += 8;
    }

    if (savedTmdbIds.has(film.tmdbId) && film.isDirectTmdbMatch !== false) {
      score += 24;
      reasonEn = 'Already saved in your Personal Vault and ready to stream free';
      reasonId = 'Sudah tersimpan di Vault Anda dan siap ditonton gratis sekarang';
    } else if ((strandAffinity.get(film.category) ?? 0) > 0) {
      score += 14;
      reasonEn = 'Matches the cinema strand you have been streaming';
      reasonId = 'Selaras dengan katalog film yang baru saja Anda tonton';
    } else if (prefersClassics && film.year < 1975) {
      score += 10;
      reasonEn = 'Aligned with your Taste DNA affinity for classic eras';
      reasonId = 'Cocok dengan Taste DNA Anda yang menyukai era klasik';
    } else if (Math.abs(film.rating - avgUserRating) <= 0.6 && film.rating >= 7.3) {
      score += 7;
      reasonEn = `Matches your ${avgUserRating.toFixed(1)} average Taste DNA rating bar`;
      reasonId = `Sesuai standar rata-rata skor Taste DNA Anda (${avgUserRating.toFixed(1)})`;
    }

    return { film, score, reasonEn, reasonId };
  });

  return scored.sort((a, b) => b.score - a.score).slice(0, limit);
}

/**
 * Layer 2: Curated Double-Feature Companion Pairing
 */
export function getDoubleFeatureCompanion(
  film: ScreeningFilm,
  locale: Locale,
  catalog: ScreeningFilm[] = SCREENING_CATALOG
) {
  const companion = film.companionSlug
    ? catalog.find((item) => item.slug === film.companionSlug) ?? getScreeningFilmBySlug(film.companionSlug)
    : catalog.find((item) => item.slug !== film.slug && item.category === film.category);

  if (!companion) return null;

  return {
    companion: localizeScreeningFilm(companion, locale),
    note:
      (locale === 'id' ? film.companionNoteId : film.companionNoteEn) ??
      (locale === 'id'
        ? `Pasangan tontonan ganda pilihan kurator bersama ${film.title}.`
        : `Curator-selected double-feature companion for ${film.title}.`),
    compareHref:
      film.isDirectTmdbMatch !== false && companion.isDirectTmdbMatch !== false
        ? `/compare?a=movie:${film.tmdbId}&b=movie:${companion.tmdbId}`
        : null,
  };
}

/**
 * Layer 5: Deterministic Weekly Editorial Spotlight (Zero Random Flicker / Hydration Safe)
 */
export function getFilmOfTheWeek(
  referenceDate: Date = new Date(),
  catalog: ScreeningFilm[] = SCREENING_CATALOG
): ScreeningFilm {
  const modernFeatured = catalog.filter((f) => f.featured && f.year >= 2013);
  const featured = modernFeatured.length > 0 ? modernFeatured : catalog.filter((f) => f.featured);
  const pool = featured.length > 0 ? featured : catalog;
  const epochWeek = Math.floor(referenceDate.getTime() / (7 * 24 * 60 * 60 * 1000));
  return pool[Math.abs(epochWeek) % pool.length];
}

/**
 * Helper for MoveiBot Tool & Mood Search
 */
export function queryScreeningRoomCatalog(
  params: {
    query?: string;
    category?: string;
    mood?: ScreeningMoodTag;
    maxMinutes?: number;
    zeroAdNativeOnly?: boolean;
    limit?: number;
  },
  catalog: ScreeningFilm[] = SCREENING_CATALOG
): ScreeningFilm[] {
  const q = params.query?.trim().toLowerCase() ?? '';
  let list = [...catalog];

  if (params.zeroAdNativeOnly) {
    list = list.filter(isNativeZeroAdFilm);
  }
  if (params.category && params.category !== 'all') {
    list = list.filter((f) => f.category === params.category);
  }
  if (params.mood) {
    list = list.filter((f) => f.moodTags.includes(params.mood!));
  }
  if (typeof params.maxMinutes === 'number' && params.maxMinutes > 0) {
    list = list.filter((f) => f.runtimeMinutes <= params.maxMinutes!);
  }
  if (q) {
    list = list.filter((f) => {
      const hay = [
        f.title,
        f.director,
        f.countryEn,
        f.countryId,
        f.category,
        ...f.genresEn,
        ...f.genresId,
        f.synopsisEn,
        f.synopsisId,
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }

  return list
    .sort((a, b) => {
      const nativeDiff = Number(isNativeZeroAdFilm(b)) - Number(isNativeZeroAdFilm(a));
      if (nativeDiff !== 0) return nativeDiff;
      return b.rating - a.rating;
    })
    .slice(0, params.limit ?? 5);
}
