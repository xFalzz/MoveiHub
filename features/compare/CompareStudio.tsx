'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeftRight,
  Bookmark,
  Check,
  Loader2,
  Play,
  Search,
  Star,
} from 'lucide-react';
import type { CompareTitleData } from '@/app/api/tmdb/compare/route';
import { formatCurrency, formatRuntime, getPosterUrl } from '@/lib/tmdb/images';
import { usePreferences } from '@/components/providers/PreferencesProvider';
import { useWatchlist } from '@/features/watchlist/WatchlistContext';
import { useTrailer } from '@/features/catalog/TrailerContext';
import { useMoveiBot } from '@/features/ai-agents/MoveiBotContext';
import { ConciergeMark } from '@/components/brand/MoveiHubLogo';

interface QuickCandidate {
  id: number;
  mediaType: 'movie' | 'tv' | 'person';
  title: string;
  posterPath: string | null;
  releaseDate: string;
  voteAverage: number;
}

const MATCHUP_PRESETS = [
  {
    label: 'Interstellar vs Inception',
    a: { type: 'movie' as const, id: 157336 },
    b: { type: 'movie' as const, id: 27205 },
  },
  {
    label: 'The Dark Knight vs Oppenheimer',
    a: { type: 'movie' as const, id: 155 },
    b: { type: 'movie' as const, id: 872585 },
  },
  {
    label: 'Parasite vs Memories of Murder',
    a: { type: 'movie' as const, id: 496243 },
    b: { type: 'movie' as const, id: 11423 },
  },
  {
    label: 'Breaking Bad vs Better Call Saul',
    a: { type: 'tv' as const, id: 1396 },
    b: { type: 'tv' as const, id: 60059 },
  },
];

function TitleSlotPicker({
  slotLabel,
  data,
  isLoading,
  onSelect,
}: {
  slotLabel: string;
  data: CompareTitleData | null;
  isLoading: boolean;
  onSelect: (id: number, type: 'movie' | 'tv') => void;
}) {
  const { dict } = usePreferences();
  const { isInWatchlist, toggleWatchlist } = useWatchlist();
  const { openTrailer } = useTrailer();
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<QuickCandidate[]>([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setSuggestions([]);
      return;
    }
    const controller = new AbortController();
    const t = window.setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(`/api/tmdb/search?q=${encodeURIComponent(trimmed)}`, {
          signal: controller.signal,
        });
        if (res.ok) {
          const json = (await res.json()) as { results: QuickCandidate[] };
          setSuggestions(
            (json.results ?? []).filter((r) => r.mediaType === 'movie' || r.mediaType === 'tv').slice(0, 6)
          );
        }
      } catch {
        // Ignore aborts
      } finally {
        setSearching(false);
      }
    }, 240);

    return () => {
      window.clearTimeout(t);
      controller.abort();
    };
  }, [query]);

  const saved = data ? isInWatchlist(data.id, data.mediaType) : false;

  return (
    <div className="flex flex-col rounded-2xl bg-[#101015] p-5 hairline sm:p-6">
      {/* Search Picker */}
      <div className="relative">
        <label htmlFor={`compare-picker-${slotLabel}`} className="mb-1.5 block text-xs font-medium text-[#A6A29A]">
          {slotLabel}
        </label>
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9A968E]"
            aria-hidden="true"
          />
          <input
            id={`compare-picker-${slotLabel}`}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={dict.compare.pickerPlaceholder}
            className="h-11 w-full rounded-md border border-white/15 bg-[#070709] pl-10 pr-9 text-sm text-[#F5F2EB] placeholder-[#9A968E] focus:border-[#E5A93C] focus:outline-none"
          />
          {searching && (
            <Loader2
              className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-[#E5A93C]"
              aria-hidden="true"
            />
          )}
        </div>

        {suggestions.length > 0 && (
          <ul className="absolute inset-x-0 top-full z-30 mt-1.5 max-h-64 overflow-y-auto rounded-[10px] bg-[#181820] p-1.5 hairline-strong shadow-2xl">
            {suggestions.map((item) => (
              <li key={`${item.mediaType}-${item.id}`}>
                <button
                  type="button"
                  onClick={() => {
                    onSelect(item.id, item.mediaType === 'tv' ? 'tv' : 'movie');
                    setQuery('');
                    setSuggestions([]);
                  }}
                  className="flex min-h-11 w-full items-center gap-3 rounded-md px-2.5 py-2 text-left transition-colors hover:bg-white/10"
                >
                  <div className="relative h-11 w-8 shrink-0 overflow-hidden rounded bg-[#101015]">
                    <Image
                      src={getPosterUrl(item.posterPath, 'w185')}
                      alt={item.title}
                      fill
                      sizes="32px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-[#F5F2EB]">{item.title}</p>
                    <p className="font-mono text-[11px] tabular-nums text-[#A6A29A]">
                      {item.releaseDate.slice(0, 4) || dict.common.tba} ·{' '}
                      {item.mediaType === 'tv' ? dict.common.series : dict.common.film}
                    </p>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Selected Title Card */}
      {isLoading || !data ? (
        <div className="mt-5 flex gap-4">
          <div className="skeleton-shimmer h-36 w-24 shrink-0 rounded-[10px]" />
          <div className="flex-1 space-y-2.5 pt-2">
            <div className="skeleton-shimmer h-6 w-3/4 rounded" />
            <div className="skeleton-shimmer h-4 w-1/2 rounded" />
            <div className="skeleton-shimmer h-10 w-36 rounded" />
          </div>
        </div>
      ) : (
        <div className="mt-5 flex flex-col gap-4 sm:flex-row">
          <Link
            href={`/${data.mediaType}/${data.id}`}
            className="relative aspect-[2/3] w-28 shrink-0 overflow-hidden rounded-[10px] bg-[#181820] hairline sm:w-32"
          >
            <Image
              src={getPosterUrl(data.posterPath, 'w342')}
              alt={data.title}
              fill
              sizes="128px"
              className="object-cover"
            />
          </Link>

          <div className="flex min-w-0 flex-1 flex-col justify-between">
            <div>
              <Link
                href={`/${data.mediaType}/${data.id}`}
                className="line-clamp-2 text-xl font-bold tracking-tight text-[#F5F2EB] transition-colors hover:text-[#E5A93C]"
              >
                {data.title}
              </Link>
              <div className="mt-1.5 flex flex-wrap items-center gap-3 font-mono text-xs tabular-nums text-[#A6A29A]">
                <span>{data.year || dict.common.tba}</span>
                <span className="uppercase">
                  {data.mediaType === 'tv' ? dict.common.series : dict.common.film}
                </span>
                <span className="inline-flex items-center gap-1 font-semibold text-[#F5F2EB]">
                  <Star className="h-3.5 w-3.5 fill-[#E5A93C] text-[#E5A93C]" aria-hidden="true" />
                  {data.rating.toFixed(1)} TMDB
                </span>
              </div>
              {data.tagline && (
                <p className="mt-2 line-clamp-2 font-serif text-sm italic text-[#D4D0C8]">
                  &ldquo;{data.tagline}&rdquo;
                </p>
              )}
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  openTrailer({
                    id: data.id,
                    mediaType: data.mediaType,
                    title: data.title,
                    initialVideoKey: data.trailerKey,
                  })
                }
                className="inline-flex h-11 items-center gap-1.5 rounded-md bg-[#E5A93C] px-4 text-xs font-bold text-[#09090B] transition-colors hover:bg-[#F2BE5C]"
              >
                <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                <span>{dict.compare.trailer}</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  toggleWatchlist({
                    id: data.id,
                    mediaType: data.mediaType,
                    title: data.title,
                    posterPath: data.posterPath,
                    releaseYear: data.year,
                    rating: data.rating,
                  })
                }
                className={`inline-flex h-11 items-center gap-1.5 rounded-md px-3.5 text-xs font-semibold transition-colors ${
                  saved
                    ? 'border border-[#E5A93C]/50 bg-[#E5A93C]/15 text-[#E5A93C]'
                    : 'border border-white/15 bg-white/[0.04] text-[#F5F2EB] hover:border-white/30'
                }`}
              >
                {saved ? (
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{saved ? dict.compare.saved : dict.compare.save}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function CompareStudio({
  initialLeft,
  initialRight,
}: {
  initialLeft: CompareTitleData | null;
  initialRight: CompareTitleData | null;
}) {
  const router = useRouter();
  const { locale, region, dict } = usePreferences();
  const { openBot } = useMoveiBot();

  const [left, setLeft] = useState<CompareTitleData | null>(initialLeft);
  const [right, setRight] = useState<CompareTitleData | null>(initialRight);
  const [loadingLeft, setLoadingLeft] = useState(false);
  const [loadingRight, setLoadingRight] = useState(false);

  useEffect(() => {
    setLeft(initialLeft);
  }, [initialLeft]);

  useEffect(() => {
    setRight(initialRight);
  }, [initialRight]);

  const syncUrl = (nextL: { id: number; mediaType: 'movie' | 'tv' } | null, nextR: { id: number; mediaType: 'movie' | 'tv' } | null) => {
    if (!nextL || !nextR) return;
    router.replace(`/compare?a=${nextL.mediaType}:${nextL.id}&b=${nextR.mediaType}:${nextR.id}`, {
      scroll: false,
    });
  };

  const loadSlot = async (side: 'left' | 'right', id: number, type: 'movie' | 'tv') => {
    const setBusy = side === 'left' ? setLoadingLeft : setLoadingRight;
    setBusy(true);
    try {
      const res = await fetch(`/api/tmdb/compare?id=${id}&type=${type}&region=${region}&locale=${locale}`);
      if (!res.ok) return;
      const data = (await res.json()) as CompareTitleData;
      if (side === 'left') {
        setLeft(data);
        syncUrl(data, right);
      } else {
        setRight(data);
        syncUrl(left, data);
      }
    } finally {
      setBusy(false);
    }
  };

  const applyPreset = async (
    a: { id: number; type: 'movie' | 'tv' },
    b: { id: number; type: 'movie' | 'tv' }
  ) => {
    setLoadingLeft(true);
    setLoadingRight(true);
    try {
      const [resA, resB] = await Promise.all([
        fetch(`/api/tmdb/compare?id=${a.id}&type=${a.type}&region=${region}&locale=${locale}`),
        fetch(`/api/tmdb/compare?id=${b.id}&type=${b.type}&region=${region}&locale=${locale}`),
      ]);
      const dataA = resA.ok ? ((await resA.json()) as CompareTitleData) : null;
      const dataB = resB.ok ? ((await resB.json()) as CompareTitleData) : null;
      if (dataA) setLeft(dataA);
      if (dataB) setRight(dataB);
      syncUrl(dataA, dataB);
    } finally {
      setLoadingLeft(false);
      setLoadingRight(false);
    }
  };

  const handleSwap = () => {
    const prevL = left;
    const prevR = right;
    setLeft(prevR);
    setRight(prevL);
    syncUrl(prevR, prevL);
  };

  const sharedGenres =
    left && right ? left.genres.filter((g) => right.genres.includes(g)) : [];

  const rows: Array<{
    label: string;
    leftVal: string;
    rightVal: string;
    winner?: 'left' | 'right' | 'tie';
  }> =
    left && right
      ? [
          {
            label: dict.compare.metrics.score,
            leftVal: `${left.rating.toFixed(1)} / 10 (${left.voteCount.toLocaleString()} ${dict.compare.metrics.votes})`,
            rightVal: `${right.rating.toFixed(1)} / 10 (${right.voteCount.toLocaleString()} ${dict.compare.metrics.votes})`,
            winner:
              left.rating > right.rating
                ? 'left'
                : right.rating > left.rating
                ? 'right'
                : 'tie',
          },
          {
            label: dict.compare.metrics.duration,
            leftVal:
              left.mediaType === 'tv'
                ? `${left.seasons ?? 0} ${dict.compare.metrics.seasonsUnit} (${left.episodes ?? 0} ep)`
                : formatRuntime(left.runtimeMinutes) || dict.common.tba,
            rightVal:
              right.mediaType === 'tv'
                ? `${right.seasons ?? 0} ${dict.compare.metrics.seasonsUnit} (${right.episodes ?? 0} ep)`
                : formatRuntime(right.runtimeMinutes) || dict.common.tba,
          },
          {
            label: dict.compare.metrics.budget,
            leftVal: left.budget > 0 ? formatCurrency(left.budget) : dict.common.notDisclosed,
            rightVal: right.budget > 0 ? formatCurrency(right.budget) : dict.common.notDisclosed,
          },
          {
            label: dict.compare.metrics.boxOffice,
            leftVal: left.revenue > 0 ? formatCurrency(left.revenue) : dict.common.notApplicable,
            rightVal: right.revenue > 0 ? formatCurrency(right.revenue) : dict.common.notApplicable,
            winner:
              left.revenue > 0 && right.revenue > 0
                ? left.revenue > right.revenue
                  ? 'left'
                  : 'right'
                : undefined,
          },
          {
            label: dict.compare.metrics.roi,
            leftVal: left.roiMultiple
              ? `${left.roiMultiple}${dict.compare.metrics.budgetMultiple}`
              : dict.common.notAvailable,
            rightVal: right.roiMultiple
              ? `${right.roiMultiple}${dict.compare.metrics.budgetMultiple}`
              : dict.common.notAvailable,
            winner:
              left.roiMultiple && right.roiMultiple
                ? left.roiMultiple > right.roiMultiple
                  ? 'left'
                  : 'right'
                : undefined,
          },
          {
            label: dict.compare.metrics.creators,
            leftVal: left.creators.length > 0 ? left.creators.join(', ') : dict.common.notListed,
            rightVal: right.creators.length > 0 ? right.creators.join(', ') : dict.common.notListed,
          },
          {
            label: dict.compare.metrics.cast,
            leftVal: left.topCast.length > 0 ? left.topCast.join(', ') : dict.common.notListed,
            rightVal: right.topCast.length > 0 ? right.topCast.join(', ') : dict.common.notListed,
          },
          {
            label: `${dict.compare.metrics.streaming} (${region})`,
            leftVal:
              left.streamProviders.length > 0
                ? left.streamProviders.join(', ')
                : left.rentProviders.length > 0
                ? `${dict.compare.rentPrefix} ${left.rentProviders.join(', ')}`
                : dict.compare.noListingRegion,
            rightVal:
              right.streamProviders.length > 0
                ? right.streamProviders.join(', ')
                : right.rentProviders.length > 0
                ? `${dict.compare.rentPrefix} ${right.rentProviders.join(', ')}`
                : dict.compare.noListingRegion,
          },
        ]
      : [];

  return (
    <div className="space-y-8">
      {/* Curated Preset Matchups */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {MATCHUP_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => applyPreset(preset.a, preset.b)}
              className="min-h-11 rounded-md border border-white/10 bg-[#101015] px-3.5 text-xs font-medium text-[#D4D0C8] transition-colors hover:border-[#E5A93C]/50 hover:text-[#E5A93C]"
            >
              {preset.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleSwap}
            className="inline-flex h-11 items-center gap-2 rounded-md border border-white/15 bg-white/[0.04] px-3.5 text-xs font-semibold text-[#F5F2EB] transition-colors hover:border-white/30"
          >
            <ArrowLeftRight className="h-3.5 w-3.5 text-[#E5A93C]" aria-hidden="true" />
            <span>{dict.compare.swapSides}</span>
          </button>

          {left && right && (
            <button
              type="button"
              onClick={() =>
                openBot(
                  locale === 'id'
                    ? `Bandingkan "${left.title}" (${left.year}) dan "${right.title}" (${right.year}) dari sisi gaya penyutradaraan, tempo emosi, serta cocok untuk mood seperti apa, tanpa spoiler.`
                    : `Compare "${left.title}" (${left.year}) and "${right.title}" (${right.year}) across directing craft, emotional pacing, and which mood each fits best, without spoilers.`
                )
              }
              className="inline-flex h-11 items-center gap-2 rounded-md bg-[#E5A93C] px-4 text-xs font-bold text-[#09090B] transition-colors hover:bg-[#F2BE5C]"
            >
              <ConciergeMark className="h-4 w-4" />
              <span>{dict.compare.compareWithAi}</span>
            </button>
          )}
        </div>
      </div>

      {/* Dual Picker Cards */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <TitleSlotPicker
          slotLabel={dict.compare.slotA}
          data={left}
          isLoading={loadingLeft}
          onSelect={(id, type) => loadSlot('left', id, type)}
        />
        <TitleSlotPicker
          slotLabel={dict.compare.slotB}
          data={right}
          isLoading={loadingRight}
          onSelect={(id, type) => loadSlot('right', id, type)}
        />
      </div>

      {/* Head-to-Head Intelligence Matrix */}
      {left && right && (
        <section
          aria-label="Side-by-side comparison metrics"
          className="overflow-hidden rounded-2xl bg-[#101015] hairline"
        >
          {/* Shared DNA Strip */}
          {sharedGenres.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 border-b border-white/[0.08] bg-[#0B0B0F] px-6 py-4">
              <span className="text-xs font-semibold text-[#A6A29A]">{dict.compare.sharedGenreDna}</span>
              {sharedGenres.map((genre) => (
                <span
                  key={genre}
                  className="rounded-md bg-[#E5A93C]/15 px-2.5 py-1 text-xs font-semibold text-[#E5A93C]"
                >
                  {genre}
                </span>
              ))}
            </div>
          )}

          <div className="divide-y divide-white/[0.07]">
            {rows.map((row) => (
              <div
                key={row.label}
                className="grid grid-cols-1 gap-3 px-6 py-4 md:grid-cols-12 md:items-center"
              >
                <div className="text-xs font-semibold text-[#A6A29A] md:col-span-3">
                  {row.label}
                </div>
                <div
                  className={`font-mono text-xs tabular-nums md:col-span-4 ${
                    row.winner === 'left'
                      ? 'font-bold text-[#E5A93C]'
                      : 'text-[#F5F2EB]'
                  }`}
                >
                  {row.leftVal}
                </div>
                <div className="hidden text-center text-xs text-[#9A968E] md:col-span-1 md:block">
                  vs
                </div>
                <div
                  className={`font-mono text-xs tabular-nums md:col-span-4 ${
                    row.winner === 'right'
                      ? 'font-bold text-[#E5A93C]'
                      : 'text-[#F5F2EB]'
                  }`}
                >
                  {row.rightVal}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
