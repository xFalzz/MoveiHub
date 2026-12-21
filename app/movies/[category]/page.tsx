import type { Metadata } from 'next';
import Link from 'next/link';
import {
  getNowPlayingMovies,
  getPopularMovies,
  getTopRatedMovies,
  getTrendingMovies,
  getUpcomingMovies,
} from '@/lib/tmdb/client';
import { getRequestPreferences } from '@/lib/i18n/server';
import { getDictionary } from '@/lib/i18n/dictionaries';
import { MediaCard } from '@/features/catalog/MediaCard';
import { PaginationBar } from '@/components/ui/PaginationBar';

const MOVIE_CATEGORIES = {
  trending: {
    title: 'Trending Movies',
    subtitle: 'Motion pictures generating the highest global momentum this week',
    fetcher: (page: number) => getTrendingMovies(page, 'week'),
  },
  popular: {
    title: 'Popular Movies',
    subtitle: 'Most-watched feature films across audiences worldwide',
    fetcher: (page: number) => getPopularMovies(page),
  },
  'top-rated': {
    title: 'Top Rated Canon',
    subtitle: 'Critically acclaimed masterpieces with the highest TMDB audience scores',
    fetcher: (page: number) => getTopRatedMovies(page),
  },
  'now-playing': {
    title: 'Now Playing in Theaters',
    subtitle: 'Current theatrical releases screening right now',
    fetcher: (page: number, region: string) => getNowPlayingMovies(page, region),
  },
  upcoming: {
    title: 'Upcoming Premieres',
    subtitle: 'Anticipated cinema releases arriving in theaters soon',
    fetcher: (page: number, region: string) => getUpcomingMovies(page, region),
  },
} as const;

type CategorySlug = keyof typeof MOVIE_CATEGORIES;

function resolveSlug(raw: string): CategorySlug {
  if (raw in MOVIE_CATEGORIES) return raw as CategorySlug;
  if (raw === 'popular-movies') return 'popular';
  if (raw === 'upcoming-movies') return 'upcoming';
  if (raw === 'top-rated-movies') return 'top-rated';
  if (raw === 'trending-movies') return 'trending';
  return 'trending';
}

interface MoviesCategoryProps {
  params: Promise<{ category: string }>;
  searchParams: Promise<{ page?: string }>;
}

export async function generateMetadata({ params }: MoviesCategoryProps): Promise<Metadata> {
  const { category } = await params;
  const slug = resolveSlug(category);
  const meta = MOVIE_CATEGORIES[slug];
  return {
    title: meta.title,
    description: meta.subtitle,
  };
}

export default async function MoviesCategoryPage({ params, searchParams }: MoviesCategoryProps) {
  const [{ category }, query, { locale, region }] = await Promise.all([
    params,
    searchParams,
    getRequestPreferences(),
  ]);

  const dict = getDictionary(locale);
  const slug = resolveSlug(category);
  const currentPage = Math.max(1, Math.min(500, Number(query.page) || 1));
  const config = MOVIE_CATEGORIES[slug];
  const copy = dict.movies.categories[slug];
  const data = await config.fetcher(currentPage, region);

  return (
    <div className="min-h-screen bg-[#070709] pt-28 pb-16">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        {/* Editorial Header */}
        <div className="flex flex-col gap-6 border-b border-white/[0.08] pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#E5A93C]">
              {dict.movies.sectionLabel} · {dict.common.page} {currentPage}
            </p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#F5F2EB] sm:text-5xl">
              {copy.title}
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-[#A6A29A] sm:text-base">
              {copy.subtitle}
            </p>
          </div>

          <Link
            href="/discover?type=movie"
            className="inline-flex min-h-11 shrink-0 items-center self-start rounded-lg border border-white/15 bg-white/[0.04] px-4 text-xs font-semibold text-[#F5F2EB] transition-colors hover:border-[#E5A93C]/50 hover:text-[#E5A93C] lg:self-end"
          >
            {dict.movies.advancedFilters}
          </Link>
        </div>

        {/* Category Tabs */}
        <nav aria-label={dict.movies.sectionLabel} className="mt-6 flex flex-wrap gap-2">
          {(Object.keys(MOVIE_CATEGORIES) as CategorySlug[]).map((key) => {
            const active = key === slug;
            return (
              <Link
                key={key}
                href={`/movies/${key}`}
                aria-current={active ? 'page' : undefined}
                className={`inline-flex min-h-11 items-center rounded-lg px-4 text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-[#E5A93C] text-[#09090B]'
                    : 'border border-white/10 bg-[#101015] text-[#A6A29A] hover:border-white/25 hover:text-[#F5F2EB]'
                }`}
              >
                {dict.movies.categories[key].tab}
              </Link>
            );
          })}
        </nav>

        {/* Grid */}
        {data.results.length > 0 ? (
          <>
            <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
              {data.results.map((movie, idx) => (
                <MediaCard
                  key={movie.id}
                  item={movie}
                  forcedType="movie"
                  priority={idx < 6}
                />
              ))}
            </div>
            <PaginationBar
              currentPage={currentPage}
              totalPages={data.total_pages}
              buildHref={(p) => `/movies/${slug}?page=${p}`}
            />
          </>
        ) : (
          <div className="mt-12 rounded-2xl bg-[#101015] p-12 text-center hairline">
            <p className="text-base font-semibold text-[#F5F2EB]">{dict.movies.empty}</p>
            <Link
              href="/movies/trending"
              className="mt-4 inline-flex min-h-11 items-center rounded-lg bg-[#E5A93C] px-5 text-xs font-bold text-[#09090B]"
            >
              {dict.movies.returnTrending}
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
