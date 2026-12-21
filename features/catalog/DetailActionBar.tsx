'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeftRight, Bookmark, Check, Film, Play, Share2 } from 'lucide-react';
import type { MediaType } from '@/lib/tmdb/types';
import { usePreferences } from '@/components/providers/PreferencesProvider';
import { useWatchlist } from '@/features/watchlist/WatchlistContext';
import { useTrailer } from '@/features/catalog/TrailerContext';
import { useMoveiBot } from '@/features/ai-agents/MoveiBotContext';
import { ConciergeMark } from '@/components/brand/MoveiHubLogo';

interface DetailActionBarProps {
  id: number;
  mediaType: MediaType;
  title: string;
  posterPath: string | null;
  releaseYear: string;
  rating: number;
  trailerKey: string | null;
  freeWatchSlug?: string | null;
}

export function DetailActionBar({
  id,
  mediaType,
  title,
  posterPath,
  releaseYear,
  rating,
  trailerKey,
  freeWatchSlug = null,
}: DetailActionBarProps) {
  const { locale, dict } = usePreferences();
  const { isInWatchlist, toggleWatchlist, recordView, pushToast } = useWatchlist();
  const { openTrailer } = useTrailer();
  const { openBot, setActiveTitle } = useMoveiBot();

  const saved = isInWatchlist(id, mediaType);

  useEffect(() => {
    recordView({
      id,
      mediaType,
      title,
      posterPath,
      releaseYear,
      rating,
    });
    setActiveTitle({ id, mediaType, title, year: releaseYear });
    return () => setActiveTitle(null);
  }, [id, mediaType, title, posterPath, releaseYear, rating, recordView, setActiveTitle]);

  const handleShare = async () => {
    const shareUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${title} | MoveiHub`,
          text: `Explore ${title} (${releaseYear || 'Cinema'}) on MoveiHub`,
          url: shareUrl,
        });
        return;
      } catch {
        // Fall through to clipboard if cancelled or unsupported
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      pushToast(dict.detail.linkCopied);
    } catch {
      pushToast(
        locale === 'id'
          ? 'Salin tautan dari bilah alamat peramban untuk berbagi'
          : 'Copy the URL from your browser address bar to share'
      );
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      {freeWatchSlug && (
        <Link
          href={`/watch/${freeWatchSlug}?play=1`}
          className="inline-flex min-h-12 items-center gap-2.5 rounded-lg bg-[#E5A93C] px-6 text-sm font-bold text-[#09090B] transition-all hover:bg-[#F2BE5C] active:scale-[0.98]"
        >
          <Film className="h-4 w-4" aria-hidden="true" />
          <span>{dict.detail.watchFullFilm}</span>
        </Link>
      )}

      <button
        type="button"
        onClick={() =>
          openTrailer({
            id,
            mediaType,
            title,
            initialVideoKey: trailerKey,
          })
        }
        className={`inline-flex min-h-12 items-center gap-2.5 rounded-lg px-6 text-sm font-bold transition-all active:scale-[0.98] ${
          freeWatchSlug
            ? 'border border-white/15 bg-white/[0.05] text-[#F5F2EB] hover:border-[#E5A93C]/50 hover:text-[#E5A93C]'
            : 'bg-[#E5A93C] text-[#09090B] hover:bg-[#F2BE5C]'
        }`}
      >
        <Play className="h-4 w-4 fill-current" aria-hidden="true" />
        <span>{dict.detail.watchTrailer}</span>
      </button>

      <button
        type="button"
        onClick={() =>
          toggleWatchlist({
            id,
            mediaType,
            title,
            posterPath,
            releaseYear,
            rating,
          })
        }
        className={`inline-flex min-h-12 items-center gap-2 rounded-lg px-5 text-sm font-semibold transition-colors ${
          saved
            ? 'border border-[#E5A93C]/50 bg-[#E5A93C]/15 text-[#E5A93C]'
            : 'border border-white/15 bg-white/[0.05] text-[#F5F2EB] hover:border-white/30 hover:bg-white/[0.09]'
        }`}
      >
        {saved ? (
          <Check className="h-4 w-4" aria-hidden="true" />
        ) : (
          <Bookmark className="h-4 w-4" aria-hidden="true" />
        )}
        <span>{saved ? dict.detail.inWatchlist : dict.detail.addToWatchlist}</span>
      </button>

      <button
        type="button"
        onClick={() =>
          openBot(
            locale === 'id'
              ? `Berikan ulasan bebas spoiler untuk "${title}" (${releaseYear || 'film'}) dan rekomendasikan 3 judul dengan atmosfer serupa.`
              : `Give me a spoiler-free breakdown of "${title}" (${releaseYear || 'film'}) and recommend 3 titles with a similar atmosphere.`,
            { id, mediaType, title, year: releaseYear }
          )
        }
        className="inline-flex min-h-12 items-center gap-2 rounded-md border border-white/15 bg-white/[0.05] px-4 text-sm font-semibold text-[#F5F2EB] transition-colors hover:border-[#E5A93C]/50 hover:text-[#E5A93C]"
      >
        <ConciergeMark className="h-4 w-4 text-[#E5A93C]" />
        <span>{dict.detail.askAi}</span>
      </button>

      <Link
        href={`/compare?a=${mediaType}:${id}`}
        className="inline-flex min-h-12 items-center gap-2 rounded-md border border-white/15 bg-white/[0.05] px-4 text-sm font-semibold text-[#F5F2EB] transition-colors hover:border-[#E5A93C]/50 hover:text-[#E5A93C]"
      >
        <ArrowLeftRight className="h-4 w-4 text-[#E5A93C]" aria-hidden="true" />
        <span>{dict.detail.compare}</span>
      </Link>

      <button
        type="button"
        onClick={handleShare}
        aria-label={dict.detail.share}
        className="inline-flex h-12 w-12 items-center justify-center rounded-lg border border-white/15 bg-white/[0.05] text-[#F5F2EB] transition-colors hover:border-white/30 hover:bg-white/[0.09]"
      >
        <Share2 className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
