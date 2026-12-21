'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Bookmark, Check, Info, Pause, Play, Star } from 'lucide-react';
import type { HeroSpotlightItem } from '@/lib/tmdb/types';
import { getBackdropUrl } from '@/lib/tmdb/images';
import { usePreferences } from '@/components/providers/PreferencesProvider';
import { useWatchlist } from '@/features/watchlist/WatchlistContext';
import { useTrailer } from '@/features/catalog/TrailerContext';

const SLIDE_INTERVAL_MS = 8500;

export function HeroSpotlight({ items }: { items: HeroSpotlightItem[] }) {
  const prefersReduced = useReducedMotion();
  const { dict } = usePreferences();
  const { isInWatchlist, toggleWatchlist } = useWatchlist();
  const { openTrailer } = useTrailer();

  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(Boolean(prefersReduced));

  useEffect(() => {
    if (prefersReduced) setIsPaused(true);
  }, [prefersReduced]);

  useEffect(() => {
    if (isPaused || items.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % items.length);
    }, SLIDE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [isPaused, items.length]);

  if (!items || items.length === 0) return null;

  const current = items[activeIndex];
  const saved = isInWatchlist(current.id, current.mediaType);

  return (
    <section
      aria-label="Featured cinema spotlight"
      className="relative flex min-h-[76dvh] w-full items-end overflow-hidden bg-[#070709] pt-24 md:min-h-[86dvh] md:max-h-[840px]"
    >
      {/* Full-Bleed Cinema Backdrop */}
      <AnimatePresence mode="wait">
        <motion.div
          key={current.id}
          initial={prefersReduced ? { opacity: 1 } : { opacity: 0, scale: 1.02 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0"
        >
          <Image
            src={getBackdropUrl(current.backdropPath, 'w1280')}
            alt={current.title}
            fill
            priority={activeIndex === 0}
            fetchPriority={activeIndex === 0 ? 'high' : 'auto'}
            sizes="100vw"
            className="object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#070709] via-[#070709]/55 to-[#070709]/25" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#070709]/95 via-[#070709]/45 to-transparent" />
          <div className="cinema-grain pointer-events-none absolute inset-0" />
        </motion.div>
      </AnimatePresence>

      {/* Calm Minimalist Editorial Foreground */}
      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-4 pb-12 sm:px-6 md:pb-16 lg:px-10">
        <div className="grid grid-cols-1 items-end gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={`meta-${current.id}`}
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
                transition={{ duration: 0.32, ease: [0.2, 0, 0, 1] }}
              >
                <div className="mb-3 flex items-center gap-3 font-mono text-xs tabular-nums text-[#E5A93C]">
                  <span>
                    {String(activeIndex + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
                  </span>
                  {current.releaseYear && (
                    <span className="text-[#A6A29A]">{current.releaseYear}</span>
                  )}
                  {current.rating > 0 && (
                    <span className="inline-flex items-center gap-1 text-[#F5F2EB]">
                      <Star className="h-3.5 w-3.5 fill-[#E5A93C] text-[#E5A93C]" aria-hidden="true" />
                      {current.rating.toFixed(1)} {dict.hero.tmdbScore}
                    </span>
                  )}
                </div>

                <h1 className="max-w-3xl text-balance text-4xl font-extrabold tracking-[-0.035em] text-[#F5F2EB] sm:text-5xl md:text-6xl lg:text-[4.25rem] lg:leading-[1.03]">
                  {current.title}
                </h1>

                {current.genres.length > 0 && (
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    {current.genres.map((genre) => (
                      <span
                        key={genre}
                        className="rounded-md bg-[#101015]/90 px-2.5 py-1 text-xs font-medium text-[#F5F2EB] hairline"
                      >
                        {genre}
                      </span>
                    ))}
                  </div>
                )}

                <p className="mt-4 line-clamp-3 max-w-[58ch] text-base leading-relaxed text-[#D4D0C8]">
                  {current.overview}
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      openTrailer({
                        id: current.id,
                        mediaType: current.mediaType,
                        title: current.title,
                        initialVideoKey: current.trailerKey,
                      })
                    }
                    className="inline-flex min-h-12 items-center gap-2.5 rounded-md bg-[#E5A93C] px-6 text-sm font-bold text-[#09090B] transition-colors hover:bg-[#F2BE5C]"
                  >
                    <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                    <span>{dict.hero.watchTrailer}</span>
                  </button>

                  <Link
                    href={`/${current.mediaType}/${current.id}`}
                    className="inline-flex min-h-12 items-center gap-2 rounded-md border border-white/20 bg-[#101015]/85 px-5 text-sm font-semibold text-[#F5F2EB] transition-colors hover:border-white/35 hover:bg-[#181820]"
                  >
                    <Info className="h-4 w-4" aria-hidden="true" />
                    <span>{dict.hero.details}</span>
                  </Link>

                  <button
                    type="button"
                    onClick={() =>
                      toggleWatchlist({
                        id: current.id,
                        mediaType: current.mediaType,
                        title: current.title,
                        posterPath: current.posterPath,
                        releaseYear: current.releaseYear,
                        rating: current.rating,
                      })
                    }
                    className={`inline-flex min-h-12 items-center gap-2 rounded-md px-4 text-sm font-semibold transition-colors ${
                      saved
                        ? 'border border-[#E5A93C]/50 bg-[#E5A93C]/15 text-[#E5A93C]'
                        : 'border border-white/15 bg-[#070709]/80 text-[#F5F2EB] hover:border-white/30'
                    }`}
                  >
                    {saved ? (
                      <Check className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Bookmark className="h-4 w-4" aria-hidden="true" />
                    )}
                    <span>{saved ? dict.hero.inWatchlist : dict.hero.addToWatchlist}</span>
                  </button>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Right: Clean Slide Index + Pause Control */}
          <div className="flex flex-col items-start gap-2.5 lg:col-span-4 lg:items-end">
            <div className="flex w-full max-w-sm flex-col gap-1.5">
              {items.map((slide, idx) => {
                const selected = idx === activeIndex;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-current={selected ? 'true' : undefined}
                    className={`flex min-h-11 w-full items-center justify-between gap-3 rounded-md px-3.5 text-left transition-colors ${
                      selected
                        ? 'bg-[#181820]/95 text-[#F5F2EB] hairline-gold'
                        : 'bg-[#070709]/70 text-[#A6A29A] hairline hover:bg-[#101015] hover:text-[#F5F2EB]'
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <span
                        className={`font-mono text-xs tabular-nums ${
                          selected ? 'text-[#E5A93C]' : 'text-[#9A968E]'
                        }`}
                      >
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="truncate text-xs font-medium sm:text-sm">
                        {slide.title}
                      </span>
                    </span>
                    <span className="shrink-0 font-mono text-[11px] tabular-nums text-[#A6A29A]">
                      {slide.rating > 0 ? slide.rating.toFixed(1) : ''}
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setIsPaused((prev) => !prev)}
              aria-label={isPaused ? dict.hero.playSlideshow : dict.hero.pauseSlideshow}
              className="inline-flex h-11 items-center gap-2 rounded-md border border-white/10 bg-[#070709]/80 px-3.5 font-mono text-xs text-[#A6A29A] transition-colors hover:border-white/25 hover:text-[#F5F2EB]"
            >
              {isPaused ? (
                <>
                  <Play className="h-3.5 w-3.5 text-[#E5A93C]" aria-hidden="true" />
                  <span>{dict.hero.paused}</span>
                </>
              ) : (
                <>
                  <Pause className="h-3.5 w-3.5 text-[#E5A93C]" aria-hidden="true" />
                  <span>{dict.hero.auto}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
