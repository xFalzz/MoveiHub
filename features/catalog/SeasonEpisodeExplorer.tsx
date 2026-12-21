'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Calendar, Clock, Loader2, Star } from 'lucide-react';
import { formatDate, formatRuntime, getBackdropUrl } from '@/lib/tmdb/images';
import type { TmdbSeasonDetails, TmdbSeasonSummary } from '@/lib/tmdb/types';
import { usePreferences } from '@/components/providers/PreferencesProvider';

interface SeasonEpisodeExplorerProps {
  tvId: number;
  seasons: TmdbSeasonSummary[];
  initialSeason: TmdbSeasonDetails | null;
}

export function SeasonEpisodeExplorer({
  tvId,
  seasons,
  initialSeason,
}: SeasonEpisodeExplorerProps) {
  const { locale } = usePreferences();
  const displaySeasons = seasons.filter((s) => s.season_number > 0);
  const validSeasons = displaySeasons.length > 0 ? displaySeasons : seasons;

  const [activeSeasonNum, setActiveSeasonNum] = useState<number>(
    initialSeason?.season_number ?? validSeasons[0]?.season_number ?? 1
  );
  const [seasonCache, setSeasonCache] = useState<Record<number, TmdbSeasonDetails>>(() =>
    initialSeason ? { [initialSeason.season_number]: initialSeason } : {}
  );
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (validSeasons.length === 0) return null;

  const handleSelectSeason = async (seasonNumber: number) => {
    setActiveSeasonNum(seasonNumber);
    setError(null);

    if (seasonCache[seasonNumber]) return;

    setIsLoading(true);
    try {
      const res = await fetch(`/api/tmdb/season?tvId=${tvId}&season=${seasonNumber}`);
      if (!res.ok) throw new Error('Failed to load season');
      const data = (await res.json()) as TmdbSeasonDetails;
      setSeasonCache((prev) => ({ ...prev, [seasonNumber]: data }));
    } catch {
      setError('Unable to load episodes for this season. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const activeData = seasonCache[activeSeasonNum];

  return (
    <section aria-label="Seasons and episodes" className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#E5A93C]">
            Episode Guide
          </p>
          <h2 className="mt-1 text-2xl font-bold text-[#F5F2EB]">Seasons &amp; Episodes</h2>
        </div>

        {/* Season Selector Tabs */}
        <div
          role="tablist"
          aria-label="Select season"
          className="flex flex-wrap items-center gap-2"
        >
          {validSeasons.map((season) => {
            const selected = season.season_number === activeSeasonNum;
            return (
              <button
                key={season.id}
                role="tab"
                type="button"
                aria-selected={selected}
                onClick={() => handleSelectSeason(season.season_number)}
                className={`min-h-10 rounded-lg px-3.5 text-xs font-semibold transition-colors ${
                  selected
                    ? 'bg-[#E5A93C] text-[#09090B]'
                    : 'border border-white/10 bg-[#101015] text-[#A6A29A] hover:border-white/25 hover:text-[#F5F2EB]'
                }`}
              >
                {season.name}
                <span className="ml-1.5 font-mono text-[10px] opacity-75 tabular-nums">
                  ({season.episode_count})
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center rounded-2xl bg-[#101015] py-16 hairline">
          <Loader2 className="h-7 w-7 animate-spin text-[#E5A93C]" aria-hidden="true" />
        </div>
      ) : error ? (
        <div className="rounded-2xl bg-[#101015] p-6 text-center hairline">
          <p className="text-sm text-[#A6A29A]">{error}</p>
          <button
            type="button"
            onClick={() => handleSelectSeason(activeSeasonNum)}
            className="mt-4 inline-flex min-h-10 items-center rounded-lg bg-[#E5A93C] px-4 text-xs font-bold text-[#09090B]"
          >
            Retry
          </button>
        </div>
      ) : activeData && activeData.episodes.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {activeData.episodes.map((ep) => (
            <article
              key={ep.id}
              className="flex flex-col overflow-hidden rounded-xl bg-[#101015] hairline sm:flex-row"
            >
              <div className="relative aspect-video w-full shrink-0 bg-[#181820] sm:w-48">
                <Image
                  src={getBackdropUrl(ep.still_path, 'w780')}
                  alt={ep.name}
                  fill
                  sizes="(max-width: 640px) 100vw, 192px"
                  className="object-cover"
                />
                <span className="absolute left-2.5 top-2.5 rounded bg-black/80 px-2 py-0.5 font-mono text-[10px] font-bold tabular-nums text-[#E5A93C]">
                  E{String(ep.episode_number).padStart(2, '0')}
                </span>
              </div>

              <div className="flex flex-1 flex-col justify-between p-4">
                <div>
                  <h3 className="text-sm font-bold text-[#F5F2EB]">{ep.name}</h3>
                  <div className="mt-1.5 flex flex-wrap items-center gap-3 font-mono text-[11px] tabular-nums text-[#A6A29A]">
                    {ep.air_date && (
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3 w-3" aria-hidden="true" />
                        {formatDate(ep.air_date, locale)}
                      </span>
                    )}
                    {ep.runtime && (
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" aria-hidden="true" />
                        {formatRuntime(ep.runtime)}
                      </span>
                    )}
                    {ep.vote_average > 0 && (
                      <span className="inline-flex items-center gap-1 text-[#F5F2EB]">
                        <Star className="h-3 w-3 fill-[#E5A93C] text-[#E5A93C]" aria-hidden="true" />
                        {ep.vote_average.toFixed(1)}
                      </span>
                    )}
                  </div>
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#A6A29A]">
                    {ep.overview || 'Episode synopsis has not been released yet.'}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl bg-[#101015] p-8 text-center text-sm text-[#A6A29A] hairline">
          No episode list available for this season yet.
        </div>
      )}
    </section>
  );
}
