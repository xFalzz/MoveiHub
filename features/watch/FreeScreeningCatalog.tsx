'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Clock, Film, Play, ShieldCheck, Star } from 'lucide-react';
import {
  localizeScreeningFilm,
  SCREENING_CATALOG,
  type ScreeningCategory,
} from '@/lib/watch/catalog';
import { getBackdropUrl } from '@/lib/tmdb/images';
import { usePreferences } from '@/components/providers/PreferencesProvider';

type FilterKey = 'all' | ScreeningCategory;

export function FreeScreeningCatalog() {
  const { locale, dict } = usePreferences();
  const [activeCategory, setActiveCategory] = useState<FilterKey>('all');

  const localized = SCREENING_CATALOG.map((film) => localizeScreeningFilm(film, locale));

  const tabs: Array<{ key: FilterKey; label: string; count: number }> = [
    { key: 'all', label: dict.watch.categories.all, count: localized.length },
    {
      key: 'classics',
      label: dict.watch.categories.classics,
      count: localized.filter((f) => f.category === 'classics').length,
    },
    {
      key: 'scifi',
      label: dict.watch.categories.scifi,
      count: localized.filter((f) => f.category === 'scifi').length,
    },
    {
      key: 'indonesian',
      label: dict.watch.categories.indonesian,
      count: localized.filter((f) => f.category === 'indonesian').length,
    },
    {
      key: 'animation',
      label: dict.watch.categories.animation,
      count: localized.filter((f) => f.category === 'animation').length,
    },
  ];

  const filtered =
    activeCategory === 'all'
      ? localized
      : localized.filter((film) => film.category === activeCategory);

  const spotlight =
    activeCategory === 'all'
      ? localized.find((f) => (locale === 'id' ? f.slug === 'tilik-2018' : f.slug === 'charade-1963')) ??
        filtered[0]
      : filtered[0];

  const gridItems = filtered.filter((f) => f.slug !== spotlight?.slug);

  return (
    <section aria-label={dict.watch.screeningTitle} className="space-y-8">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-[#F5F2EB] sm:text-3xl">
            {dict.watch.screeningTitle}
          </h2>
          <p className="mt-1.5 max-w-2xl text-sm text-[#A6A29A]">
            {dict.watch.screeningSubtitle}
          </p>
        </div>

        {/* Category Filter Bar */}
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
      </div>

      {/* Featured Screening Banner */}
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
                <span className="inline-flex items-center gap-1.5 rounded-md bg-[#E5A93C] px-2.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#09090B]">
                  <Film className="h-3 w-3" aria-hidden="true" />
                  {dict.watch.fullFilmBadge} · {spotlight.runtimeMinutes} {dict.home.minUnit}
                </span>
                <span className="inline-flex items-center gap-1 rounded-md bg-[#070709]/90 px-2.5 py-1 font-mono text-[11px] text-[#F5F2EB] hairline">
                  <ShieldCheck className="h-3 w-3 text-[#10B981]" aria-hidden="true" />
                  {spotlight.licenseLabel}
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
                <Link
                  href={`/movie/${spotlight.tmdbId}`}
                  className="inline-flex min-h-12 items-center rounded-md border border-white/15 bg-white/[0.03] px-4 text-xs font-semibold text-[#F5F2EB] transition-colors hover:border-[#E5A93C]/50 hover:text-[#E5A93C]"
                >
                  {dict.watch.theater.openDossier}
                </Link>
              </div>
            </div>
          </div>
        </article>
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
                    <span>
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
                  <span className="inline-flex items-center gap-1 truncate text-[11px] font-medium text-[#10B981]">
                    <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">{film.licenseLabel}</span>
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
