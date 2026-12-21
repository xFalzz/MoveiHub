'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Bookmark, Check, Play, Star } from 'lucide-react';
import { getPosterUrl, getYear } from '@/lib/tmdb/images';
import type { MediaItem, MediaType } from '@/lib/tmdb/types';
import { useWatchlist } from '@/features/watchlist/WatchlistContext';
import { useTrailer } from '@/features/catalog/TrailerContext';

interface MediaCardProps {
  item: MediaItem;
  forcedType?: MediaType;
  rank?: number;
  priority?: boolean;
}

export function MediaCard({ item, forcedType, rank, priority = false }: MediaCardProps) {
  const { isInWatchlist, toggleWatchlist } = useWatchlist();
  const { openTrailer } = useTrailer();

  const mediaType: MediaType =
    forcedType ?? (item.media_type === 'tv' || (!item.title && Boolean(item.name)) ? 'tv' : 'movie');
  const title = item.title || item.name || 'Untitled';
  const year = getYear(item.release_date || item.first_air_date);
  const rating = item.vote_average ?? 0;
  const saved = isInWatchlist(item.id, mediaType);

  const ratingColor =
    rating >= 7.5
      ? 'text-[#10B981]'
      : rating >= 5.5
      ? 'text-[#E5A93C]'
      : 'text-[#EF4444]';

  const handleBookmark = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWatchlist({
      id: item.id,
      mediaType,
      title,
      posterPath: item.poster_path,
      releaseYear: year,
      rating,
    });
  };

  const handleTrailer = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    openTrailer({ id: item.id, mediaType, title });
  };

  return (
    <article className={`group relative flex flex-col ${rank ? 'pl-8 sm:pl-10' : ''}`}>
      {/* Monumental Editorial Numeral for Top 10 */}
      {rank !== undefined && (
        <span
          aria-hidden="true"
          className="top-ten-numeral pointer-events-none absolute -left-1 bottom-10 z-20 select-none text-[6.5rem] leading-none transition-all duration-300 sm:text-[7.5rem]"
        >
          {String(rank).padStart(2, '0')}
        </span>
      )}

      <Link
        href={`/${mediaType}/${item.id}`}
        className="relative block overflow-hidden rounded-[10px] bg-[#101015] hairline transition-all duration-300 ease-out group-hover:-translate-y-1 group-hover:border-[#E5A93C]/50"
      >
        <div className="relative aspect-[2/3] w-full overflow-hidden bg-[#101015]">
          <Image
            src={getPosterUrl(item.poster_path, 'w500')}
            alt={title}
            fill
            priority={priority}
            sizes="(max-width: 640px) 45vw, (max-width: 1024px) 28vw, 220px"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />

          {/* Subtle bottom readability scrim */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-[#070709]/95 via-[#070709]/35 to-transparent" />

          {/* Top Bar: Rating & Quick Watchlist */}
          <div className="absolute inset-x-2.5 top-2.5 flex items-center justify-between gap-2">
            {rating > 0 ? (
              <span className="inline-flex items-center gap-1 rounded-md bg-[#070709]/80 px-2 py-1 font-mono text-[11px] font-semibold tabular-nums backdrop-blur-sm hairline">
                <Star className={`h-3 w-3 fill-current ${ratingColor}`} aria-hidden="true" />
                <span className="text-[#F5F2EB]">{rating.toFixed(1)}</span>
              </span>
            ) : (
              <span />
            )}

            <button
              type="button"
              onClick={handleBookmark}
              aria-label={saved ? `Remove ${title} from Watchlist` : `Save ${title} to Watchlist`}
              className={`inline-flex h-9 w-9 items-center justify-center rounded-md transition-all backdrop-blur-sm ${
                saved
                  ? 'bg-[#E5A93C] text-[#09090B]'
                  : 'bg-[#070709]/75 text-[#F5F2EB] hairline opacity-90 hover:bg-[#E5A93C] hover:text-[#09090B] md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100'
              }`}
            >
              {saved ? (
                <Check className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Bookmark className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>

          {/* Quick Trailer Trigger on Hover (Desktop) */}
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-0 transition-opacity duration-200 group-hover:opacity-100">
            <button
              type="button"
              onClick={handleTrailer}
              aria-label={`Play trailer for ${title}`}
              className="pointer-events-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#E5A93C] text-[#09090B] shadow-xl transition-transform duration-200 hover:scale-110"
            >
              <Play className="ml-0.5 h-5 w-5 fill-current" aria-hidden="true" />
            </button>
          </div>
        </div>
      </Link>

      {/* Clean Editorial Footer Meta */}
      <div className="mt-2.5 flex flex-col gap-0.5 px-0.5">
        <Link
          href={`/${mediaType}/${item.id}`}
          className="line-clamp-1 text-sm font-semibold text-[#F5F2EB] transition-colors hover:text-[#E5A93C]"
        >
          {title}
        </Link>
        <div className="flex items-center gap-2 font-mono text-[11px] text-[#A6A29A] tabular-nums">
          <span>{year || 'TBA'}</span>
          <span aria-hidden="true" className="text-[#726F69]">•</span>
          <span className="uppercase">{mediaType === 'tv' ? 'Series' : 'Film'}</span>
        </div>
      </div>
    </article>
  );
}
