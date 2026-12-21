'use client';

import type { WatchlistEntry } from '@/features/watchlist/WatchlistContext';
import { usePreferences } from '@/components/providers/PreferencesProvider';

export function TasteDnaPanel({ items }: { items: WatchlistEntry[] }) {
  const { locale, dict } = usePreferences();
  if (items.length === 0) return null;

  const total = items.length;
  const ratedItems = items.filter((i) => i.rating > 0);
  const avgScore =
    ratedItems.length > 0
      ? ratedItems.reduce((sum, i) => sum + i.rating, 0) / ratedItems.length
      : 0;

  const movieCount = items.filter((i) => i.mediaType === 'movie').length;
  const tvCount = total - movieCount;
  const watchedCount = items.filter((i) => i.status === 'watched').length;
  const watchingCount = items.filter((i) => i.status === 'watching').length;
  const favoritesCount = items.filter((i) => i.isFavorite).length;

  const moviePct = Math.round((movieCount / total) * 100);
  const watchedPct = Math.round((watchedCount / total) * 100);

  // Derive top decade from saved titles
  const decadeCounts = new Map<string, number>();
  for (const item of items) {
    const yr = Number(item.releaseYear);
    if (yr >= 1920 && yr <= 2035) {
      const dec =
        locale === 'id'
          ? `${Math.floor(yr / 10) * 10}-an`
          : `${Math.floor(yr / 10) * 10}s`;
      decadeCounts.set(dec, (decadeCounts.get(dec) ?? 0) + 1);
    }
  }
  const topDecade =
    Array.from(decadeCounts.entries()).sort((a, b) => b[1] - a[1])[0]?.[0] ??
    (locale === 'id' ? 'Beragam' : 'Mixed');

  return (
    <section
      aria-label={dict.watchlist.tasteDna.title}
      className="rounded-2xl bg-[#101015] p-6 hairline"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-lg font-bold text-[#F5F2EB]">{dict.watchlist.tasteDna.title}</h2>
        <span className="font-mono text-xs tabular-nums text-[#A6A29A]">
          {dict.watchlist.tasteDna.computedFrom} {total}{' '}
          {total === 1
            ? dict.watchlist.tasteDna.savedTitle
            : dict.watchlist.tasteDna.savedTitles}
        </span>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-[10px] bg-[#070709] p-4 hairline">
          <p className="text-xs text-[#A6A29A]">{dict.watchlist.tasteDna.avgScore}</p>
          <p className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-[#E5A93C]">
            {avgScore > 0 ? avgScore.toFixed(2) : 'N/A'}
          </p>
        </div>

        <div className="rounded-[10px] bg-[#070709] p-4 hairline">
          <p className="text-xs text-[#A6A29A]">{dict.watchlist.tasteDna.completion}</p>
          <p className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-[#F5F2EB]">
            {watchedPct}%
          </p>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-[#10B981]"
              style={{ width: `${watchedPct}%` }}
            />
          </div>
        </div>

        <div className="rounded-[10px] bg-[#070709] p-4 hairline">
          <p className="text-xs text-[#A6A29A]">{dict.watchlist.tasteDna.formatBalance}</p>
          <p className="mt-1.5 font-mono text-sm font-bold tabular-nums text-[#F5F2EB]">
            {movieCount} {dict.common.film} · {tvCount} {dict.common.series}
          </p>
          <div className="mt-3 flex h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <div className="h-full bg-[#E5A93C]" style={{ width: `${moviePct}%` }} />
            <div className="h-full bg-[#38BDF8]" style={{ width: `${100 - moviePct}%` }} />
          </div>
        </div>

        <div className="rounded-[10px] bg-[#070709] p-4 hairline">
          <p className="text-xs text-[#A6A29A]">{dict.watchlist.tasteDna.dominantEra}</p>
          <p className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-[#F5F2EB]">
            {topDecade}
          </p>
          <p className="mt-1 font-mono text-[11px] tabular-nums text-[#A6A29A]">
            {favoritesCount} {dict.watchlist.tasteDna.favoritesWord} · {watchingCount}{' '}
            {dict.watchlist.tasteDna.inProgressWord}
          </p>
        </div>
      </div>
    </section>
  );
}
