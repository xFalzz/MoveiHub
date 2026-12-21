import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Calendar, Clock, Star } from 'lucide-react';
import { getMovieDetails, pickBestTrailerKey } from '@/lib/tmdb/client';
import { getGenreLabel } from '@/lib/tmdb/constants';
import { getScreeningFilmByTmdbId } from '@/lib/watch/catalog';
import {
  formatCurrency,
  formatDate,
  formatRuntime,
  getBackdropUrl,
  getPosterUrl,
  getProfileUrl,
  getYear,
} from '@/lib/tmdb/images';
import { getRequestPreferences } from '@/lib/i18n/server';
import { getDictionary, translateMediaStatus } from '@/lib/i18n/dictionaries';
import { DetailActionBar } from '@/features/catalog/DetailActionBar';
import { WatchProvidersPanel } from '@/features/catalog/WatchProvidersPanel';
import { VideoGallery } from '@/features/catalog/VideoGallery';
import { MediaRail } from '@/features/catalog/MediaRail';

interface MoviePageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: MoviePageProps): Promise<Metadata> {
  const { id } = await params;
  const movie = await getMovieDetails(id);
  if (!movie) return { title: 'Movie Not Found' };

  const title = movie.title || movie.name || 'Movie';
  const year = getYear(movie.release_date);
  const fullTitle = year ? `${title} (${year})` : title;
  const description =
    movie.overview?.slice(0, 160) || `Explore ${fullTitle} cast, trailers, and legal streaming on MoveiHub.`;

  return {
    title: fullTitle,
    description,
    alternates: { canonical: `/movie/${id}` },
    openGraph: {
      title: `${fullTitle} | MoveiHub`,
      description,
      type: 'video.movie',
      images: movie.backdrop_path
        ? [{ url: getBackdropUrl(movie.backdrop_path, 'w1280'), width: 1280, height: 720 }]
        : undefined,
    },
  };
}

export default async function MovieDetailPage({ params }: MoviePageProps) {
  const [{ id }, { locale }] = await Promise.all([params, getRequestPreferences()]);
  const movie = await getMovieDetails(id, locale);

  if (!movie) notFound();

  const dict = getDictionary(locale);
  const title = movie.title || movie.name || 'Untitled';
  const year = getYear(movie.release_date);
  const trailerKey = pickBestTrailerKey(movie.videos?.results);
  const screeningFilm = getScreeningFilmByTmdbId(movie.id);
  const directors = (movie.credits?.crew ?? []).filter((c) => c.job === 'Director');
  const writers = (movie.credits?.crew ?? [])
    .filter((c) => c.department === 'Writing')
    .slice(0, 3);
  const cast = (movie.credits?.cast ?? []).slice(0, 12);
  const related =
    movie.recommendations?.results && movie.recommendations.results.length > 0
      ? movie.recommendations.results
      : movie.similar?.results ?? [];

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Movie',
        name: title,
        description: movie.overview,
        datePublished: movie.release_date,
        image: movie.poster_path ? getPosterUrl(movie.poster_path, 'w780') : undefined,
        director: directors.map((d) => ({ '@type': 'Person', name: d.name })),
        aggregateRating:
          movie.vote_count > 0
            ? {
                '@type': 'AggregateRating',
                ratingValue: movie.vote_average.toFixed(1),
                bestRating: '10',
                ratingCount: movie.vote_count,
              }
            : undefined,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: '/' },
          { '@type': 'ListItem', position: 2, name: 'Movies', item: '/movies/trending' },
          { '@type': 'ListItem', position: 3, name: title, item: `/movie/${movie.id}` },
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

      {/* Cinematic Full-Bleed Backdrop Header */}
      <div className="relative h-[48vh] min-h-[340px] w-full overflow-hidden md:h-[62vh]">
        <Image
          src={getBackdropUrl(movie.backdrop_path, 'w1280')}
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
            href="/movies"
            className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-white/15 bg-[#070709]/85 px-4 text-xs font-semibold text-[#F5F2EB] transition-colors hover:border-[#E5A93C]/50 hover:text-[#E5A93C]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{dict.detail.backMovies}</span>
          </Link>
        </div>
      </div>

      {/* Main Content Stage */}
      <div className="relative z-10 mx-auto -mt-36 max-w-[1440px] px-4 sm:px-6 md:-mt-48 lg:px-10">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Left: Poster + Specs */}
          <div className="lg:col-span-4 xl:col-span-3">
            <div className="relative mx-auto aspect-[2/3] w-56 overflow-hidden rounded-xl bg-[#101015] hairline-strong shadow-2xl sm:w-64 lg:w-full">
              <Image
                src={getPosterUrl(movie.poster_path, 'w780')}
                alt={title}
                fill
                priority
                sizes="(max-width: 1024px) 256px, 320px"
                className="object-cover"
              />
            </div>

            {/* Key Production Specs */}
            <dl className="mt-6 space-y-3 rounded-2xl bg-[#101015] p-5 text-sm hairline">
              <div className="flex items-center justify-between gap-4 border-b border-white/[0.06] pb-2.5">
                <dt className="text-[#A6A29A]">{dict.detail.status}</dt>
                <dd className="font-medium text-[#F5F2EB]">
                  {translateMediaStatus(movie.status, locale)}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 border-b border-white/[0.06] pb-2.5">
                <dt className="text-[#A6A29A]">{dict.detail.released}</dt>
                <dd className="font-mono text-xs tabular-nums text-[#F5F2EB]">
                  {formatDate(movie.release_date, locale)}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 border-b border-white/[0.06] pb-2.5">
                <dt className="text-[#A6A29A]">{dict.detail.runtime}</dt>
                <dd className="font-mono text-xs tabular-nums text-[#F5F2EB]">
                  {formatRuntime(movie.runtime) || '-'}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 border-b border-white/[0.06] pb-2.5">
                <dt className="text-[#A6A29A]">{dict.detail.budget}</dt>
                <dd className="font-mono text-xs tabular-nums text-[#F5F2EB]">
                  {formatCurrency(movie.budget)}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-[#A6A29A]">{dict.detail.revenue}</dt>
                <dd className="font-mono text-xs tabular-nums text-[#E5A93C]">
                  {formatCurrency(movie.revenue)}
                </dd>
              </div>
            </dl>
          </div>

          {/* Right: Editorial Details, Actions, Watch Providers, Cast, Videos */}
          <div className="space-y-10 lg:col-span-8 xl:col-span-9 lg:pt-12">
            <div>
              {movie.tagline && (
                <p className="font-serif text-xl italic text-[#E5A93C] sm:text-2xl">
                  &ldquo;{movie.tagline}&rdquo;
                </p>
              )}
              <h1 className="mt-2 text-balance text-3xl font-extrabold tracking-[-0.03em] text-[#F5F2EB] sm:text-5xl">
                {title}
              </h1>

              {/* Metadata Strip */}
              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[#D4D0C8]">
                {movie.vote_average > 0 && (
                  <span className="inline-flex items-center gap-1.5 font-mono font-semibold tabular-nums">
                    <Star className="h-4 w-4 fill-[#E5A93C] text-[#E5A93C]" aria-hidden="true" />
                    <span className="text-[#F5F2EB]">{movie.vote_average.toFixed(1)}</span>
                    <span className="text-xs font-normal text-[#A6A29A]">
                      TMDB ({movie.vote_count.toLocaleString()})
                    </span>
                  </span>
                )}
                {year && (
                  <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                    <Calendar className="h-4 w-4 text-[#A6A29A]" aria-hidden="true" />
                    {year}
                  </span>
                )}
                {movie.runtime ? (
                  <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                    <Clock className="h-4 w-4 text-[#A6A29A]" aria-hidden="true" />
                    {formatRuntime(movie.runtime)}
                  </span>
                ) : null}
              </div>

              {/* Genres (Clickable to Discover) */}
              {movie.genres && movie.genres.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {movie.genres.map((genre) => (
                    <Link
                      key={genre.id}
                      href={`/discover?type=movie&genres=${genre.id}`}
                      className="rounded-md border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-[#F5F2EB] transition-colors hover:border-[#E5A93C]/50 hover:text-[#E5A93C]"
                    >
                      {getGenreLabel(genre.id, locale) || genre.name}
                    </Link>
                  ))}
                </div>
              )}

              {/* Functional Action Bar */}
              <div className="mt-7">
                <DetailActionBar
                  id={movie.id}
                  mediaType="movie"
                  title={title}
                  posterPath={movie.poster_path}
                  releaseYear={year}
                  rating={movie.vote_average}
                  trailerKey={trailerKey}
                  freeWatchSlug={screeningFilm?.slug ?? null}
                />
              </div>
            </div>

            {/* Synopsis + Creative Credits */}
            <section aria-label="Synopsis" className="space-y-4">
              <h2 className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#E5A93C]">
                {dict.detail.overview}
              </h2>
              <p className="max-w-[72ch] text-base leading-relaxed text-[#D4D0C8]">
                {movie.overview || dict.detail.noOverviewMovie}
              </p>

              {(directors.length > 0 || writers.length > 0) && (
                <div className="flex flex-wrap gap-x-10 gap-y-4 pt-2">
                  {directors.length > 0 && (
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#A6A29A]">
                        {dict.detail.director}
                      </p>
                      <div className="mt-1 flex flex-wrap gap-2">
                        {directors.map((d) => (
                          <Link
                            key={d.id}
                            href={`/person/${d.id}`}
                            className="text-sm font-semibold text-[#F5F2EB] transition-colors hover:text-[#E5A93C]"
                          >
                            {d.name}
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                  {writers.length > 0 && (
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#A6A29A]">
                        {dict.detail.writing}
                      </p>
                      <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1">
                        {writers.map((w) => (
                          <Link
                            key={`${w.id}-${w.job}`}
                            href={`/person/${w.id}`}
                            className="text-sm font-medium text-[#D4D0C8] transition-colors hover:text-[#E5A93C]"
                          >
                            {w.name}
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </section>

            {/* Region-Aware Legal Streaming Providers */}
            <WatchProvidersPanel providersResponse={movie['watch/providers']} />

            {/* Clickable Top Cast -> /person/[id] */}
            {cast.length > 0 && (
              <section aria-label="Top billed cast" className="space-y-5">
                <div>
                  <h2 className="text-2xl font-bold text-[#F5F2EB]">{dict.detail.cast}</h2>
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
                          {person.character || dict.common.person}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {/* Official Videos & Trailers */}
            <VideoGallery
              id={movie.id}
              mediaType="movie"
              title={title}
              videos={movie.videos?.results ?? []}
            />
          </div>
        </div>
      </div>

      {/* Similar & Recommended Rail */}
      {related.length > 0 && (
        <div className="mt-20">
          <MediaRail
            title={dict.detail.similar}
            items={related.slice(0, 14)}
            forcedType="movie"
          />
        </div>
      )}
    </div>
  );
}
