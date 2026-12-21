'use client';

import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowLeftRight,
  Bookmark,
  Check,
  Clock,
  ExternalLink,
  Film,
  Lightbulb,
  LightbulbOff,
  Loader2,
  Play,
  ShieldCheck,
  Sparkles,
  Star,
} from 'lucide-react';
import {
  localizeScreeningFilm,
  SCREENING_CATALOG,
  type ScreeningFilm,
} from '@/lib/watch/catalog';
import { getDoubleFeatureCompanion } from '@/lib/watch/recommendations';
import { getBackdropUrl } from '@/lib/tmdb/images';
import { usePreferences } from '@/components/providers/PreferencesProvider';
import { useWatchlist } from '@/features/watchlist/WatchlistContext';
import { useMoveiBot } from '@/features/ai-agents/MoveiBotContext';
import { ConciergeMark } from '@/components/brand/MoveiHubLogo';
import {
  NativeCinemaPlayer,
  type SubtitleTrackOption,
} from '@/features/watch/NativeCinemaPlayer';

interface StreamAuthResponse {
  slug: string;
  countryCode: string;
  accessTier: string;
  isCommercialAllowed: boolean;
  zeroAdNative: boolean;
  hlsUrl: string | null;
  directMp4Url: string | null;
  fallbackYoutubeId: string | null;
  archiveUrl: string | null;
  subtitles: SubtitleTrackOption[];
  token: string;
  expiresAt: string;
}

export function ScreeningTheater({
  film,
  allFilms = SCREENING_CATALOG,
  initialAutoPlay = false,
}: {
  film: ScreeningFilm;
  allFilms?: ScreeningFilm[];
  initialAutoPlay?: boolean;
}) {
  const { locale, dict } = usePreferences();
  const { isInWatchlist, toggleWatchlist, recordView } = useWatchlist();
  const { openBot, setActiveTitle } = useMoveiBot();

  const [isPlaying, setIsPlaying] = useState(initialAutoPlay);
  const [cinemaMode, setCinemaMode] = useState(false);
  const [streamAuth, setStreamAuth] = useState<StreamAuthResponse | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [preferAlternateEmbed, setPreferAlternateEmbed] = useState(false);

  const localized = useMemo(() => localizeScreeningFilm(film, locale), [film, locale]);
  const doubleFeature = useMemo(
    () => getDoubleFeatureCompanion(film, locale, allFilms),
    [film, locale, allFilms]
  );
  const saved = isInWatchlist(film.tmdbId, 'movie');

  const upNext = useMemo(
    () =>
      allFilms
        .filter((item) => item.slug !== film.slug && item.slug !== doubleFeature?.companion.slug)
        .sort((a, b) => {
          if (a.category === film.category && b.category !== film.category) return -1;
          if (b.category === film.category && a.category !== film.category) return 1;
          return b.rating - a.rating;
        })
        .slice(0, 8)
        .map((item) => localizeScreeningFilm(item, locale)),
    [allFilms, film.slug, film.category, doubleFeature?.companion.slug, locale]
  );

  useEffect(() => {
    setIsPlaying(initialAutoPlay);
    setStreamAuth(null);
    setAuthError(null);
    setPreferAlternateEmbed(false);
  }, [film.slug, initialAutoPlay]);

  // Authorize playback session via server-side signed stream API whenever user plays
  useEffect(() => {
    if (!isPlaying) return;
    let cancelled = false;
    setAuthLoading(true);
    setAuthError(null);

    fetch(`/api/stream/authorize?slug=${encodeURIComponent(film.slug)}`, {
      cache: 'no-store',
    })
      .then(async (res) => {
        const data = (await res.json()) as StreamAuthResponse & { error?: string };
        if (!res.ok) {
          throw new Error(data.error || 'Playback authorization failed.');
        }
        return data;
      })
      .then((data) => {
        if (!cancelled) {
          setStreamAuth(data);
          setAuthLoading(false);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setAuthError(err instanceof Error ? err.message : 'Unable to authorize stream.');
          setAuthLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [isPlaying, film.slug]);

  useEffect(() => {
    if (film.isDirectTmdbMatch !== false) {
      recordView({
        id: film.tmdbId,
        mediaType: 'movie',
        title: film.title,
        posterPath: film.posterPath,
        releaseYear: String(film.year),
        rating: film.rating,
      });
      setActiveTitle({
        id: film.tmdbId,
        mediaType: 'movie',
        title: film.title,
        year: String(film.year),
      });
    }
    return () => setActiveTitle(null);
  }, [film, recordView, setActiveTitle]);

  useEffect(() => {
    if (!cinemaMode) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCinemaMode(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [cinemaMode]);

  const canUseNative = Boolean(streamAuth?.hlsUrl || streamAuth?.directMp4Url);
  const usingNativePlayer = canUseNative && !preferAlternateEmbed;
  const activeYoutubeId = streamAuth?.fallbackYoutubeId ?? film.youtubeId ?? null;

  return (
    <div className="min-h-screen bg-[#070709] pt-24 pb-16">
      {/* Cinema Mode Lights-Off Backdrop */}
      {cinemaMode && (
        <div
          aria-hidden="true"
          onClick={() => setCinemaMode(false)}
          className="fixed inset-0 z-40 bg-black/92 transition-opacity"
        />
      )}

      <div className="mx-auto max-w-[1440px] space-y-8 px-4 sm:px-6 lg:px-10">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/watch"
            className="inline-flex min-h-11 items-center gap-2 rounded-md border border-white/15 bg-[#101015] px-4 text-xs font-semibold text-[#F5F2EB] transition-colors hover:border-[#E5A93C]/50 hover:text-[#E5A93C]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{dict.watch.theater.backToRoom}</span>
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            {canUseNative && activeYoutubeId && (
              <button
                type="button"
                onClick={() => setPreferAlternateEmbed((prev) => !prev)}
                className="inline-flex min-h-11 items-center rounded-md border border-white/15 bg-[#101015] px-3.5 text-xs font-semibold text-[#A6A29A] transition-colors hover:border-[#E5A93C]/50 hover:text-[#F5F2EB]"
              >
                {preferAlternateEmbed
                  ? dict.watch.theater.switchToNative
                  : dict.watch.theater.switchToAlt}
              </button>
            )}

            <button
              type="button"
              onClick={() => setCinemaMode((prev) => !prev)}
              className={`relative z-50 inline-flex min-h-11 items-center gap-2 rounded-md px-4 text-xs font-semibold transition-colors ${
                cinemaMode
                  ? 'bg-[#E5A93C] text-[#09090B]'
                  : 'border border-white/15 bg-[#101015] text-[#F5F2EB] hover:border-[#E5A93C]/50 hover:text-[#E5A93C]'
              }`}
            >
              {cinemaMode ? (
                <>
                  <Lightbulb className="h-4 w-4" aria-hidden="true" />
                  <span>{dict.watch.theater.cinemaModeOn}</span>
                </>
              ) : (
                <>
                  <LightbulbOff className="h-4 w-4 text-[#E5A93C]" aria-hidden="true" />
                  <span>{dict.watch.theater.cinemaModeOff}</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Main Theater + Up Next Split */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left: Player Stage + Film Details */}
          <div className="space-y-6 lg:col-span-8">
            <div
              className={`relative overflow-hidden rounded-2xl bg-black hairline-strong shadow-2xl ${
                cinemaMode ? 'z-50 ring-1 ring-[#E5A93C]/40' : ''
              }`}
            >
              <div className="relative aspect-video w-full bg-black">
                {!isPlaying ? (
                  <button
                    type="button"
                    onClick={() => setIsPlaying(true)}
                    aria-label={`${dict.watch.theater.pressToPlay}: ${film.title}`}
                    className="group relative block h-full w-full text-left"
                  >
                    <Image
                      src={getBackdropUrl(film.backdropPath, 'w1280')}
                      alt={film.title}
                      fill
                      priority
                      sizes="(max-width: 1024px) 100vw, 66vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/30" />

                    <div className="absolute left-4 top-4 flex flex-wrap gap-2">
                      {localized.zeroAdNative && (
                        <span className="inline-flex items-center gap-1.5 rounded-md bg-[#070709]/90 px-2.5 py-1 font-mono text-[11px] font-semibold text-[#F5F2EB] hairline">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#E5A93C]" aria-hidden="true" />
                          <span>{dict.watch.zeroAdBadge}</span>
                        </span>
                      )}
                    </div>

                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 px-4 text-center">
                      <span className="flex h-20 w-20 items-center justify-center rounded-full bg-[#E5A93C] text-[#09090B] shadow-2xl transition-transform duration-200 group-hover:scale-110">
                        <Play className="ml-1 h-8 w-8 fill-current" aria-hidden="true" />
                      </span>
                      <div className="space-y-1">
                        <p className="text-sm font-bold text-[#F5F2EB] sm:text-base">
                          {dict.watch.theater.pressToPlay}
                        </p>
                        <p className="font-mono text-xs tabular-nums text-[#D4D0C8]">
                          {film.title} ({film.year}) · {film.runtimeMinutes} {dict.home.minUnit}
                        </p>
                      </div>
                    </div>
                  </button>
                ) : authLoading ? (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-[#070709] px-6 text-center">
                    <Loader2 className="h-9 w-9 animate-spin text-[#E5A93C]" aria-hidden="true" />
                    <p className="text-xs font-medium text-[#D4D0C8]">
                      {dict.watch.theater.authorizingStream}
                    </p>
                  </div>
                ) : authError ? (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-4 bg-[#070709] px-6 text-center">
                    <p className="max-w-md text-sm text-[#D4D0C8]">{authError}</p>
                    <button
                      type="button"
                      onClick={() => {
                        setIsPlaying(false);
                        window.setTimeout(() => setIsPlaying(true), 50);
                      }}
                      className="inline-flex min-h-11 items-center rounded-md bg-[#E5A93C] px-4 text-xs font-bold text-[#09090B] hover:bg-[#F2BE5C]"
                    >
                      {dict.common.retry}
                    </button>
                  </div>
                ) : usingNativePlayer && streamAuth ? (
                  <NativeCinemaPlayer
                    slug={film.slug}
                    title={film.title}
                    posterUrl={getBackdropUrl(film.backdropPath, 'w1280')}
                    hlsUrl={streamAuth.hlsUrl}
                    directMp4Url={streamAuth.directMp4Url}
                    subtitles={streamAuth.subtitles}
                    fallbackYoutubeId={streamAuth.fallbackYoutubeId}
                    onFallbackToOfficialEmbed={() => setPreferAlternateEmbed(true)}
                  />
                ) : activeYoutubeId ? (
                  <iframe
                    key={activeYoutubeId}
                    src={`https://www.youtube-nocookie.com/embed/${activeYoutubeId}?autoplay=1&rel=0&modestbranding=1`}
                    title={`${film.title} (${film.year})`}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                    allowFullScreen
                    className="h-full w-full border-0"
                  />
                ) : null}
              </div>

              {/* Verified License & Direct Source Footer */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-[#101015] px-4 py-3 text-xs sm:px-5">
                <div className="flex flex-wrap items-center gap-2 text-[#D4D0C8]">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-[#E5A93C]" aria-hidden="true" />
                  <span className="font-semibold text-[#F5F2EB]">{localized.licenseLabel}</span>
                  <span className="text-[#9A968E]">·</span>
                  <span className="text-[#A6A29A]">
                    {dict.watch.theater.rightsHolder}: {film.rightsHolder}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {film.isCommercialAllowed === false && (
                    <span className="rounded bg-[#E5A93C]/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#E5A93C]">
                      {dict.watch.theater.nonCommercialNotice}
                    </span>
                  )}
                  {film.archiveUrl && (
                    <a
                      href={film.archiveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-[#A6A29A] hover:text-[#F5F2EB] hover:underline"
                    >
                      <span>{dict.watch.theater.archiveMirror}</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}
                  {film.youtubeId && (
                    <a
                      href={`https://www.youtube.com/watch?v=${film.youtubeId}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-[#E5A93C] hover:underline"
                    >
                      <span>{dict.watch.theater.watchOnYoutube}</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </div>
            </div>

            <p className="text-xs text-[#9A968E]">{dict.watch.theater.embedFallbackHint}</p>

            {/* Film Header & Actions */}
            <div className="space-y-5 rounded-2xl bg-[#101015] p-6 hairline">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5 font-mono text-xs tabular-nums text-[#A6A29A]">
                    <span className="inline-flex items-center gap-1 font-semibold text-[#E5A93C]">
                      <Film className="h-3.5 w-3.5" aria-hidden="true" />
                      {dict.watch.fullFilmBadge}
                    </span>
                    <span>·</span>
                    <span>{film.year}</span>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      {film.runtimeMinutes} {dict.home.minUnit}
                    </span>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1 font-semibold text-[#F5F2EB]">
                      <Star className="h-3.5 w-3.5 fill-[#E5A93C] text-[#E5A93C]" aria-hidden="true" />
                      {film.rating.toFixed(1)} TMDB
                    </span>
                  </div>

                  <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[#F5F2EB] sm:text-4xl">
                    {film.title}
                  </h1>
                  <p className="mt-1 text-sm text-[#A6A29A]">
                    {dict.detail.director}: <span className="text-[#F5F2EB]">{film.director}</span> ·{' '}
                    {localized.country}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {localized.genres.map((genre) => (
                  <span
                    key={genre}
                    className="rounded-md bg-white/[0.04] px-3 py-1 text-xs font-medium text-[#D4D0C8] hairline"
                  >
                    {genre}
                  </span>
                ))}
              </div>

              {/* Action Strip */}
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                {film.isDirectTmdbMatch !== false && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        toggleWatchlist({
                          id: film.tmdbId,
                          mediaType: 'movie',
                          title: film.title,
                          posterPath: film.posterPath,
                          releaseYear: String(film.year),
                          rating: film.rating,
                        })
                      }
                      className={`inline-flex min-h-11 items-center gap-2 rounded-md px-4 text-xs font-semibold transition-colors ${
                        saved
                          ? 'border border-[#E5A93C]/50 bg-[#E5A93C]/15 text-[#E5A93C]'
                          : 'border border-white/15 bg-white/[0.04] text-[#F5F2EB] hover:border-white/30'
                      }`}
                    >
                      {saved ? (
                        <Check className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Bookmark className="h-4 w-4" aria-hidden="true" />
                      )}
                      <span>{saved ? dict.detail.inWatchlist : dict.detail.addToWatchlist}</span>
                    </button>

                    <Link
                      href={`/movie/${film.tmdbId}`}
                      className="inline-flex min-h-11 items-center rounded-md border border-white/15 bg-white/[0.04] px-4 text-xs font-semibold text-[#F5F2EB] transition-colors hover:border-[#E5A93C]/50 hover:text-[#E5A93C]"
                    >
                      {dict.watch.theater.openDossier}
                    </Link>

                    <Link
                      href={`/compare?a=movie:${film.tmdbId}`}
                      className="inline-flex min-h-11 items-center gap-1.5 rounded-md border border-white/15 bg-white/[0.04] px-4 text-xs font-semibold text-[#F5F2EB] transition-colors hover:border-[#E5A93C]/50 hover:text-[#E5A93C]"
                    >
                      <ArrowLeftRight className="h-3.5 w-3.5 text-[#E5A93C]" aria-hidden="true" />
                      <span>{dict.watch.theater.compareTitle}</span>
                    </Link>
                  </>
                )}

                <button
                  type="button"
                  onClick={() =>
                    openBot(
                      locale === 'id'
                        ? `Berikan analisis bebas spoiler tentang "${film.title}" (${film.year}) karya ${film.director}, konteks sejarahnya, dan 3 film serupa yang bisa saya tonton.`
                        : `Give me a spoiler-free breakdown of "${film.title}" (${film.year}) by ${film.director}, its significance in cinema history, and 3 similar recommendations.`,
                      film.isDirectTmdbMatch !== false
                        ? { id: film.tmdbId, mediaType: 'movie', title: film.title, year: String(film.year) }
                        : undefined
                    )
                  }
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-md bg-[#E5A93C] px-4 text-xs font-bold text-[#09090B] transition-colors hover:bg-[#F2BE5C]"
                >
                  <ConciergeMark className="h-4 w-4" />
                  <span>{dict.watch.theater.askAi}</span>
                </button>
              </div>

              <div className="space-y-4 border-t border-white/[0.08] pt-5">
                <div>
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-[#E5A93C]">
                    {dict.detail.overview}
                  </h2>
                  <p className="mt-2 max-w-[70ch] text-sm leading-relaxed text-[#D4D0C8] sm:text-base">
                    {localized.synopsis}
                  </p>
                </div>

                <div className="rounded-xl bg-[#070709] p-4 hairline">
                  <p className="text-xs font-semibold text-[#E5A93C]">
                    {dict.watch.theater.curatorNote}
                  </p>
                  <p className="mt-1.5 font-serif text-base italic leading-relaxed text-[#F5F2EB]">
                    {localized.curatorNote}
                  </p>
                </div>
              </div>
            </div>

            {/* Layer 2: Curated Double-Feature Pairing Card */}
            {doubleFeature && (
              <section
                aria-label={dict.watch.theater.doubleFeatureTitle}
                className="overflow-hidden rounded-2xl bg-[#101015] p-5 hairline-gold sm:p-6"
              >
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#E5A93C]">
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  <span>{dict.watch.theater.doubleFeatureTitle}</span>
                </div>

                <div className="mt-4 flex flex-col gap-5 sm:flex-row sm:items-center">
                  <Link
                    href={`/watch/${doubleFeature.companion.slug}?play=1`}
                    className="group relative aspect-video w-full shrink-0 overflow-hidden rounded-xl bg-[#181820] sm:w-56"
                  >
                    <Image
                      src={getBackdropUrl(doubleFeature.companion.backdropPath, 'w780')}
                      alt={doubleFeature.companion.title}
                      fill
                      sizes="(max-width: 640px) 100vw, 224px"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <span className="absolute inset-0 flex items-center justify-center bg-black/25">
                      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#E5A93C] text-[#09090B]">
                        <Play className="ml-0.5 h-5 w-5 fill-current" aria-hidden="true" />
                      </span>
                    </span>
                  </Link>

                  <div className="min-w-0 flex-1 space-y-2.5">
                    <div>
                      <p className="font-mono text-xs tabular-nums text-[#A6A29A]">
                        {doubleFeature.companion.year} · {doubleFeature.companion.runtimeMinutes}{' '}
                        {dict.home.minUnit} · {doubleFeature.companion.rating.toFixed(1)} TMDB
                      </p>
                      <h3 className="mt-1 text-lg font-bold text-[#F5F2EB]">
                        {doubleFeature.companion.title}
                      </h3>
                    </div>
                    <p className="text-sm leading-relaxed text-[#D4D0C8]">{doubleFeature.note}</p>
                    <div className="flex flex-wrap items-center gap-2.5 pt-1">
                      <Link
                        href={`/watch/${doubleFeature.companion.slug}?play=1`}
                        className="inline-flex min-h-11 items-center gap-1.5 rounded-md bg-[#E5A93C] px-4 text-xs font-bold text-[#09090B] hover:bg-[#F2BE5C]"
                      >
                        <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                        <span>{dict.watch.theater.watchCompanion}</span>
                      </Link>
                      {doubleFeature.compareHref && (
                        <Link
                          href={doubleFeature.compareHref}
                          className="inline-flex min-h-11 items-center gap-1.5 rounded-md border border-white/15 bg-white/[0.04] px-4 text-xs font-semibold text-[#F5F2EB] hover:border-[#E5A93C]/50 hover:text-[#E5A93C]"
                        >
                          <ArrowLeftRight className="h-3.5 w-3.5 text-[#E5A93C]" aria-hidden="true" />
                          <span>{dict.watch.theater.comparePair}</span>
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              </section>
            )}
          </div>

          {/* Right: Up Next Full-Film Queue */}
          <aside className="space-y-4 lg:col-span-4">
            <h2 className="text-lg font-bold text-[#F5F2EB]">{dict.watch.theater.upNext}</h2>
            <div className="space-y-2.5">
              {upNext.map((nextFilm) => (
                <Link
                  key={nextFilm.slug}
                  href={`/watch/${nextFilm.slug}?play=1`}
                  className="group flex gap-3 rounded-xl bg-[#101015] p-2.5 hairline transition-colors hover:border-[#E5A93C]/50"
                >
                  <div className="relative aspect-video w-36 shrink-0 overflow-hidden rounded-lg bg-[#181820]">
                    <Image
                      src={getBackdropUrl(nextFilm.backdropPath, 'w780')}
                      alt={nextFilm.title}
                      fill
                      sizes="144px"
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <span className="absolute bottom-1.5 right-1.5 rounded bg-[#070709]/90 px-1.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums text-[#E5A93C]">
                      {nextFilm.runtimeMinutes} {dict.home.minUnit}
                    </span>
                  </div>

                  <div className="flex min-w-0 flex-1 flex-col justify-between py-0.5">
                    <div>
                      <p className="line-clamp-1 text-sm font-bold text-[#F5F2EB] transition-colors group-hover:text-[#E5A93C]">
                        {nextFilm.title}
                      </p>
                      <p className="mt-0.5 line-clamp-1 font-mono text-[11px] tabular-nums text-[#A6A29A]">
                        {nextFilm.year} · {nextFilm.director}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 text-[11px]">
                      <span className="inline-flex items-center gap-0.5 font-mono tabular-nums text-[#F5F2EB]">
                        <Star className="h-3 w-3 fill-[#E5A93C] text-[#E5A93C]" aria-hidden="true" />
                        {nextFilm.rating.toFixed(1)}
                      </span>
                      <span className="truncate text-[#A6A29A]">
                        {nextFilm.zeroAdNative
                          ? dict.watch.zeroAdBadge
                          : dict.watch.studioEmbedBadge}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
