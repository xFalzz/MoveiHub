import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Calendar, Clock, Layers, Star } from 'lucide-react';
import { getTvDetails, getTvSeasonDetails, pickBestTrailerKey } from '@/lib/tmdb/client';
import {
  formatDate,
  formatRuntime,
  getBackdropUrl,
  getPosterUrl,
  getProfileUrl,
  getYear,
} from '@/lib/tmdb/images';
import { getRequestPreferences } from '@/lib/i18n/server';
import { getDictionary } from '@/lib/i18n/dictionaries';
import { DetailActionBar } from '@/features/catalog/DetailActionBar';
import { WatchProvidersPanel } from '@/features/catalog/WatchProvidersPanel';
import { SeasonEpisodeExplorer } from '@/features/catalog/SeasonEpisodeExplorer';
import { VideoGallery } from '@/features/catalog/VideoGallery';
import { MediaRail } from '@/features/catalog/MediaRail';

interface TvPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: TvPageProps): Promise<Metadata> {
  const { id } = await params;
  const show = await getTvDetails(id);
  if (!show) return { title: 'TV Series Not Found' };

  const title = show.name || show.title || 'TV Series';
  const year = getYear(show.first_air_date);
  const fullTitle = year ? `${title} (${year})` : title;
  const description =
    show.overview?.slice(0, 160) || `Explore ${fullTitle} episodes, cast, trailers, and legal streaming on MoveiHub.`;

  return {
    title: fullTitle,
    description,
    alternates: { canonical: `/tv/${id}` },
    openGraph: {
      title: `${fullTitle} | MoveiHub`,
      description,
      type: 'video.tv_show',
      images: show.backdrop_path
        ? [{ url: getBackdropUrl(show.backdrop_path, 'w1280'), width: 1280, height: 720 }]
        : undefined,
    },
  };
}

export default async function TvDetailPage({ params }: TvPageProps) {
  const { id } = await params;
  const [show, { locale }] = await Promise.all([
    getTvDetails(id),
    getRequestPreferences(),
  ]);

  if (!show) notFound();

  const firstValidSeason =
    show.seasons.find((s) => s.season_number > 0)?.season_number ??
    show.seasons[0]?.season_number ??
    1;
  const initialSeason = await getTvSeasonDetails(show.id, firstValidSeason);

  const dict = getDictionary(locale);
  const title = show.name || show.title || 'Untitled';
  const year = getYear(show.first_air_date);
  const runtime = show.episode_run_time?.[0] ?? null;
  const trailerKey = pickBestTrailerKey(show.videos?.results);
  const cast = (show.credits?.cast ?? []).slice(0, 12);
  const related =
    show.recommendations?.results && show.recommendations.results.length > 0
      ? show.recommendations.results
      : show.similar?.results ?? [];

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'TVSeries',
        name: title,
        description: show.overview,
        datePublished: show.first_air_date,
        numberOfSeasons: show.number_of_seasons,
        numberOfEpisodes: show.number_of_episodes,
        image: show.poster_path ? getPosterUrl(show.poster_path, 'w780') : undefined,
        aggregateRating:
          show.vote_count > 0
            ? {
                '@type': 'AggregateRating',
                ratingValue: show.vote_average.toFixed(1),
                bestRating: '10',
                ratingCount: show.vote_count,
              }
            : undefined,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: '/' },
          { '@type': 'ListItem', position: 2, name: 'Series', item: '/tv-shows/trending' },
          { '@type': 'ListItem', position: 3, name: title, item: `/tv/${show.id}` },
        ],
      },
    ],
  };

  return (
    <div className="min-h-screen bg-[#070709] pb-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Backdrop Header */}
      <div className="relative h-[48vh] min-h-[340px] w-full overflow-hidden md:h-[62vh]">
        <Image
          src={getBackdropUrl(show.backdrop_path, 'w1280')}
          alt={title}
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#070709] via-[#070709]/65 to-[#070709]/30" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#070709]/90 via-transparent to-transparent" />

        <div className="relative z-10 mx-auto max-w-[1440px] px-4 pt-24 sm:px-6 lg:px-10">
          <Link
            href="/tv-shows"
            className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-white/15 bg-black/50 px-4 text-xs font-semibold text-[#F5F2EB] backdrop-blur-sm transition-colors hover:border-[#E5A93C]/50 hover:text-[#E5A93C]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to TV Series</span>
          </Link>
        </div>
      </div>

      {/* Main Content */}
      <div className="relative z-10 mx-auto -mt-36 max-w-[1440px] px-4 sm:px-6 md:-mt-48 lg:px-10">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Left: Poster + Series Specs */}
          <div className="lg:col-span-4 xl:col-span-3">
            <div className="relative mx-auto aspect-[2/3] w-56 overflow-hidden rounded-xl bg-[#101015] hairline-strong shadow-2xl sm:w-64 lg:w-full">
              <Image
                src={getPosterUrl(show.poster_path, 'w780')}
                alt={title}
                fill
                priority
                sizes="(max-width: 1024px) 256px, 320px"
                className="object-cover"
              />
            </div>

            <dl className="mt-6 space-y-3 rounded-2xl bg-[#101015] p-5 text-sm hairline">
              <div className="flex items-center justify-between gap-4 border-b border-white/[0.06] pb-2.5">
                <dt className="text-[#A6A29A]">{dict.detail.status}</dt>
                <dd className="font-medium text-[#F5F2EB]">{show.status}</dd>
              </div>
              <div className="flex items-center justify-between gap-4 border-b border-white/[0.06] pb-2.5">
                <dt className="text-[#A6A29A]">{dict.detail.firstAired}</dt>
                <dd className="font-mono text-xs tabular-nums text-[#F5F2EB]">
                  {formatDate(show.first_air_date, locale)}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 border-b border-white/[0.06] pb-2.5">
                <dt className="text-[#A6A29A]">{dict.detail.seasons}</dt>
                <dd className="font-mono text-xs tabular-nums text-[#E5A93C]">
                  {show.number_of_seasons}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 border-b border-white/[0.06] pb-2.5">
                <dt className="text-[#A6A29A]">{dict.detail.episodesLabel}</dt>
                <dd className="font-mono text-xs tabular-nums text-[#F5F2EB]">
                  {show.number_of_episodes}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-[#A6A29A]">{dict.detail.runtime}</dt>
                <dd className="font-mono text-xs tabular-nums text-[#F5F2EB]">
                  {runtime ? `${formatRuntime(runtime)} / ep` : '—'}
                </dd>
              </div>
            </dl>
          </div>

          {/* Right: Unified Luxury Detail Body */}
          <div className="space-y-10 lg:col-span-8 xl:col-span-9 lg:pt-12">
            <div>
              {show.tagline && (
                <p className="font-serif text-xl italic text-[#E5A93C] sm:text-2xl">
                  &ldquo;{show.tagline}&rdquo;
                </p>
              )}
              <h1 className="mt-2 text-balance text-3xl font-extrabold tracking-[-0.03em] text-[#F5F2EB] sm:text-5xl">
                {title}
              </h1>

              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[#D4D0C8]">
                {show.vote_average > 0 && (
                  <span className="inline-flex items-center gap-1.5 font-mono font-semibold tabular-nums">
                    <Star className="h-4 w-4 fill-[#E5A93C] text-[#E5A93C]" aria-hidden="true" />
                    <span className="text-[#F5F2EB]">{show.vote_average.toFixed(1)}</span>
                    <span className="text-xs font-normal text-[#A6A29A]">
                      TMDB ({show.vote_count.toLocaleString()})
                    </span>
                  </span>
                )}
                {year && (
                  <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                    <Calendar className="h-4 w-4 text-[#A6A29A]" aria-hidden="true" />
                    {year}
                  </span>
                )}
                <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                  <Layers className="h-4 w-4 text-[#A6A29A]" aria-hidden="true" />
                  {show.number_of_seasons} Seasons
                </span>
                {runtime ? (
                  <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                    <Clock className="h-4 w-4 text-[#A6A29A]" aria-hidden="true" />
                    {formatRuntime(runtime)}/ep
                  </span>
                ) : null}
              </div>

              {show.genres && show.genres.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {show.genres.map((genre) => (
                    <Link
                      key={genre.id}
                      href={`/discover?type=tv&genres=${genre.id}`}
                      className="rounded-md border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-[#F5F2EB] transition-colors hover:border-[#E5A93C]/50 hover:text-[#E5A93C]"
                    >
                      {genre.name}
                    </Link>
                  ))}
                </div>
              )}

              <div className="mt-7">
                <DetailActionBar
                  id={show.id}
                  mediaType="tv"
                  title={title}
                  posterPath={show.poster_path}
                  releaseYear={year}
                  rating={show.vote_average}
                  trailerKey={trailerKey}
                />
              </div>
            </div>

            {/* Overview + Creators */}
            <section aria-label="Series overview" className="space-y-4">
              <h2 className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#E5A93C]">
                {dict.detail.overview}
              </h2>
              <p className="max-w-[72ch] text-base leading-relaxed text-[#D4D0C8]">
                {show.overview || 'No synopsis is currently available for this series.'}
              </p>

              {show.created_by && show.created_by.length > 0 && (
                <div className="pt-2">
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#A6A29A]">
                    {dict.detail.creator}
                  </p>
                  <div className="mt-1 flex flex-wrap gap-3">
                    {show.created_by.map((creator) => (
                      <Link
                        key={creator.id}
                        href={`/person/${creator.id}`}
                        className="text-sm font-semibold text-[#F5F2EB] transition-colors hover:text-[#E5A93C]"
                      >
                        {creator.name}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </section>

            {/* Legal Watch Providers */}
            <WatchProvidersPanel providersResponse={show['watch/providers']} />

            {/* Interactive Season & Episode Explorer */}
            <SeasonEpisodeExplorer
              tvId={show.id}
              seasons={show.seasons}
              initialSeason={initialSeason}
            />

            {/* Clickable Cast */}
            {cast.length > 0 && (
              <section aria-label="Series cast" className="space-y-5">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#E5A93C]">
                    Ensemble
                  </p>
                  <h2 className="mt-1 text-2xl font-bold text-[#F5F2EB]">{dict.detail.cast}</h2>
                </div>
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
                  {cast.map((person) => (
                    <Link
                      key={person.id}
                      href={`/person/${person.id}`}
                      className="group overflow-hidden rounded-xl bg-[#101015] hairline transition-colors hover:border-[#E5A93C]/50"
                    >
                      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#181820]">
                        <Image
                          src={getProfileUrl(person.profile_path, 'w185')}
                          alt={person.name}
                          fill
                          sizes="(max-width: 640px) 45vw, 180px"
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </div>
                      <div className="p-3">
                        <p className="line-clamp-1 text-xs font-bold text-[#F5F2EB] group-hover:text-[#E5A93C]">
                          {person.name}
                        </p>
                        <p className="mt-0.5 line-clamp-1 text-[11px] text-[#A6A29A]">
                          {person.character || 'Cast'}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {/* Videos */}
            <VideoGallery
              id={show.id}
              mediaType="tv"
              title={title}
              videos={show.videos?.results ?? []}
            />
          </div>
        </div>
      </div>

      {/* Similar Series */}
      {related.length > 0 && (
        <div className="mt-20">
          <MediaRail
            eyebrow="Continue Watching"
            title={dict.detail.similar}
            items={related.slice(0, 14)}
            forcedType="tv"
          />
        </div>
      )}
    </div>
  );
}
