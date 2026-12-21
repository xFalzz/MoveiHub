import 'server-only';
import { cache } from 'react';
import { getServerEnv } from '@/lib/env';
import type { Locale } from '@/lib/i18n/dictionaries';
import { getGenreLabel } from '@/lib/tmdb/constants';
import { getYear } from '@/lib/tmdb/images';
import type {
  DiscoverParams,
  HeroSpotlightItem,
  MediaItem,
  MediaType,
  MovieDetail,
  PaginatedResponse,
  PersonDetail,
  TmdbSeasonDetails,
  TmdbVideo,
  TmdbWatchProvidersResponse,
  TvDetail,
} from '@/lib/tmdb/types';

const TMDB_BASE_URL = 'https://api.themoviedb.org/3';

interface FetchOptions {
  params?: Record<string, string | number | boolean | undefined>;
  revalidate?: number;
}

const EMPTY_PAGE = <T,>(): PaginatedResponse<T> => ({
  page: 1,
  results: [],
  total_pages: 0,
  total_results: 0,
});

async function tmdbFetch<T>(endpoint: string, options: FetchOptions = {}): Promise<T | null> {
  const { tmdbApiKey } = getServerEnv();
  if (!tmdbApiKey) {
    console.error('[TMDB] Missing TMDB_API_KEY / NEXT_PUBLIC_TMDB_API_KEY');
    return null;
  }

  const url = new URL(`${TMDB_BASE_URL}${endpoint}`);
  url.searchParams.set('api_key', tmdbApiKey);

  if (options.params) {
    for (const [key, value] of Object.entries(options.params)) {
      if (value !== undefined && value !== '') {
        url.searchParams.set(key, String(value));
      }
    }
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10_000);

    const response = await fetch(url.toString(), {
      signal: controller.signal,
      next: { revalidate: options.revalidate ?? 3600 },
    });

    clearTimeout(timeout);

    if (!response.ok) {
      if (response.status !== 404) {
        console.error(`[TMDB] ${endpoint} failed with HTTP ${response.status}`);
      }
      return null;
    }

    return (await response.json()) as T;
  } catch (error) {
    console.error(`[TMDB] Network error on ${endpoint}:`, error);
    return null;
  }
}

export function pickBestTrailerKey(videos: TmdbVideo[] | undefined): string | null {
  if (!videos || videos.length === 0) return null;
  const ytVideos = videos.filter((v) => v.site === 'YouTube');
  const officialTrailer = ytVideos.find((v) => v.type === 'Trailer' && v.official);
  if (officialTrailer) return officialTrailer.key;
  const anyTrailer = ytVideos.find((v) => v.type === 'Trailer');
  if (anyTrailer) return anyTrailer.key;
  const teaser = ytVideos.find((v) => v.type === 'Teaser');
  return teaser?.key ?? ytVideos[0]?.key ?? null;
}

// ============================================================================
// Movies Catalog
// ============================================================================

export const getTrendingMovies = cache(async (page = 1, window: 'day' | 'week' = 'week') => {
  const data = await tmdbFetch<PaginatedResponse<MediaItem>>(`/trending/movie/${window}`, {
    params: { page },
    revalidate: 1800,
  });
  return data ?? EMPTY_PAGE<MediaItem>();
});

export const getPopularMovies = cache(async (page = 1) => {
  const data = await tmdbFetch<PaginatedResponse<MediaItem>>('/movie/popular', {
    params: { page },
    revalidate: 3600,
  });
  return data ?? EMPTY_PAGE<MediaItem>();
});

export const getTopRatedMovies = cache(async (page = 1) => {
  const data = await tmdbFetch<PaginatedResponse<MediaItem>>('/movie/top_rated', {
    params: { page },
    revalidate: 7200,
  });
  return data ?? EMPTY_PAGE<MediaItem>();
});

export const getNowPlayingMovies = cache(async (page = 1, region?: string) => {
  const data = await tmdbFetch<PaginatedResponse<MediaItem>>('/movie/now_playing', {
    params: { page, region },
    revalidate: 3600,
  });
  return data ?? EMPTY_PAGE<MediaItem>();
});

export const getUpcomingMovies = cache(async (page = 1, region?: string) => {
  const data = await tmdbFetch<PaginatedResponse<MediaItem>>('/movie/upcoming', {
    params: { page, region },
    revalidate: 3600,
  });
  return data ?? EMPTY_PAGE<MediaItem>();
});

export const getMovieDetails = cache(async (movieId: string | number, locale: Locale = 'en') => {
  const tmdbLang = locale === 'id' ? 'id-ID' : 'en-US';
  const data = await tmdbFetch<MovieDetail>(`/movie/${movieId}`, {
    params: {
      language: tmdbLang,
      append_to_response: 'videos,credits,similar,recommendations,watch/providers,reviews',
    },
    revalidate: 3600,
  });

  if (data && locale === 'id' && (!data.overview || !data.videos?.results?.length)) {
    const fallback = await tmdbFetch<MovieDetail>(`/movie/${movieId}`, {
      params: { language: 'en-US', append_to_response: 'videos' },
      revalidate: 3600,
    });
    if (fallback) {
      return {
        ...data,
        overview: data.overview || fallback.overview,
        tagline: data.tagline || fallback.tagline,
        videos:
          data.videos?.results && data.videos.results.length > 0
            ? data.videos
            : fallback.videos,
      };
    }
  }

  return data;
});

export const getMovieVideos = cache(async (movieId: string | number) => {
  const data = await tmdbFetch<{ id: number; results: TmdbVideo[] }>(`/movie/${movieId}/videos`, {
    revalidate: 7200,
  });
  return data?.results ?? [];
});

export const getMovieWatchProviders = cache(async (movieId: string | number) => {
  return tmdbFetch<TmdbWatchProvidersResponse>(`/movie/${movieId}/watch/providers`, {
    revalidate: 7200,
  });
});

// ============================================================================
// TV Series Catalog
// ============================================================================

export const getTrendingTv = cache(async (page = 1, window: 'day' | 'week' = 'week') => {
  const data = await tmdbFetch<PaginatedResponse<MediaItem>>(`/trending/tv/${window}`, {
    params: { page },
    revalidate: 1800,
  });
  return data ?? EMPTY_PAGE<MediaItem>();
});

export const getPopularTv = cache(async (page = 1) => {
  const data = await tmdbFetch<PaginatedResponse<MediaItem>>('/tv/popular', {
    params: { page },
    revalidate: 3600,
  });
  return data ?? EMPTY_PAGE<MediaItem>();
});

export const getTopRatedTv = cache(async (page = 1) => {
  const data = await tmdbFetch<PaginatedResponse<MediaItem>>('/tv/top_rated', {
    params: { page },
    revalidate: 7200,
  });
  return data ?? EMPTY_PAGE<MediaItem>();
});

export const getAiringTodayTv = cache(async (page = 1) => {
  const data = await tmdbFetch<PaginatedResponse<MediaItem>>('/tv/airing_today', {
    params: { page },
    revalidate: 1800,
  });
  return data ?? EMPTY_PAGE<MediaItem>();
});

export const getTvDetails = cache(async (tvId: string | number, locale: Locale = 'en') => {
  const tmdbLang = locale === 'id' ? 'id-ID' : 'en-US';
  const data = await tmdbFetch<TvDetail>(`/tv/${tvId}`, {
    params: {
      language: tmdbLang,
      append_to_response: 'videos,credits,similar,recommendations,watch/providers,reviews',
    },
    revalidate: 3600,
  });

  if (data && locale === 'id' && (!data.overview || !data.videos?.results?.length)) {
    const fallback = await tmdbFetch<TvDetail>(`/tv/${tvId}`, {
      params: { language: 'en-US', append_to_response: 'videos' },
      revalidate: 3600,
    });
    if (fallback) {
      return {
        ...data,
        overview: data.overview || fallback.overview,
        tagline: data.tagline || fallback.tagline,
        videos:
          data.videos?.results && data.videos.results.length > 0
            ? data.videos
            : fallback.videos,
      };
    }
  }

  return data;
});

export const getTvVideos = cache(async (tvId: string | number) => {
  const data = await tmdbFetch<{ id: number; results: TmdbVideo[] }>(`/tv/${tvId}/videos`, {
    revalidate: 7200,
  });
  return data?.results ?? [];
});

export const getTvSeasonDetails = cache(async (tvId: string | number, seasonNumber: number) => {
  return tmdbFetch<TmdbSeasonDetails>(`/tv/${tvId}/season/${seasonNumber}`, {
    revalidate: 7200,
  });
});

export const getTvWatchProviders = cache(async (tvId: string | number) => {
  return tmdbFetch<TmdbWatchProvidersResponse>(`/tv/${tvId}/watch/providers`, {
    revalidate: 7200,
  });
});

// ============================================================================
// People, Search & Advanced Discovery
// ============================================================================

export const getPersonDetails = cache(async (personId: string | number) => {
  return tmdbFetch<PersonDetail>(`/person/${personId}`, {
    params: {
      append_to_response: 'combined_credits,external_ids',
    },
    revalidate: 7200,
  });
});

export const searchMulti = cache(async (query: string, page = 1) => {
  const clean = query.trim();
  if (!clean) return EMPTY_PAGE<MediaItem>();
  const data = await tmdbFetch<PaginatedResponse<MediaItem>>('/search/multi', {
    params: { query: clean, page, include_adult: false },
    revalidate: 300,
  });
  return data ?? EMPTY_PAGE<MediaItem>();
});

export const searchByType = cache(
  async (query: string, type: 'movie' | 'tv' | 'person', page = 1) => {
    const clean = query.trim();
    if (!clean) return EMPTY_PAGE<MediaItem>();
    const data = await tmdbFetch<PaginatedResponse<MediaItem>>(`/search/${type}`, {
      params: { query: clean, page, include_adult: false },
      revalidate: 300,
    });
    if (!data) return EMPTY_PAGE<MediaItem>();
    return {
      ...data,
      results: data.results.map((item) => ({ ...item, media_type: type })),
    };
  }
);

export const discoverCatalog = cache(async (params: DiscoverParams) => {
  const type: MediaType = params.type === 'tv' ? 'tv' : 'movie';
  const queryParams: Record<string, string | number | boolean | undefined> = {
    page: params.page ?? 1,
    include_adult: false,
    sort_by: params.sortBy || 'popularity.desc',
    'vote_count.gte': params.minRating ? 80 : 20,
  };

  if (params.genres && params.genres.length > 0) {
    queryParams.with_genres = params.genres.join(',');
  }
  if (params.minRating && params.minRating > 0) {
    queryParams['vote_average.gte'] = params.minRating;
  }
  if (params.language) {
    queryParams.with_original_language = params.language;
  }
  if (params.year) {
    if (type === 'movie') {
      queryParams.primary_release_year = params.year;
    } else {
      queryParams.first_air_date_year = params.year;
    }
  } else if (params.decade) {
    const start = `${params.decade}-01-01`;
    const end = `${params.decade + 9}-12-31`;
    if (type === 'movie') {
      queryParams['primary_release_date.gte'] = start;
      queryParams['primary_release_date.lte'] = end;
    } else {
      queryParams['first_air_date.gte'] = start;
      queryParams['first_air_date.lte'] = end;
    }
  }

  if (params.watchProvider) {
    queryParams.with_watch_providers = params.watchProvider;
    queryParams.watch_region = params.watchRegion || 'ID';
  }

  const data = await tmdbFetch<PaginatedResponse<MediaItem>>(`/discover/${type}`, {
    params: queryParams,
    revalidate: 1800,
  });

  if (!data) return EMPTY_PAGE<MediaItem>();
  return {
    ...data,
    results: data.results.map((item) => ({ ...item, media_type: type })),
  };
});

// ============================================================================
// Composite Editorial Builders (Parallel, Waterfall-Free)
// ============================================================================

export const getHeroSpotlights = cache(async (locale: Locale = 'en'): Promise<HeroSpotlightItem[]> => {
  const tmdbLang = locale === 'id' ? 'id-ID' : 'en-US';
  const [trendingLoc, trendingEn] = await Promise.all([
    tmdbFetch<PaginatedResponse<MediaItem>>('/trending/movie/week', {
      params: { page: 1, language: tmdbLang },
      revalidate: 1800,
    }),
    locale === 'id' ? getTrendingMovies(1, 'week') : Promise.resolve(null),
  ]);

  const list = trendingLoc?.results?.length ? trendingLoc.results : trendingEn?.results ?? [];
  const enOverviewMap = new Map<number, string>();
  if (trendingEn?.results) {
    for (const item of trendingEn.results) enOverviewMap.set(item.id, item.overview);
  }

  const candidates = list.filter((m) => m.backdrop_path).slice(0, 5);
  const trailers = await Promise.all(candidates.map((movie) => getMovieVideos(movie.id)));

  return candidates.map((movie, idx) => ({
    id: movie.id,
    mediaType: 'movie',
    title: movie.title || movie.name || 'Untitled',
    overview: movie.overview || enOverviewMap.get(movie.id) || '',
    backdropPath: movie.backdrop_path,
    posterPath: movie.poster_path,
    releaseYear: getYear(movie.release_date),
    rating: movie.vote_average,
    genres: (movie.genre_ids ?? [])
      .slice(0, 3)
      .map((gid) => getGenreLabel(gid, locale))
      .filter(Boolean),
    trailerKey: pickBestTrailerKey(trailers[idx]),
  }));
});

export const getNewTrailersShowcase = cache(async () => {
  const [nowPlaying, upcoming] = await Promise.all([
    getNowPlayingMovies(1),
    getUpcomingMovies(1),
  ]);

  const mergedMap = new Map<number, MediaItem>();
  for (const item of [...nowPlaying.results.slice(0, 6), ...upcoming.results.slice(0, 6)]) {
    if (item.backdrop_path && !mergedMap.has(item.id)) {
      mergedMap.set(item.id, item);
    }
  }

  const items = Array.from(mergedMap.values()).slice(0, 10);
  const videoLists = await Promise.all(items.map((item) => getMovieVideos(item.id)));

  return items
    .map((item, index) => {
      const trailerKey = pickBestTrailerKey(videoLists[index]);
      const trailerVideo = videoLists[index].find((v) => v.key === trailerKey);
      return {
        id: item.id,
        title: item.title || item.name || 'Untitled',
        backdropPath: item.backdrop_path,
        posterPath: item.poster_path,
        releaseDate: item.release_date || '',
        rating: item.vote_average,
        trailerKey,
        trailerName: trailerVideo?.name || 'Official Trailer',
        trailerType: trailerVideo?.type || 'Trailer',
      };
    })
    .filter((entry): entry is typeof entry & { trailerKey: string } => Boolean(entry.trailerKey));
});
