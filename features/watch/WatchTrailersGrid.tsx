'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Calendar, Play, Star } from 'lucide-react';
import { formatDate, getBackdropUrl } from '@/lib/tmdb/images';
import { usePreferences } from '@/components/providers/PreferencesProvider';
import { useTrailer } from '@/features/catalog/TrailerContext';

interface TrailerShowcaseEntry {
  id: number;
  title: string;
  backdropPath: string | null;
  releaseDate: string;
  rating: number;
  trailerKey: string;
  trailerName: string;
  trailerType: string;
}

export function WatchTrailersGrid({ items }: { items: TrailerShowcaseEntry[] }) {
  const { locale, dict } = usePreferences();
  const { openTrailer } = useTrailer();

  if (items.length === 0) {
    return (
      <div className="rounded-2xl bg-[#101015] p-10 text-center text-sm text-[#A6A29A] hairline">
        {dict.watch.noTrailers}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {items.map((item, idx) => (
        <article
          key={item.id}
          className={`group overflow-hidden rounded-2xl bg-[#101015] hairline transition-colors hover:border-[#E5A93C]/50 ${
            idx === 0 ? 'md:col-span-2' : ''
          }`}
        >
          <button
            type="button"
            onClick={() =>
              openTrailer({
                id: item.id,
                mediaType: 'movie',
                title: item.title,
                initialVideoKey: item.trailerKey,
              })
            }
            aria-label={`Watch trailer for ${item.title}`}
            className="relative block aspect-video w-full overflow-hidden bg-black text-left"
          >
            <Image
              src={getBackdropUrl(item.backdropPath, idx === 0 ? 'w1280' : 'w780')}
              alt={item.title}
              fill
              priority={idx === 0}
              sizes={idx === 0 ? '(max-width: 768px) 100vw, 66vw' : '(max-width: 768px) 100vw, 33vw'}
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#101015] via-black/30 to-transparent" />

            <span className="absolute left-4 top-4 rounded-md bg-[#070709]/90 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-[#E5A93C] hairline">
              {item.trailerType}
            </span>

            <span className="absolute inset-0 flex items-center justify-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#E5A93C] text-[#09090B] shadow-2xl transition-transform duration-200 group-hover:scale-110">
                <Play className="ml-0.5 h-6 w-6 fill-current" aria-hidden="true" />
              </span>
            </span>
          </button>

          <div className="flex items-start justify-between gap-4 p-5">
            <div className="min-w-0">
              <Link
                href={`/movie/${item.id}`}
                className="line-clamp-1 text-lg font-bold text-[#F5F2EB] transition-colors hover:text-[#E5A93C]"
              >
                {item.title}
              </Link>
              <p className="mt-1 line-clamp-1 text-xs text-[#A6A29A]">{item.trailerName}</p>
              <div className="mt-2.5 flex items-center gap-3 font-mono text-[11px] tabular-nums text-[#A6A29A]">
                {item.releaseDate && (
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3 w-3 text-[#E5A93C]" aria-hidden="true" />
                    {formatDate(item.releaseDate, locale)}
                  </span>
                )}
                {item.rating > 0 && (
                  <span className="inline-flex items-center gap-1 text-[#F5F2EB]">
                    <Star className="h-3 w-3 fill-[#E5A93C] text-[#E5A93C]" aria-hidden="true" />
                    {item.rating.toFixed(1)}
                  </span>
                )}
              </div>
            </div>

            <Link
              href={`/movie/${item.id}`}
              className="inline-flex min-h-11 shrink-0 items-center rounded-lg border border-white/10 px-3 text-xs font-semibold text-[#F5F2EB] transition-colors hover:border-[#E5A93C]/50 hover:text-[#E5A93C]"
            >
              {dict.watch.whereToWatchBtn}
            </Link>
          </div>
        </article>
      ))}
    </div>
  );
}
