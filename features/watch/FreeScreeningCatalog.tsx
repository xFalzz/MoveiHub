'use client';

import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  Award,
  Clock,
  Film,
  Play,
  RotateCcw,
  Sparkles,
  Star,
} from 'lucide-react';
import {
  localizeScreeningFilm,
  SCREENING_CATALOG,
  type ScreeningCategory,
  type ScreeningFilm,
  type ScreeningMoodTag,
} from '@/lib/watch/catalog';
import {
  getFilmOfTheWeek,
  scoreFilmsForTasteDna,
  SCREENING_MOOD_PRESETS,
} from '@/lib/watch/recommendations';
import {
  formatPlaybackTime,
  readAllPlaybackProgress,
  type SavedPlaybackProgress,
} from '@/lib/watch/progress';
import { getBackdropUrl } from '@/lib/tmdb/images';
import { usePreferences } from '@/components/providers/PreferencesProvider';
import { useWatchlist } from '@/features/watchlist/WatchlistContext';

type FilterKey = 'all' | ScreeningCategory;

export function FreeScreeningCatalog({
  films = SCREENING_CATALOG,
}: {
  films?: ScreeningFilm[];
}) {
  const { locale, dict } = usePreferences();
  const { items: vaultItems } = useWatchlist();
  const [activeCategory, setActiveCategory] = useState<FilterKey>('all');
  const [activeMood, setActiveMood] = useState<ScreeningMoodTag | null>(null);
  const [nativeOnly, setNativeOnly] = useState(false);
  const [modernOnly, setModernOnly] = useState(false);
  const [progressMap, setProgressMap] = useState<Record<string, SavedPlaybackProgress>>({});

  useEffect(() => {
    setProgressMap(readAllPlaybackProgress());
  }, []);

  const localized = useMemo(
    () => films.map((film) => localizeScreeningFilm(film, locale)),
    [films, locale]
  );

  const filmOfWeekSlug = useMemo(() => getFilmOfTheWeek(new Date(), films).slug, [films]);

  // Continue Watching strip from local playback history
  const continueWatching = useMemo(() => {
    return Object.values(progressMap)
      .filter((p) => p.positionSec >= 10 && !p.completed)
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
      .slice(0, 4)
      .map((prog) => {
        const film = films.find((f) => f.slug === prog.slug);
        if (!film) return null;
        return {
          progress: prog,
          film: localizeScreeningFilm(film, locale),
        };
      })
      .filter((entry): entry is NonNullable<typeof entry> => entry !== null);
  }, [progressMap, films, locale]);

  // Layer 1: Personalized Taste DNA Recommendations
  const tastePicks = useMemo(() => {
    return scoreFilmsForTasteDna(vaultItems, progressMap, 4, films).map((rec) => ({
      ...rec,
      film: localizeScreeningFilm(rec.film, locale),
      reason: locale === 'id' ? rec.reasonId : rec.reasonEn,
    }));
  }, [vaultItems, progressMap, films, locale]);

  const tabs: Array<{ key: FilterKey; label: string; count: number }> = [
    { key: 'all', label: dict.watch.categories.all, count: localized.length },
    {
      key: 'indonesian',
      label: dict.watch.categories.indonesian,
      count: localized.filter((f) => f.category === 'indonesian').length,
    },
    {
      key: 'scifi',
      label: dict.watch.categories.scifi,
      count: localized.filter((f) => f.category === 'scifi').length,
    },
    {
      key: 'modern_horror',
      label: dict.watch.categories.modern_horror,
      count: localized.filter((f) => f.category === 'modern_horror').length,
    },
    {
      key: 'festival',
      label: dict.watch.categories.festival,
      count: localized.filter((f) => f.category === 'festival').length,
    },
    {
      key: 'animation',
      label: dict.watch.categories.animation,
      count: localized.filter((f) => f.category === 'animation').length,
    },
    {
      key: 'classics',
      label: dict.watch.categories.classics,
      count: localized.filter((f) => f.category === 'classics').length,
    },
    {
      key: 'documentary',
      label: dict.watch.categories.documentary,
      count: localized.filter((f) => f.category === 'documentary').length,
    },
    {
      key: 'vintage_animation',
      label: dict.watch.categories.vintage_animation,
      count: localized.filter((f) => f.category === 'vintage_animation').length,
    },
  ];

  const filtered = useMemo(() => {
    return localized.filter((film) => {
      if (activeCategory !== 'all' && film.category !== activeCategory) return false;
      if (activeMood && !film.moodTags.includes(activeMood)) return false;
      if (nativeOnly && !film.zeroAdNative) return false;
      if (modernOnly && film.year < 2010) return false;
      return true;
    });
  }, [localized, activeCategory, activeMood, nativeOnly, modernOnly]);

  const spotlight = useMemo(() => {
    if (activeCategory === 'all' && !activeMood && !nativeOnly && !modernOnly) {
      return localized.find((f) => f.slug === filmOfWeekSlug) ?? filtered[0];
    }
    return filtered[0];
  }, [activeCategory, activeMood, nativeOnly, modernOnly, localized, filmOfWeekSlug, filtered]);

  const gridItems = filtered.filter((f) => f.slug !== spotlight?.slug);
  const nativeCount = localized.filter((f) => f.zeroAdNative).length;
  const modernCount = localized.filter((f) => f.year >= 2010).length;

  return (
    <section aria-label={dict.watch.screeningTitle} className="space-y-10">
      {/* Continue Watching Strip (shown when user has active playback history) */}
      {continueWatching.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <RotateCcw className="h-4 w-4 text-[#E5A93C]" aria-hidden="true" />
            <h2 className="text-lg font-bold text-[#F5F2EB]">{dict.watch.continueWatching}</h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {continueWatching.map(({ film, progress }) => {
              const pct =
                progress.durationSec > 0
                  ? Math.min(98, Math.round((progress.positionSec / progress.durationSec) * 100))
                  : 15;
              return (
                <Link
                  key={film.slug}
                  href={`/watch/${film.slug}?play=1`}
                  className="group overflow-hidden rounded-xl bg-[#101015] hairline transition-colors hover:border-[#E5A93C]/50"
                >
                  <div className="relative aspect-video w-full overflow-hidden bg-[#181820]">
                    <Image
                      src={getBackdropUrl(film.backdropPath, 'w780')}
                      alt={film.title}
                      fill
                      sizes="(max-width: 640px) 100vw, 25vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 h-1 bg-white/20">
                      <div className="h-full bg-[#E5A93C]" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                  <div className="p-3.5">
                    <p className="line-clamp-1 text-sm font-bold text-[#F5F2EB] group-hover:text-[#E5A93C]">
                      {film.title}
                    </p>
                    <p className="mt-1 font-mono text-[11px] tabular-nums text-[#E5A93C]">
                      {dict.watch.resumeAt} {formatPlaybackTime(progress.positionSec)}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {/* Header + 7 Strand Tabs + Zero-Ad Native Toggle */}
      <div className="space-y-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-[#F5F2EB] sm:text-3xl">
              {dict.watch.screeningTitle}
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm text-[#A6A29A]">
              {dict.watch.screeningSubtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              aria-pressed={modernOnly}
              onClick={() => setModernOnly((prev) => !prev)}
              className={`inline-flex min-h-11 items-center gap-2 rounded-md px-3.5 text-xs font-semibold transition-colors ${
                modernOnly
                  ? 'bg-[#E5A93C] text-[#09090B]'
                  : 'border border-white/15 bg-[#101015] text-[#D4D0C8] hover:border-[#E5A93C]/50 hover:text-[#F5F2EB]'
              }`}
            >
              <span>
                {locale === 'id' ? 'Film Modern 2010+' : 'Modern Cinema 2010+'} ({modernCount})
              </span>
            </button>

            <button
              type="button"
              aria-pressed={nativeOnly}
              onClick={() => setNativeOnly((prev) => !prev)}
              className={`inline-flex min-h-11 items-center gap-2 rounded-md px-3.5 text-xs font-semibold transition-colors ${
                nativeOnly
                  ? 'bg-[#E5A93C] text-[#09090B]'
                  : 'border border-white/15 bg-[#101015] text-[#D4D0C8] hover:border-[#E5A93C]/50 hover:text-[#F5F2EB]'
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  nativeOnly ? 'bg-[#09090B]' : 'bg-[#E5A93C]'
                }`}
                aria-hidden="true"
              />
              <span>
                {dict.watch.zeroAdNativeOnly} ({nativeCount})
              </span>
            </button>

            <Link
              href="/creators"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-md border border-white/15 bg-[#101015] px-3.5 text-xs font-semibold text-[#F5F2EB] transition-colors hover:border-[#E5A93C]/50 hover:text-[#E5A93C]"
            >
              <span>{dict.watch.submitFilmCta}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Category Tabs */}
        <div role="tablist" aria-label={dict.watch.screeningTitle} className="flex flex-wrap gap-2">
          {tabs.map((tab) => {
            const selected = activeCategory === tab.key;
            return (
              <button
                key={tab.key}
                role="tab"
                type="button"
                aria-selected={selected}
                onClick={() => setActiveCategory(tab.key)}
                className={`inline-flex min-h-11 items-center gap-2 rounded-md px-3.5 text-xs font-semibold transition-colors ${
                  selected
                    ? 'bg-[#E5A93C] text-[#09090B]'
                    : 'border border-white/10 bg-[#101015] text-[#A6A29A] hover:border-white/25 hover:text-[#F5F2EB]'
                }`}
              >
                <span>{tab.label}</span>
                <span className="font-mono text-[11px] tabular-nums opacity-80">{tab.count}</span>
              </button>
            );
          })}
        </div>

        {/* Layer 3: Mood & Duration Preset Chips */}
        <div className="flex flex-wrap items-center gap-2 border-t border-white/[0.06] pt-4">
          <span className="mr-1 font-mono text-[11px] uppercase tracking-wider text-[#9A968E]">
            {dict.watch.moodHeading}:
          </span>
          <button
            type="button"
            onClick={() => setActiveMood(null)}
            className={`inline-flex min-h-9 items-center rounded-full px-3 text-xs font-medium transition-colors ${
              activeMood === null
                ? 'bg-white/15 text-[#F5F2EB]'
                : 'bg-[#101015] text-[#A6A29A] hairline hover:text-[#F5F2EB]'
            }`}
          >
            {dict.watch.allMoods}
          </button>
          {SCREENING_MOOD_PRESETS.map((preset) => {
            const selected = activeMood === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                aria-pressed={selected}
                onClick={() => setActiveMood(selected ? null : preset.id)}
                className={`inline-flex min-h-9 items-center rounded-full px-3 text-xs font-medium transition-colors ${
                  selected
                    ? 'bg-[#E5A93C]/20 text-[#E5A93C] hairline-gold'
                    : 'bg-[#101015] text-[#A6A29A] hairline hover:border-white/25 hover:text-[#F5F2EB]'
                }`}
              >
                {locale === 'id' ? preset.labelId : preset.labelEn}
              </button>
            );
          })}
        </div>
      </div>

      {/* Empty Filter State */}
      {filtered.length === 0 && (
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl bg-[#101015] py-14 text-center hairline">
          <p className="text-sm text-[#D4D0C8]">{dict.watch.noFilterMatch}</p>
          <button
            type="button"
            onClick={() => {
              setActiveCategory('all');
              setActiveMood(null);
              setNativeOnly(false);
              setModernOnly(false);
            }}
            className="inline-flex min-h-11 items-center rounded-md bg-[#E5A93C] px-4 text-xs font-bold text-[#09090B]"
          >
            {dict.common.resetFilters}
          </button>
        </div>
      )}

      {/* Layer 5: Featured Spotlight / Film of the Week */}
      {spotlight && (
        <article className="overflow-hidden rounded-2xl bg-[#101015] hairline-gold">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <Link
              href={`/watch/${spotlight.slug}?play=1`}
              className="group relative min-h-[260px] overflow-hidden bg-[#181820] sm:min-h-[340px] lg:col-span-7"
            >
              <Image
                src={getBackdropUrl(spotlight.backdropPath, 'w1280')}
                alt={spotlight.title}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#101015] via-black/30 to-transparent lg:bg-gradient-to-r lg:from-transparent lg:via-black/20 lg:to-[#101015]" />

              <div className="absolute left-4 top-4 flex flex-wrap items-center gap-2">
                {spotlight.slug === filmOfWeekSlug && (
                  <span className="inline-flex items-center gap-1 rounded-md bg-[#E5A93C] px-2.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#09090B]">
                    <Award className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{dict.watch.filmOfTheWeek}</span>
                  </span>
                )}
                <span className="inline-flex items-center gap-1.5 rounded-md bg-[#070709]/90 px-2.5 py-1 font-mono text-[11px] font-semibold tabular-nums text-[#E5A93C] hairline">
                  <Film className="h-3 w-3" aria-hidden="true" />
                  {dict.watch.fullFilmBadge} · {spotlight.runtimeMinutes} {dict.home.minUnit}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-md bg-[#070709]/90 px-2.5 py-1 font-mono text-[11px] text-[#D4D0C8] hairline">
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      spotlight.zeroAdNative ? 'bg-[#E5A93C]' : 'bg-[#9A968E]'
                    }`}
                    aria-hidden="true"
                  />
                  {spotlight.zeroAdNative
                    ? dict.watch.zeroAdBadge
                    : dict.watch.studioEmbedBadge}
                </span>
              </div>

              <span className="absolute inset-0 flex items-center justify-center">
                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#E5A93C] text-[#09090B] shadow-2xl transition-transform duration-200 group-hover:scale-110">
                  <Play className="ml-1 h-7 w-7 fill-current" aria-hidden="true" />
                </span>
              </span>
            </Link>

            <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-5">
              <div>
                <div className="flex flex-wrap items-center gap-3 font-mono text-xs tabular-nums text-[#A6A29A]">
                  <span className="text-[#E5A93C]">{spotlight.year}</span>
                  <span>·</span>
                  <span>{spotlight.director}</span>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-[#F5F2EB]">
                    <Star className="h-3.5 w-3.5 fill-[#E5A93C] text-[#E5A93C]" aria-hidden="true" />
                    {spotlight.rating.toFixed(1)} TMDB
                  </span>
                </div>

                <h3 className="mt-2.5 text-2xl font-extrabold tracking-tight text-[#F5F2EB] sm:text-3xl">
                  {spotlight.title}
                </h3>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {spotlight.genres.map((genre) => (
                    <span
                      key={genre}
                      className="rounded-md bg-white/[0.04] px-2.5 py-1 text-xs font-medium text-[#D4D0C8] hairline"
                    >
                      {genre}
                    </span>
                  ))}
                </div>

                <p className="mt-4 text-sm leading-relaxed text-[#D4D0C8]">
                  {spotlight.synopsis}
                </p>

                <p className="mt-3 border-l-2 border-[#E5A93C]/60 pl-3 font-serif text-sm italic text-[#A6A29A]">
                  {spotlight.curatorNote}
                </p>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link
                  href={`/watch/${spotlight.slug}?play=1`}
                  className="inline-flex min-h-12 items-center gap-2 rounded-md bg-[#E5A93C] px-6 text-sm font-bold text-[#09090B] transition-colors hover:bg-[#F2BE5C]"
                >
                  <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                  <span>{dict.watch.watchFullFilmBtn}</span>
                </Link>
                {spotlight.isDirectTmdbMatch !== false && (
                  <Link
                    href={`/movie/${spotlight.tmdbId}`}
                    className="inline-flex min-h-12 items-center rounded-md border border-white/15 bg-white/[0.03] px-4 text-xs font-semibold text-[#F5F2EB] transition-colors hover:border-[#E5A93C]/50 hover:text-[#E5A93C]"
                  >
                    {dict.watch.theater.openDossier}
                  </Link>
                )}
              </div>
            </div>
          </div>
        </article>
      )}

      {/* Layer 1: Taste DNA Smart Recommendations Strip */}
      {activeCategory === 'all' && !activeMood && !nativeOnly && tastePicks.length > 0 && (
        <div className="space-y-4 rounded-2xl bg-[#0D0D12] p-5 hairline sm:p-6">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[#E5A93C]">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Taste DNA Match</span>
              </p>
              <h3 className="mt-1 text-xl font-bold text-[#F5F2EB]">
                {dict.watch.recommendedTitle}
              </h3>
              <p className="mt-0.5 text-xs text-[#A6A29A]">{dict.watch.recommendedSubtitle}</p>
            </div>
            <Link
              href="/watchlist"
              className="text-xs font-semibold text-[#E5A93C] hover:underline"
            >
              {dict.footer.links.vaultTasteDna} →
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {tastePicks.map(({ film, reason }) => (
              <Link
                key={film.slug}
                href={`/watch/${film.slug}?play=1`}
                className="group flex flex-col overflow-hidden rounded-xl bg-[#101015] hairline transition-colors hover:border-[#E5A93C]/50"
              >
                <div className="relative aspect-video w-full overflow-hidden bg-[#181820]">
                  <Image
                    src={getBackdropUrl(film.backdropPath, 'w780')}
                    alt={film.title}
                    fill
                    sizes="(max-width: 640px) 100vw, 25vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded bg-[#070709]/90 px-2 py-0.5 font-mono text-[10px] font-semibold tabular-nums text-[#F5F2EB]">
                    <Star className="h-3 w-3 fill-[#E5A93C] text-[#E5A93C]" aria-hidden="true" />
                    {film.rating.toFixed(1)}
                  </span>
                </div>
                <div className="flex flex-1 flex-col justify-between p-3.5">
                  <div>
                    <p className="line-clamp-1 text-sm font-bold text-[#F5F2EB] group-hover:text-[#E5A93C]">
                      {film.title}
                    </p>
                    <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-[#A6A29A]">
                      {reason}
                    </p>
                  </div>
                  <p className="mt-2 font-mono text-[10px] tabular-nums text-[#A6A29A]">
                    {film.runtimeMinutes} {dict.home.minUnit} ·{' '}
                    <span className={film.zeroAdNative ? 'text-[#E5A93C]' : 'text-[#A6A29A]'}>
                      {film.zeroAdNative ? dict.watch.zeroAdBadge : dict.watch.studioEmbedBadge}
                    </span>
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Screening Catalog Grid */}
      {gridItems.length > 0 && (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {gridItems.map((film) => (
            <article
              key={film.slug}
              className="group flex flex-col overflow-hidden rounded-xl bg-[#101015] hairline transition-colors hover:border-[#E5A93C]/50"
            >
              <Link
                href={`/watch/${film.slug}?play=1`}
                className="relative block aspect-video w-full overflow-hidden bg-[#181820]"
              >
                <Image
                  src={getBackdropUrl(film.backdropPath, 'w780')}
                  alt={film.title}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#101015] via-black/25 to-transparent" />

                <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-md bg-[#070709]/90 px-2 py-1 font-mono text-[10px] font-semibold tabular-nums text-[#E5A93C] hairline">
                  <Clock className="h-3 w-3" aria-hidden="true" />
                  {film.runtimeMinutes} {dict.home.minUnit}
                </span>

                <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-md bg-[#070709]/90 px-2 py-1 font-mono text-[10px] font-semibold tabular-nums text-[#F5F2EB] hairline">
                  <Star className="h-3 w-3 fill-[#E5A93C] text-[#E5A93C]" aria-hidden="true" />
                  {film.rating.toFixed(1)}
                </span>

                <span className="absolute inset-0 flex items-center justify-center">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#E5A93C] text-[#09090B] shadow-xl transition-transform duration-200 group-hover:scale-110">
                    <Play className="ml-0.5 h-5 w-5 fill-current" aria-hidden="true" />
                  </span>
                </span>
              </Link>

              <div className="flex flex-1 flex-col justify-between p-4">
                <div>
                  <div className="flex items-center justify-between gap-2 font-mono text-[11px] tabular-nums text-[#A6A29A]">
                    <span className="truncate">
                      {film.year} · {film.director}
                    </span>
                  </div>
                  <Link
                    href={`/watch/${film.slug}`}
                    className="mt-1 line-clamp-1 text-base font-bold text-[#F5F2EB] transition-colors hover:text-[#E5A93C]"
                  >
                    {film.title}
                  </Link>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#A6A29A]">
                    {film.synopsis}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/[0.07] pt-3">
                  <span className="inline-flex items-center gap-1.5 truncate text-[11px] font-medium text-[#A6A29A]">
                    <span
                      className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                        film.zeroAdNative ? 'bg-[#E5A93C]' : 'bg-[#9A968E]'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="truncate">
                      {film.zeroAdNative ? dict.watch.zeroAdBadge : dict.watch.studioEmbedBadge}
                    </span>
                  </span>

                  <Link
                    href={`/watch/${film.slug}?play=1`}
                    className="inline-flex min-h-9 shrink-0 items-center gap-1 rounded-md bg-white/[0.06] px-3 text-xs font-semibold text-[#F5F2EB] transition-colors hover:bg-[#E5A93C] hover:text-[#09090B]"
                  >
                    <Play className="h-3 w-3 fill-current" aria-hidden="true" />
                    <span>{dict.home.watchNow}</span>
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
