'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  Bookmark,
  Download,
  Heart,
  Play,
  Shuffle,
  Star,
  Trash2,
  Upload,
} from 'lucide-react';
import { getPosterUrl } from '@/lib/tmdb/images';
import { usePreferences } from '@/components/providers/PreferencesProvider';
import {
  useWatchlist,
  type WatchlistEntry,
  type WatchStatus,
} from '@/features/watchlist/WatchlistContext';
import { useTrailer } from '@/features/catalog/TrailerContext';
import { TasteDnaPanel } from '@/features/watchlist/TasteDnaPanel';

type FilterTab = 'all' | WatchStatus | 'favorites';

export default function WatchlistPage() {
  const { locale, dict } = usePreferences();
  const {
    items,
    recentlyViewed,
    isLoaded,
    setStatus,
    toggleFavorite,
    removeItem,
    importEntries,
    pushToast,
  } = useWatchlist();
  const { openTrailer } = useTrailer();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [pickedRandom, setPickedRandom] = useState<WatchlistEntry | null>(null);

  const filtered = items.filter((item) => {
    if (activeTab === 'all') return true;
    if (activeTab === 'favorites') return item.isFavorite;
    return item.status === activeTab;
  });

  const handlePickRandom = () => {
    const pool = items.filter((i) => i.status !== 'watched');
    const source = pool.length > 0 ? pool : items;
    if (source.length === 0) return;
    const choice = source[Math.floor(Math.random() * source.length)];
    setPickedRandom(choice);
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(items, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `moveihub-watchlist-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    pushToast(locale === 'id' ? 'Vault JSON diekspor' : 'Exported Vault JSON');
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!Array.isArray(parsed)) throw new Error('Invalid format');
      importEntries(parsed as WatchlistEntry[]);
    } catch {
      pushToast(locale === 'id' ? 'File JSON Vault tidak valid' : 'Invalid Vault JSON file');
    } finally {
      e.target.value = '';
    }
  };

  const tabs: Array<{ key: FilterTab; label: string; count: number }> = [
    { key: 'all', label: dict.watchlist.tabs.all, count: items.length },
    {
      key: 'want_to_watch',
      label: dict.watchlist.tabs.want_to_watch,
      count: items.filter((i) => i.status === 'want_to_watch').length,
    },
    {
      key: 'watching',
      label: dict.watchlist.tabs.watching,
      count: items.filter((i) => i.status === 'watching').length,
    },
    {
      key: 'watched',
      label: dict.watchlist.tabs.watched,
      count: items.filter((i) => i.status === 'watched').length,
    },
    {
      key: 'favorites',
      label: dict.watchlist.tabs.favorites,
      count: items.filter((i) => i.isFavorite).length,
    },
  ];

  return (
    <div className="min-h-screen bg-[#070709] pt-28 pb-16">
      <div className="mx-auto max-w-[1440px] space-y-10 px-4 sm:px-6 lg:px-10">
        {/* Header + Controls */}
        <div className="flex flex-col gap-6 border-b border-white/[0.08] pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-[#F5F2EB] sm:text-5xl">
              {dict.watchlist.title}
            </h1>
            <p className="mt-2 max-w-xl text-sm text-[#A6A29A]">
              {dict.watchlist.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {items.length > 0 && (
              <button
                type="button"
                onClick={handlePickRandom}
                className="inline-flex min-h-11 items-center gap-2 rounded-md bg-[#E5A93C] px-4 text-xs font-bold text-[#09090B] transition-colors hover:bg-[#F2BE5C]"
              >
                <Shuffle className="h-4 w-4" aria-hidden="true" />
                <span>{dict.watchlist.pickTonight}</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleExport}
              disabled={items.length === 0}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-md border border-white/15 bg-white/[0.03] px-3.5 text-xs font-semibold text-[#F5F2EB] transition-colors hover:border-white/30 disabled:opacity-40"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{dict.watchlist.exportJson}</span>
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-md border border-white/15 bg-white/[0.03] px-3.5 text-xs font-semibold text-[#F5F2EB] transition-colors hover:border-white/30"
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{dict.watchlist.importJson}</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              onChange={handleImport}
              className="hidden"
              aria-label="Import Watchlist JSON"
            />
          </div>
        </div>

        {/* Real Computed Taste DNA */}
        {isLoaded && <TasteDnaPanel items={items} />}

        {/* Tonight's Roulette Selection */}
        {pickedRandom && (
          <div className="flex flex-col items-start justify-between gap-4 rounded-2xl bg-[#101015] p-5 hairline-gold sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              <div className="relative h-20 w-14 shrink-0 overflow-hidden rounded-[6px] bg-[#181820]">
                <Image
                  src={getPosterUrl(pickedRandom.posterPath, 'w185')}
                  alt={pickedRandom.title}
                  fill
                  sizes="56px"
                  className="object-cover"
                />
              </div>
              <div>
                <p className="text-xs font-semibold text-[#E5A93C]">{dict.watchlist.tonightSelection}</p>
                <Link
                  href={`/${pickedRandom.mediaType}/${pickedRandom.id}`}
                  className="mt-0.5 block text-xl font-bold text-[#F5F2EB] hover:text-[#E5A93C]"
                >
                  {pickedRandom.title}
                </Link>
                <p className="font-mono text-xs tabular-nums text-[#A6A29A]">
                  {pickedRandom.releaseYear} · {pickedRandom.rating.toFixed(1)} TMDB
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() =>
                  openTrailer({
                    id: pickedRandom.id,
                    mediaType: pickedRandom.mediaType,
                    title: pickedRandom.title,
                  })
                }
                className="inline-flex min-h-11 items-center gap-1.5 rounded-md bg-[#E5A93C] px-4 text-xs font-bold text-[#09090B]"
              >
                <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                <span>{dict.compare.trailer}</span>
              </button>
              <Link
                href={`/${pickedRandom.mediaType}/${pickedRandom.id}`}
                className="inline-flex min-h-11 items-center rounded-md border border-white/15 px-4 text-xs font-semibold text-[#F5F2EB]"
              >
                {dict.common.openPage}
              </Link>
            </div>
          </div>
        )}

        {/* Filter Tabs */}
        <div role="tablist" aria-label="Filter watchlist" className="flex flex-wrap gap-2">
          {tabs.map((tab) => {
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setActiveTab(tab.key)}
                className={`inline-flex min-h-11 items-center gap-2 rounded-md px-4 text-xs font-semibold transition-colors ${
                  active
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

        {/* List Content */}
        {!isLoaded ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="skeleton-shimmer h-36 rounded-[10px] hairline" />
            ))}
          </div>
        ) : filtered.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filtered.map((item) => (
              <article
                key={`${item.mediaType}-${item.id}`}
                className="flex gap-4 rounded-[10px] bg-[#101015] p-3.5 hairline transition-colors hover:border-white/20"
              >
                <Link
                  href={`/${item.mediaType}/${item.id}`}
                  className="relative h-32 w-22 shrink-0 overflow-hidden rounded-[6px] bg-[#181820]"
                >
                  <Image
                    src={getPosterUrl(item.posterPath, 'w185')}
                    alt={item.title}
                    fill
                    sizes="88px"
                    className="object-cover"
                  />
                </Link>

                <div className="flex min-w-0 flex-1 flex-col justify-between">
                  <div>
                    <Link
                      href={`/${item.mediaType}/${item.id}`}
                      className="line-clamp-1 text-base font-bold text-[#F5F2EB] hover:text-[#E5A93C]"
                    >
                      {item.title}
                    </Link>
                    <p className="mt-0.5 flex items-center gap-2 font-mono text-[11px] tabular-nums text-[#A6A29A]">
                      <span>{item.releaseYear || dict.common.tba}</span>
                      <span>·</span>
                      <span className="uppercase">
                        {item.mediaType === 'tv' ? dict.common.series : dict.common.film}
                      </span>
                      {item.rating > 0 && (
                        <span className="inline-flex items-center gap-0.5 text-[#F5F2EB]">
                          <Star className="h-3 w-3 fill-[#E5A93C] text-[#E5A93C]" aria-hidden="true" />
                          {item.rating.toFixed(1)}
                        </span>
                      )}
                    </p>
                  </div>

                  <div className="mt-3 flex items-center gap-2">
                    <label className="sr-only" htmlFor={`status-${item.mediaType}-${item.id}`}>
                      Watch status for {item.title}
                    </label>
                    <select
                      id={`status-${item.mediaType}-${item.id}`}
                      value={item.status}
                      onChange={(e) =>
                        setStatus(item.id, item.mediaType, e.target.value as WatchStatus)
                      }
                      className="h-11 flex-1 rounded-md border border-white/10 bg-[#181820] px-2.5 text-xs text-[#F5F2EB]"
                    >
                      <option value="want_to_watch">{dict.watchlist.statusOptions.want_to_watch}</option>
                      <option value="watching">{dict.watchlist.statusOptions.watching}</option>
                      <option value="watched">{dict.watchlist.statusOptions.watched}</option>
                    </select>

                    <button
                      type="button"
                      onClick={() => toggleFavorite(item.id, item.mediaType)}
                      aria-label={item.isFavorite ? 'Remove favorite' : 'Mark as favorite'}
                      className={`inline-flex h-11 w-11 items-center justify-center rounded-md border transition-colors ${
                        item.isFavorite
                          ? 'border-[#D9465F]/50 bg-[#D9465F]/15 text-[#D9465F]'
                          : 'border-white/10 bg-white/[0.03] text-[#A6A29A] hover:text-[#F5F2EB]'
                      }`}
                    >
                      <Heart
                        className={`h-4 w-4 ${item.isFavorite ? 'fill-current' : ''}`}
                        aria-hidden="true"
                      />
                    </button>

                    <button
                      type="button"
                      onClick={() => removeItem(item.id, item.mediaType)}
                      aria-label={`Remove ${item.title}`}
                      className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-white/10 bg-white/[0.03] text-[#A6A29A] transition-colors hover:border-[#D9465F]/40 hover:text-[#D9465F]"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl bg-[#101015] p-12 text-center hairline">
            <Bookmark className="mx-auto h-10 w-10 text-[#E5A93C]/70" aria-hidden="true" />
            <h2 className="mt-4 text-xl font-bold text-[#F5F2EB]">{dict.watchlist.emptyTitle}</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#A6A29A]">
              {dict.watchlist.emptyBody}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href="/discover"
                className="inline-flex min-h-11 items-center rounded-md bg-[#E5A93C] px-5 text-xs font-bold text-[#09090B]"
              >
                {dict.watchlist.openDiscover}
              </Link>
              <Link
                href="/compare"
                className="inline-flex min-h-11 items-center rounded-md border border-white/15 px-5 text-xs font-semibold text-[#F5F2EB]"
              >
                {dict.watchlist.compareTwo}
              </Link>
            </div>
          </div>
        )}

        {/* Recently Viewed */}
        {recentlyViewed.length > 0 && (
          <section className="pt-4">
            <h2 className="mb-4 text-xl font-bold text-[#F5F2EB]">{dict.watchlist.recentlyViewed}</h2>
            <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar">
              {recentlyViewed.map((entry) => (
                <Link
                  key={`recent-${entry.mediaType}-${entry.id}`}
                  href={`/${entry.mediaType}/${entry.id}`}
                  className="group w-32 shrink-0"
                >
                  <div className="relative aspect-[2/3] w-full overflow-hidden rounded-[10px] bg-[#101015] hairline group-hover:border-[#E5A93C]/50">
                    <Image
                      src={getPosterUrl(entry.posterPath, 'w185')}
                      alt={entry.title}
                      fill
                      sizes="128px"
                      className="object-cover"
                    />
                  </div>
                  <p className="mt-1.5 line-clamp-1 text-xs font-medium text-[#F5F2EB] group-hover:text-[#E5A93C]">
                    {entry.title}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
