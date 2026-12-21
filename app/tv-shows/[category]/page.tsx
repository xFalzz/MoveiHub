import type { Metadata } from 'next';
import Link from 'next/link';
import {
  getAiringTodayTv,
  getPopularTv,
  getTopRatedTv,
  getTrendingTv,
} from '@/lib/tmdb/client';
import { getRequestPreferences } from '@/lib/i18n/server';
import { getDictionary } from '@/lib/i18n/dictionaries';
import { MediaCard } from '@/features/catalog/MediaCard';
import { PaginationBar } from '@/components/ui/PaginationBar';

const TV_CATEGORIES = {
  trending: {
    title: 'Trending TV Series',
    subtitle: 'Television series capturing global conversation this week',
    fetcher: (page: number) => getTrendingTv(page, 'week'),
  },
  popular: {
    title: 'Popular TV Series',
    subtitle: 'Most streamed and discussed series around the world',
    fetcher: (page: number) => getPopularTv(page),
  },
  'top-rated': {
    title: 'Top Rated Television',
    subtitle: 'Highest-rated drama, sci-fi, anime, and limited series of all time',
    fetcher: (page: number) => getTopRatedTv(page),
  },
  'airing-today': {
    title: 'Airing Today',
    subtitle: 'Shows releasing fresh episodes on broadcast and streaming today',
    fetcher: (page: number) => getAiringTodayTv(page),
  },
} as const;

type TvSlug = keyof typeof TV_CATEGORIES;

function resolveTvSlug(raw: string): TvSlug {
  if (raw in TV_CATEGORIES) return raw as TvSlug;
  return 'trending';
}

interface TvCategoryProps {
  params: Promise<{ category: string }>;
  searchParams: Promise<{ page?: string }>;
}

export async function generateMetadata({ params }: TvCategoryProps): Promise<Metadata> {
  const { category } = await params;
  const slug = resolveTvSlug(category);
  const meta = TV_CATEGORIES[slug];
  return {
    title: meta.title,
    description: meta.subtitle,
  };
}

export default async function TvCategoryPage({ params, searchParams }: TvCategoryProps) {
  const [{ category }, query, { locale }] = await Promise.all([
    params,
    searchParams,
    getRequestPreferences(),
  ]);
  const dict = getDictionary(locale);
  const slug = resolveTvSlug(category);
  const currentPage = Math.max(1, Math.min(500, Number(query.page) || 1));
  const config = TV_CATEGORIES[slug];
  const copy = dict.tv.categories[slug];
  const data = await config.fetcher(currentPage);

  return (
    <div className="min-h-screen bg-[#070709] pt-28 pb-16">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col gap-6 border-b border-white/[0.08] pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#E5A93C]">
              {dict.tv.sectionLabel} · {dict.common.page} {currentPage}
            </p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#F5F2EB] sm:text-5xl">
              {copy.title}
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-[#A6A29A] sm:text-base">
              {copy.subtitle}
            </p>
          </div>

          <Link
            href="/discover?type=tv"
            className="inline-flex min-h-11 shrink-0 items-center self-start rounded-lg border border-white/15 bg-white/[0.04] px-4 text-xs font-semibold text-[#F5F2EB] transition-colors hover:border-[#E5A93C]/50 hover:text-[#E5A93C] lg:self-end"
          >
            {dict.tv.advancedFilters}
          </Link>
        </div>

        <nav aria-label={dict.tv.sectionLabel} className="mt-6 flex flex-wrap gap-2">
          {(Object.keys(TV_CATEGORIES) as TvSlug[]).map((key) => {
            const active = key === slug;
            return (
              <Link
                key={key}
                href={`/tv-shows/${key}`}
                aria-current={active ? 'page' : undefined}
                className={`inline-flex min-h-11 items-center rounded-lg px-4 text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-[#E5A93C] text-[#09090B]'
                    : 'border border-white/10 bg-[#101015] text-[#A6A29A] hover:border-white/25 hover:text-[#F5F2EB]'
                }`}
              >
                {dict.tv.categories[key].tab}
              </Link>
            );
          })}
        </nav>

        {data.results.length > 0 ? (
          <>
            <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
              {data.results.map((show, idx) => (
                <MediaCard
                  key={show.id}
                  item={show}
                  forcedType="tv"
                  priority={idx < 6}
                />
              ))}
            </div>
            <PaginationBar
              currentPage={currentPage}
              totalPages={data.total_pages}
              buildHref={(p) => `/tv-shows/${slug}?page=${p}`}
            />
          </>
        ) : (
          <div className="mt-12 rounded-2xl bg-[#101015] p-12 text-center hairline">
            <p className="text-base font-semibold text-[#F5F2EB]">{dict.tv.empty}</p>
            <Link
              href="/tv-shows/trending"
              className="mt-4 inline-flex min-h-11 items-center rounded-lg bg-[#E5A93C] px-5 text-xs font-bold text-[#09090B]"
            >
              {dict.tv.returnTrending}
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
