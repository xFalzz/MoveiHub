'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Clock, Film, Play, Star } from 'lucide-react';
import {
  localizeScreeningFilm,
  SCREENING_CATALOG,
  type ScreeningFilm,
} from '@/lib/watch/catalog';
import { getBackdropUrl } from '@/lib/tmdb/images';
import { usePreferences } from '@/components/providers/PreferencesProvider';

export function ScreeningRoomBand({ films = SCREENING_CATALOG }: { films?: ScreeningFilm[] }) {
  const { locale, dict } = usePreferences();

  const picks = films
    .filter((f) => f.featured)
    .slice(0, 6)
    .map((f) => localizeScreeningFilm(f, locale));

  return (
    <section
      aria-label={dict.home.screeningBandTitle}
      className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10"
    >
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#E5A93C]">
            <Film className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{dict.home.screeningBandBadge}</span>
          </p>
          <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-[#F5F2EB] sm:text-3xl">
            {dict.home.screeningBandTitle}
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-[#A6A29A]">
            {dict.home.screeningBandSubtitle}
          </p>
        </div>

        <Link
          href="/watch"
          className="inline-flex h-11 items-center gap-1.5 rounded-md bg-[#E5A93C] px-4 text-xs font-bold text-[#09090B] transition-colors hover:bg-[#F2BE5C]"
        >
          <span>
            {dict.home.screeningBandCta} ({films.length})
          </span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {picks.map((film) => (
          <article
            key={film.slug}
            className="group overflow-hidden rounded-xl bg-[#101015] hairline transition-colors hover:border-[#E5A93C]/50"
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

              <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-md bg-[#070709]/90 px-2.5 py-1 font-mono text-[10px] font-semibold tabular-nums text-[#E5A93C] hairline">
                <Clock className="h-3 w-3" aria-hidden="true" />
                {dict.watch.fullFilmBadge} · {film.runtimeMinutes} {dict.home.minUnit}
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

            <div className="p-4">
              <div className="flex items-center justify-between gap-2">
                <Link
                  href={`/watch/${film.slug}?play=1`}
                  className="line-clamp-1 text-base font-bold text-[#F5F2EB] transition-colors hover:text-[#E5A93C]"
                >
                  {film.title}
                </Link>
                <span className="shrink-0 font-mono text-xs tabular-nums text-[#A6A29A]">
                  {film.year}
                </span>
              </div>
              <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#A6A29A]">
                {film.synopsis}
              </p>
              <div className="mt-3 flex items-center justify-between gap-2 pt-1 text-[11px]">
                <span className="inline-flex items-center gap-1.5 truncate font-medium text-[#A6A29A]">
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
                  className="shrink-0 font-semibold text-[#E5A93C] hover:underline"
                >
                  {dict.home.watchNow} →
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
