'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  Bookmark,
  Database,
  Download,
  Heart,
  Play,
  Shuffle,
  Star,
  Trash2,
  Upload,
} from 'lucide-react';
import { getPosterUrl } from '@/lib/tmdb/images';
import {
  useWatchlist,
  type WatchlistEntry,
  type WatchStatus,
} from '@/features/watchlist/WatchlistContext';
import { useTrailer } from '@/features/catalog/TrailerContext';

type FilterTab = 'all' | WatchStatus | 'favorites';

export default function WatchlistPage() {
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
    pushToast('Exported Watchlist JSON');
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
      pushToast('Invalid Watchlist JSON file');
    } finally {
      e.target.value = '';
    }
  };

  const tabs: Array<{ key: FilterTab; label: string; count: number }> = [
    { key: 'all', label: 'All Saved', count: items.length },
    {
      key: 'want_to_watch',
      label: 'Want to Watch',
      count: items.filter((i) => i.status === 'want_to_watch').length,
    },
    {
      key: 'watching',
      label: 'Watching',
      count: items.filter((i) => i.status === 'watching').length,
    },
    {
      key: 'watched',
      label: 'Watched',
      count: items.filter((i) => i.status === 'watched').length,
    },
    {
      key: 'favorites',
      label: 'Favorites',
      count: items.filter((i) => i.isFavorite).length,
    },
  ];

  return (
    <div className="min-h-screen bg-[#070709] pt-28 pb-16">
      <div className="mx-auto max-w-[1440px] space-y-10 px-4 sm:px-6 lg:px-10">
        {/* Header + Controls */}
        <div className="flex flex-col gap-6 border-b border-white/[0.08] pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#E5A93C]">
              Personal Cinema Vault
            </p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#F5F2EB] sm:text-5xl">
              Your Watchlist
            </h1>
            <p className="mt-2 max-w-xl text-sm text-[#A6A29A]">
              Saved instantaneously in your browser with JSON portability. Prisma PostgreSQL cloud sync across devices arrives with MoveiHub Accounts.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {items.length > 0 && (
              <button
                type="button"
                onClick={handlePickRandom}
                className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#E5A93C] px-4 text-xs font-bold text-[#09090B] transition-colors hover:bg-[#F2BE5C]"
              >
                <Shuffle className="h-4 w-4" aria-hidden="true" />
                <span>Pick For Tonight</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleExport}
              disabled={items.length === 0}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.03] px-3.5 text-xs font-semibold text-[#F5F2EB] transition-colors hover:border-white/30 disabled:opacity-40"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Export</span>
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.03] px-3.5 text-xs font-semibold text-[#F5F2EB] transition-colors hover:border-white/30"
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Import JSON</span>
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

        {/* Random Roulette Pick Result */}
        {pickedRandom && (
          <div className="flex flex-col items-start justify-between gap-4 rounded-2xl bg-[#101015] p-5 hairline-gold sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              <div className="relative h-20 w-14 shrink-0 overflow-hidden rounded-lg bg-[#181820]">
                <Image
                  src={getPosterUrl(pickedRandom.posterPath, 'w185')}
                  alt={pickedRandom.title}
                  fill
                  sizes="56px"
                  className="object-cover"
                />
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#E5A93C]">
                  Tonight&apos;s Selection
                </p>
                <Link
                  href={`/${pickedRandom.mediaType}/${pickedRandom.id}`}
                  className="mt-0.5 block text-xl font-bold text-[#F5F2EB] hover:text-[#E5A93C]"
                >
                  {pickedRandom.title}
                </Link>
                <p className="font-mono text-xs text-[#A6A29A] tabular-nums">
                  {pickedRandom.releaseYear} • {pickedRandom.rating.toFixed(1)} TMDB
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
                className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-[#E5A93C] px-4 text-xs font-bold text-[#09090B]"
              >
                <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                <span>Trailer</span>
              </button>
              <Link
                href={`/${pickedRandom.mediaType}/${pickedRandom.id}`}
                className="inline-flex min-h-11 items-center rounded-lg border border-white/15 px-4 text-xs font-semibold text-[#F5F2EB]"
              >
                Open Page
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
                className={`inline-flex min-h-10 items-center gap-2 rounded-lg px-4 text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-[#E5A93C] text-[#09090B]'
                    : 'border border-white/10 bg-[#101015] text-[#A6A29A] hover:border-white/25 hover:text-[#F5F2EB]'
                }`}
              >
                <span>{tab.label}</span>
                <span className="font-mono text-[11px] tabular-nums opacity-75">{tab.count}</span>
              </button>
            );
          })}
        </div>

        {/* List Content */}
        {!isLoaded ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="skeleton-shimmer h-36 rounded-xl hairline" />
            ))}
          </div>
        ) : filtered.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filtered.map((item) => (
              <article
                key={`${item.mediaType}-${item.id}`}
                className="flex gap-4 rounded-xl bg-[#101015] p-3.5 hairline transition-colors hover:border-white/20"
              >
                <Link
                  href={`/${item.mediaType}/${item.id}`}
                  className="relative h-32 w-22 shrink-0 overflow-hidden rounded-lg bg-[#181820]"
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
                      <span>{item.releaseYear || 'TBA'}</span>
                      <span>•</span>
                      <span className="uppercase">{item.mediaType}</span>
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
                      className="h-9 flex-1 rounded-lg border border-white/10 bg-[#181820] px-2.5 text-xs text-[#F5F2EB]"
                    >
                      <option value="want_to_watch">Want to Watch</option>
                      <option value="watching">Watching</option>
                      <option value="watched">Watched</option>
                    </select>

                    <button
                      type="button"
                      onClick={() => toggleFavorite(item.id, item.mediaType)}
                      aria-label={item.isFavorite ? 'Remove favorite' : 'Mark as favorite'}
                      className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border transition-colors ${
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
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-[#A6A29A] transition-colors hover:border-[#D9465F]/40 hover:text-[#D9465F]"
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
            <h2 className="mt-4 text-xl font-bold text-[#F5F2EB]">Your vault is empty here</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#A6A29A]">
              Tap the bookmark button on any movie or series card to queue it for your next watch night.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href="/discover"
                className="inline-flex min-h-11 items-center rounded-lg bg-[#E5A93C] px-5 text-xs font-bold text-[#09090B]"
              >
                Explore Discover Studio
              </Link>
              <Link
                href="/ai"
                className="inline-flex min-h-11 items-center rounded-lg border border-white/15 px-5 text-xs font-semibold text-[#F5F2EB]"
              >
                Ask MoveiBot for Picks
              </Link>
            </div>
          </div>
        )}

        {/* Recently Viewed */}
        {recentlyViewed.length > 0 && (
          <section className="pt-6">
            <h2 className="mb-4 text-xl font-bold text-[#F5F2EB]">Recently Viewed</h2>
            <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar">
              {recentlyViewed.map((entry) => (
                <Link
                  key={`recent-${entry.mediaType}-${entry.id}`}
                  href={`/${entry.mediaType}/${entry.id}`}
                  className="group w-32 shrink-0"
                >
                  <div className="relative aspect-[2/3] w-full overflow-hidden rounded-lg bg-[#101015] hairline group-hover:border-[#E5A93C]/50">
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

        {/* Prisma Cloud Sync Readiness Note */}
        <div className="flex flex-col gap-3 rounded-2xl bg-[#101015] p-5 hairline sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <Database className="mt-0.5 h-5 w-5 shrink-0 text-[#E5A93C]" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-[#F5F2EB]">
                Prisma Cloud Sync Schema Ready
              </p>
              <p className="text-xs text-[#A6A29A]">
                MoveiHub&apos;s PostgreSQL Watchlist, Custom Lists, and Release Alerts schema is pre-architected with Prisma ORM for Phase 3 multi-device accounts.
              </p>
            </div>
          </div>
          <Link
            href="/pro"
            className="shrink-0 text-xs font-semibold text-[#E5A93C] hover:underline"
          >
            See Roadmap
          </Link>
        </div>
      </div>
    </div>
  );
}
