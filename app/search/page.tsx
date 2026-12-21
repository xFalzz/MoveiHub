import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { Search, User } from 'lucide-react';
import { searchByType, searchMulti } from '@/lib/tmdb/client';
import { getProfileUrl } from '@/lib/tmdb/images';
import { getRequestPreferences } from '@/lib/i18n/server';
import { getDictionary } from '@/lib/i18n/dictionaries';
import { MediaCard } from '@/features/catalog/MediaCard';
import { PaginationBar } from '@/components/ui/PaginationBar';

export const metadata: Metadata = {
  title: 'Search Global Cinema Catalog',
  description: 'Search across movies, TV series, actors, and directors on MoveiHub.',
};

type SearchScope = 'all' | 'movie' | 'tv' | 'person';

interface SearchPageProps {
  searchParams: Promise<{ q?: string; type?: string; page?: string }>;
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const [sp, { locale }] = await Promise.all([searchParams, getRequestPreferences()]);
  const dict = getDictionary(locale);
  const query = (sp.q ?? '').trim();
  const scope: SearchScope =
    sp.type === 'movie' || sp.type === 'tv' || sp.type === 'person' ? sp.type : 'all';
  const currentPage = Math.max(1, Math.min(500, Number(sp.page) || 1));

  const data = query
    ? scope === 'all'
      ? await searchMulti(query, currentPage)
      : await searchByType(query, scope, currentPage)
    : null;

  const tabs: Array<{ key: SearchScope; label: string }> = [
    { key: 'all', label: dict.searchPage.tabs.all },
    { key: 'movie', label: dict.searchPage.tabs.movie },
    { key: 'tv', label: dict.searchPage.tabs.tv },
    { key: 'person', label: dict.searchPage.tabs.person },
  ];

  return (
    <div className="min-h-screen bg-[#070709] pt-28 pb-16">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <h1 className="text-3xl font-extrabold tracking-tight text-[#F5F2EB] sm:text-5xl">
          {query ? (
            <>
              {dict.searchPage.resultsFor}{' '}
              <span className="font-serif italic font-normal text-[#E5A93C]">&ldquo;{query}&rdquo;</span>
            </>
          ) : (
            dict.searchPage.titleEmpty
          )}
        </h1>

        {/* Accessible Search Form */}
        <form action="/search" method="GET" className="mt-6 max-w-2xl">
          <input type="hidden" name="type" value={scope} />
          <label htmlFor="archive-search-input" className="sr-only">
            {dict.searchPage.placeholder}
          </label>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A6A29A]"
                aria-hidden="true"
              />
              <input
                id="archive-search-input"
                type="search"
                name="q"
                defaultValue={query}
                placeholder={dict.searchPage.placeholder}
                className="h-12 w-full rounded-md border border-white/15 bg-[#101015] pl-11 pr-4 text-sm text-[#F5F2EB] placeholder-[#9A968E] focus:border-[#E5A93C] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="h-12 rounded-xl bg-[#E5A93C] px-6 text-sm font-bold text-[#09090B] transition-colors hover:bg-[#F2BE5C]"
            >
              {dict.searchPage.button}
            </button>
          </div>
        </form>

        {/* Scope Tabs */}
        {query && (
          <nav aria-label="Filter search by type" className="mt-6 flex flex-wrap gap-2">
            {tabs.map((tab) => {
              const active = tab.key === scope;
              return (
                <Link
                  key={tab.key}
                  href={`/search?q=${encodeURIComponent(query)}&type=${tab.key}`}
                  aria-current={active ? 'page' : undefined}
                  className={`inline-flex min-h-10 items-center rounded-lg px-4 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-[#E5A93C] text-[#09090B]'
                      : 'border border-white/10 bg-[#101015] text-[#A6A29A] hover:border-white/25 hover:text-[#F5F2EB]'
                  }`}
                >
                  {tab.label}
                </Link>
              );
            })}
          </nav>
        )}

        {/* Results Grid */}
        {!query ? (
          <div className="mt-12 rounded-2xl bg-[#101015] p-10 text-center hairline">
            <p className="text-sm text-[#A6A29A]">
              {dict.searchPage.emptyHintPrefix}{' '}
              <kbd className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-xs text-[#F5F2EB]">
                Ctrl+K
              </kbd>{' '}
              {dict.searchPage.emptyHintSuffix}
            </p>
          </div>
        ) : data && data.results.length > 0 ? (
          <>
            <p className="mt-6 font-mono text-xs tabular-nums text-[#A6A29A]">
              {data.total_results.toLocaleString()} {dict.searchPage.matchesFound}
            </p>

            <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
              {data.results.map((item) => {
                const mediaType =
                  scope !== 'all' ? scope : (item.media_type ?? 'movie');

                if (mediaType === 'person') {
                  return (
                    <Link
                      key={`person-${item.id}`}
                      href={`/person/${item.id}`}
                      className="group flex flex-col overflow-hidden rounded-[10px] bg-[#101015] hairline transition-all hover:-translate-y-1 hover:border-[#E5A93C]/50"
                    >
                      <div className="relative aspect-[2/3] w-full overflow-hidden bg-[#181820]">
                        <Image
                          src={getProfileUrl(item.profile_path ?? null, 'w185')}
                          alt={item.name || 'Person'}
                          fill
                          sizes="(max-width: 640px) 45vw, 220px"
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded bg-[#070709]/90 px-2 py-0.5 font-mono text-[10px] uppercase text-[#E5A93C]">
                          <User className="h-3 w-3" aria-hidden="true" />
                          {dict.common.person}
                        </span>
                      </div>
                      <div className="p-3">
                        <p className="line-clamp-1 text-sm font-semibold text-[#F5F2EB] group-hover:text-[#E5A93C]">
                          {item.name}
                        </p>
                        <p className="mt-0.5 line-clamp-1 text-xs text-[#A6A29A]">
                          {item.known_for_department || 'Cinema Artist'}
                        </p>
                      </div>
                    </Link>
                  );
                }

                return (
                  <MediaCard
                    key={`${mediaType}-${item.id}`}
                    item={item}
                    forcedType={mediaType === 'tv' ? 'tv' : 'movie'}
                  />
                );
              })}
            </div>

            <PaginationBar
              currentPage={currentPage}
              totalPages={data.total_pages}
              buildHref={(p) =>
                `/search?q=${encodeURIComponent(query)}&type=${scope}&page=${p}`
              }
            />
          </>
        ) : (
          <div className="mt-12 rounded-2xl bg-[#101015] p-12 text-center hairline">
            <h2 className="text-xl font-bold text-[#F5F2EB]">
              {dict.searchPage.noResultsTitle} &ldquo;{query}&rdquo;
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#A6A29A]">
              {dict.searchPage.noResultsBody}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href="/discover"
                className="inline-flex min-h-11 items-center rounded-lg bg-[#E5A93C] px-5 text-xs font-bold text-[#09090B]"
              >
                {dict.searchPage.browseDiscover}
              </Link>
              <Link
                href="/ai"
                className="inline-flex min-h-11 items-center rounded-lg border border-white/15 px-5 text-xs font-semibold text-[#F5F2EB]"
              >
                {dict.searchPage.askAi}
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
