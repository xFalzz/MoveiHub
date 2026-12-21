'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Calendar, Play } from 'lucide-react';
import { formatDate, getBackdropUrl } from '@/lib/tmdb/images';
import type { MediaItem } from '@/lib/tmdb/types';
import { usePreferences } from '@/components/providers/PreferencesProvider';
import { useTrailer } from '@/features/catalog/TrailerContext';

export function UpcomingCalendarRail({ items }: { items: MediaItem[] }) {
  const { locale, dict } = usePreferences();
  const { openTrailer } = useTrailer();

  const valid = items.filter((m) => m.backdrop_path).slice(0, 6);
  if (valid.length === 0) return null;

  return (
    <section
      aria-label="Upcoming release calendar"
      className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10"
    >
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-1.5 font-mono text-[11px] uppercase tracking-[0.22em] text-[#E5A93C]">
            Premiere Calendar
          </p>
          <h2 className="text-2xl font-bold tracking-tight text-[#F5F2EB] sm:text-3xl">
            {dict.home.upcomingTitle}
          </h2>
          <p className="mt-1 text-sm text-[#A6A29A]">{dict.home.upcomingSubtitle}</p>
        </div>

        <Link
          href="/movies/upcoming"
          className="inline-flex h-11 items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-4 text-xs font-semibold text-[#F5F2EB] transition-colors hover:border-[#E5A93C]/50 hover:text-[#E5A93C]"
        >
          <span>{dict.home.viewAll}</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>

      {/* Landscape Premiere Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {valid.map((movie) => {
          const title = movie.title || movie.name || 'Untitled';
          return (
            <article
              key={movie.id}
              className="group overflow-hidden rounded-xl bg-[#101015] hairline transition-colors hover:border-[#E5A93C]/45"
            >
              <div className="relative aspect-video w-full overflow-hidden bg-[#181820]">
                <Link href={`/movie/${movie.id}`} className="block h-full w-full">
                  <Image
                    src={getBackdropUrl(movie.backdrop_path, 'w780')}
                    alt={title}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#101015] via-black/25 to-transparent" />
                </Link>

                <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-md bg-black/80 px-2.5 py-1 font-mono text-[11px] font-medium tabular-nums text-[#E5A93C] backdrop-blur-sm hairline">
                  <Calendar className="h-3 w-3" aria-hidden="true" />
                  {formatDate(movie.release_date, locale)}
                </span>

                <button
                  type="button"
                  onClick={() => openTrailer({ id: movie.id, mediaType: 'movie', title })}
                  aria-label={`Play trailer for ${title}`}
                  className="absolute bottom-3 right-3 inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#E5A93C] text-[#09090B] shadow-lg transition-transform hover:scale-105"
                >
                  <Play className="ml-0.5 h-4 w-4 fill-current" aria-hidden="true" />
                </button>
              </div>

              <div className="p-4">
                <Link
                  href={`/movie/${movie.id}`}
                  className="line-clamp-1 text-base font-bold text-[#F5F2EB] transition-colors hover:text-[#E5A93C]"
                >
                  {title}
                </Link>
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#A6A29A]">
                  {movie.overview || 'Release synopsis coming soon.'}
                </p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
