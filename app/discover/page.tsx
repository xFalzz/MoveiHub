import type { Metadata } from 'next';
import Link from 'next/link';
import { discoverCatalog } from '@/lib/tmdb/client';
import { getRequestPreferences } from '@/lib/i18n/server';
import type { MediaType } from '@/lib/tmdb/types';
import { DiscoverFilterBar } from '@/features/discovery/DiscoverFilterBar';
import { MediaCard } from '@/features/catalog/MediaCard';
import { PaginationBar } from '@/components/ui/PaginationBar';

export const metadata: Metadata = {
  title: 'Discover Cinema: Multi-Filter Explorer',
  description:
    'Filter thousands of movies and TV series by genre, decade, rating, language, and legal streaming platform.',
  alternates: { canonical: '/discover' },
};

interface DiscoverPageProps {
  searchParams: Promise<{
    type?: string;
    genres?: string;
    decade?: string;
    minRating?: string;
    language?: string;
    provider?: string;
    region?: string;
    sortBy?: string;
    page?: string;
  }>;
}

export default async function DiscoverPage({ searchParams }: DiscoverPageProps) {
  const [sp, prefs] = await Promise.all([searchParams, getRequestPreferences()]);

  const type: MediaType = sp.type === 'tv' ? 'tv' : 'movie';
  const selectedGenres = (sp.genres ?? '')
    .split(',')
    .map((v) => Number(v.trim()))
    .filter((n) => Number.isInteger(n) && n > 0);
  const decadeNum = sp.decade ? Number(sp.decade) : undefined;
  const minRatingNum = sp.minRating ? Number(sp.minRating) : undefined;
  const providerNum = sp.provider ? Number(sp.provider) : undefined;
  const region = sp.region || prefs.region;
  const sortBy = sp.sortBy || 'popularity.desc';
  const currentPage = Math.max(1, Math.min(500, Number(sp.page) || 1));

  const data = await discoverCatalog({
    type,
    genres: selectedGenres,
    decade: decadeNum,
    minRating: minRatingNum,
    language: sp.language || undefined,
    watchProvider: providerNum,
    watchRegion: region,
    sortBy:
      type === 'tv' && sortBy === 'primary_release_date.desc'
        ? 'first_air_date.desc'
        : sortBy,
    page: currentPage,
  });

  const buildPageHref = (page: number) => {
    const next = new URLSearchParams();
    next.set('type', type);
    if (selectedGenres.length > 0) next.set('genres', selectedGenres.join(','));
    if (sp.decade) next.set('decade', sp.decade);
    if (sp.minRating) next.set('minRating', sp.minRating);
    if (sp.language) next.set('language', sp.language);
    if (sp.provider) {
      next.set('provider', sp.provider);
      next.set('region', region);
    }
    if (sortBy !== 'popularity.desc') next.set('sortBy', sortBy);
    next.set('page', String(page));
    return `/discover?${next.toString()}`;
  };

  return (
    <div className="min-h-screen bg-[#070709] pt-28 pb-16">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="mb-8">
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#E5A93C]">
            Precision Cinema Index
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#F5F2EB] sm:text-5xl">
            Discover &amp; Filter Studio
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#A6A29A] sm:text-base">
            Combine genres, eras, audience scores, original languages, and regional streaming platforms in real time. Every filter combination generates a shareable URL.
          </p>
        </div>

        <DiscoverFilterBar
          type={type}
          selectedGenres={selectedGenres}
          decade={sp.decade ?? ''}
          minRating={sp.minRating ?? ''}
          language={sp.language ?? ''}
          provider={sp.provider ?? ''}
          region={region}
          sortBy={sortBy}
        />

        <div className="mt-8 flex items-center justify-between text-xs text-[#A6A29A]">
          <p className="font-mono tabular-nums">
            Showing {data.results.length} of {data.total_results.toLocaleString()} indexed{' '}
            {type === 'tv' ? 'series' : 'films'}
          </p>
          <p className="font-mono tabular-nums">
            Page {currentPage} / {Math.min(data.total_pages, 500)}
          </p>
        </div>

        {data.results.length > 0 ? (
          <>
            <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
              {data.results.map((item, idx) => (
                <MediaCard
                  key={item.id}
                  item={item}
                  forcedType={type}
                  priority={idx < 6}
                />
              ))}
            </div>

            <PaginationBar
              currentPage={currentPage}
              totalPages={data.total_pages}
              buildHref={buildPageHref}
            />
          </>
        ) : (
          <div className="mt-10 rounded-2xl bg-[#101015] p-12 text-center hairline">
            <h2 className="text-xl font-bold text-[#F5F2EB]">
              No titles match this exact filter combination
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#A6A29A]">
              Try lowering the minimum rating, switching the streaming region, or removing one genre constraint.
            </p>
            <Link
              href={`/discover?type=${type}`}
              className="mt-6 inline-flex min-h-11 items-center rounded-lg bg-[#E5A93C] px-5 text-xs font-bold text-[#09090B]"
            >
              Reset Filters
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
