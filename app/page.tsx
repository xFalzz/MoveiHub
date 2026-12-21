import { Suspense } from 'react';
import {
  discoverCatalog,
  getHeroSpotlights,
  getPopularMovies,
  getTopRatedMovies,
  getTrendingMovies,
  getTrendingTv,
  getUpcomingMovies,
} from '@/lib/tmdb/client';
import { CURATED_COLLECTIONS } from '@/lib/tmdb/constants';
import { getRequestPreferences } from '@/lib/i18n/server';
import { getDictionary } from '@/lib/i18n/dictionaries';
import { getAllPublishedScreeningFilms } from '@/lib/watch/catalog-db';
import { HeroSpotlight } from '@/features/catalog/HeroSpotlight';
import { MediaRail } from '@/features/catalog/MediaRail';
import { MoodPlatformStrip } from '@/features/catalog/MoodPlatformStrip';
import { EditorialSpotlightCard } from '@/features/catalog/EditorialSpotlightCard';
import { ScreeningRoomBand } from '@/features/catalog/ScreeningRoomBand';
import { UpcomingCalendarRail } from '@/features/catalog/UpcomingCalendarRail';
import { AiShowcaseBand } from '@/features/catalog/AiShowcaseBand';

function RailSkeleton() {
  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
      <div className="skeleton-shimmer mb-6 h-8 w-56 rounded-lg" />
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-6">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div key={idx} className="skeleton-shimmer aspect-[2/3] w-full rounded-[10px] hairline" />
        ))}
      </div>
    </div>
  );
}

export default async function HomePage() {
  const { locale, region } = await getRequestPreferences();
  const dict = getDictionary(locale);
  const featuredCollection = CURATED_COLLECTIONS[0];

  const [
    spotlights,
    trendingMovies,
    popularMovies,
    trendingTv,
    topRatedMovies,
    upcomingMovies,
    collectionData,
    screeningFilms,
  ] = await Promise.all([
    getHeroSpotlights(locale),
    getTrendingMovies(1, 'week'),
    getPopularMovies(1),
    getTrendingTv(1, 'week'),
    getTopRatedMovies(1),
    getUpcomingMovies(1, region),
    discoverCatalog({ ...featuredCollection.discoverParams, page: 1 }),
    getAllPublishedScreeningFilms(),
  ]);

  return (
    <div className="min-h-screen bg-[#070709]">
      {/* 1. Full-Bleed Cinema Hero Spotlight */}
      <HeroSpotlight items={spotlights} />

      {/* Alternating Editorial Rhythm: Never Repetitive Identical Grids */}
      <div className="space-y-20 py-16 md:space-y-24 md:py-20">
        {/* 2. Monumental Top 10 Trending Cinema Rail */}
        <Suspense fallback={<RailSkeleton />}>
          <MediaRail
            title={dict.home.topTenTitle}
            subtitle={dict.home.topTenSubtitle}
            items={trendingMovies.results.slice(0, 10)}
            forcedType="movie"
            viewAllHref="/movies/trending"
            viewAllLabel={dict.home.viewAll}
            ranked
          />
        </Suspense>

        {/* 3. Free Legal Full-Length Screening Room */}
        <ScreeningRoomBand films={screeningFilms} />

        {/* 4. Interactive Mood & Legal Streaming Platform Quick-Launch */}
        <MoodPlatformStrip />

        {/* 4. Asymmetric Editorial Collection Feature */}
        <EditorialSpotlightCard
          collection={featuredCollection}
          items={collectionData.results}
          locale={locale}
        />

        {/* 5. Acclaimed Television Rail */}
        <MediaRail
          title={dict.home.trendingTvTitle}
          subtitle={dict.home.trendingTvSubtitle}
          items={trendingTv.results.slice(0, 14)}
          forcedType="tv"
          viewAllHref="/tv-shows/trending"
          viewAllLabel={dict.home.viewAll}
        />

        {/* 6. Popular Cinema Rail */}
        <MediaRail
          title={dict.home.popularMoviesTitle}
          items={popularMovies.results.slice(0, 14)}
          forcedType="movie"
          viewAllHref="/movies/popular"
          viewAllLabel={dict.home.viewAll}
        />

        {/* 7. MoveiBot Concierge & Compare Interactive Showcase Band */}
        <AiShowcaseBand />

        {/* 8. Landscape Premiere Calendar (Upcoming Releases) */}
        <UpcomingCalendarRail items={upcomingMovies.results} />

        {/* 9. Cinema Canon */}
        <MediaRail
          title={dict.home.topRatedTitle}
          subtitle={dict.home.topRatedSubtitle}
          items={topRatedMovies.results.slice(0, 14)}
          forcedType="movie"
          viewAllHref="/movies/top-rated"
          viewAllLabel={dict.home.viewAll}
        />
      </div>
    </div>
  );
}
