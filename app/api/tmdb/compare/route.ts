import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getMovieDetails, getTvDetails, pickBestTrailerKey } from '@/lib/tmdb/client';
import { getGenreLabel } from '@/lib/tmdb/constants';
import { getYear } from '@/lib/tmdb/images';

const CompareQuerySchema = z.object({
  id: z.coerce.number().int().positive(),
  type: z.enum(['movie', 'tv']).default('movie'),
  region: z
    .string()
    .regex(/^[A-Z]{2}$/)
    .optional()
    .default('ID'),
  locale: z.enum(['en', 'id']).optional().default('en'),
});

export interface CompareTitleData {
  id: number;
  mediaType: 'movie' | 'tv';
  title: string;
  tagline: string;
  year: string;
  posterPath: string | null;
  backdropPath: string | null;
  rating: number;
  voteCount: number;
  runtimeMinutes: number | null;
  seasons: number | null;
  episodes: number | null;
  budget: number;
  revenue: number;
  roiMultiple: number | null;
  status: string;
  genres: string[];
  creators: string[];
  topCast: string[];
  streamProviders: string[];
  rentProviders: string[];
  trailerKey: string | null;
}

export async function GET(request: NextRequest) {
  const parsed = CompareQuerySchema.safeParse({
    id: request.nextUrl.searchParams.get('id'),
    type: request.nextUrl.searchParams.get('type') ?? 'movie',
    region: (request.nextUrl.searchParams.get('region') ?? 'ID').toUpperCase(),
    locale: request.nextUrl.searchParams.get('locale') === 'id' ? 'id' : 'en',
  });

  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid comparison parameters.' }, { status: 400 });
  }

  const { id, type, region, locale } = parsed.data;

  if (type === 'tv') {
    const show = await getTvDetails(id, locale);
    if (!show) {
      return NextResponse.json({ error: 'Series not found.' }, { status: 404 });
    }
    const country = show['watch/providers']?.results?.[region];
    const payload: CompareTitleData = {
      id: show.id,
      mediaType: 'tv',
      title: show.name || show.title || 'Untitled',
      tagline: show.tagline || '',
      year: getYear(show.first_air_date),
      posterPath: show.poster_path,
      backdropPath: show.backdrop_path,
      rating: Number((show.vote_average ?? 0).toFixed(1)),
      voteCount: show.vote_count ?? 0,
      runtimeMinutes: show.episode_run_time?.[0] ?? null,
      seasons: show.number_of_seasons,
      episodes: show.number_of_episodes,
      budget: 0,
      revenue: 0,
      roiMultiple: null,
      status: show.status,
      genres: (show.genres ?? []).map((g) => getGenreLabel(g.id, locale) || g.name),
      creators: (show.created_by ?? []).map((c) => c.name),
      topCast: (show.credits?.cast ?? []).slice(0, 4).map((c) => c.name),
      streamProviders: (country?.flatrate ?? []).map((p) => p.provider_name),
      rentProviders: (country?.rent ?? []).map((p) => p.provider_name),
      trailerKey: pickBestTrailerKey(show.videos?.results),
    };

    return NextResponse.json(payload, {
      headers: { 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=7200' },
    });
  }

  const movie = await getMovieDetails(id, locale);
  if (!movie) {
    return NextResponse.json({ error: 'Movie not found.' }, { status: 404 });
  }

  const country = movie['watch/providers']?.results?.[region];
  const roi =
    movie.budget > 0 && movie.revenue > 0
      ? Number((movie.revenue / movie.budget).toFixed(2))
      : null;

  const payload: CompareTitleData = {
    id: movie.id,
    mediaType: 'movie',
    title: movie.title || movie.name || 'Untitled',
    tagline: movie.tagline || '',
    year: getYear(movie.release_date),
    posterPath: movie.poster_path,
    backdropPath: movie.backdrop_path,
    rating: Number((movie.vote_average ?? 0).toFixed(1)),
    voteCount: movie.vote_count ?? 0,
    runtimeMinutes: movie.runtime,
    seasons: null,
    episodes: null,
    budget: movie.budget,
    revenue: movie.revenue,
    roiMultiple: roi,
    status: movie.status,
    genres: (movie.genres ?? []).map((g) => getGenreLabel(g.id, locale) || g.name),
    creators: (movie.credits?.crew ?? [])
      .filter((c) => c.job === 'Director')
      .map((c) => c.name),
    topCast: (movie.credits?.cast ?? []).slice(0, 4).map((c) => c.name),
    streamProviders: (country?.flatrate ?? []).map((p) => p.provider_name),
    rentProviders: (country?.rent ?? []).map((p) => p.provider_name),
    trailerKey: pickBestTrailerKey(movie.videos?.results),
  };

  return NextResponse.json(payload, {
    headers: { 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=7200' },
  });
}
