import 'server-only';
import { tool } from 'ai';
import { z } from 'zod';
import {
  discoverCatalog,
  getMovieDetails,
  getMovieWatchProviders,
  getTrendingMovies,
  getTrendingTv,
  getTvDetails,
  getTvWatchProviders,
  searchMulti,
} from '@/lib/tmdb/client';
import { getYear } from '@/lib/tmdb/images';
import type { MediaItem, MediaType } from '@/lib/tmdb/types';
import {
  getScreeningFilmByTmdbId,
  isNativeZeroAdFilm,
  type ScreeningMoodTag,
} from '@/lib/watch/catalog';
import { getAllPublishedScreeningFilms } from '@/lib/watch/catalog-db';
import { queryScreeningRoomCatalog } from '@/lib/watch/recommendations';

export interface AgentCardItem {
  id: number;
  mediaType: MediaType;
  title: string;
  year: string;
  rating: number;
  posterPath: string | null;
  overview: string;
  freeWatchSlug?: string;
  zeroAdNative?: boolean;
}

function toAgentCards(items: MediaItem[], forcedType?: MediaType, limit = 5): AgentCardItem[] {
  return items
    .filter((item) => item.media_type !== 'person')
    .slice(0, limit)
    .map((item) => {
      const mediaType: MediaType =
        forcedType ?? (item.media_type === 'tv' || (!item.title && Boolean(item.name)) ? 'tv' : 'movie');
      const freeScreening = mediaType === 'movie' ? getScreeningFilmByTmdbId(item.id) : undefined;
      return {
        id: item.id,
        mediaType,
        title: item.title || item.name || 'Untitled',
        year: getYear(item.release_date || item.first_air_date),
        rating: Number((item.vote_average ?? 0).toFixed(1)),
        posterPath: item.poster_path,
        overview: (item.overview || '').slice(0, 180),
        freeWatchSlug: freeScreening?.slug,
        zeroAdNative: freeScreening ? isNativeZeroAdFilm(freeScreening) : undefined,
      };
    });
}

export function createMoveiBotTools(defaultRegion: string) {
  return {
    searchCatalog: tool({
      description:
        'Search live TMDB database for specific movies or TV shows by title or keyword. Always use this when a user mentions a specific film/series title.',
      inputSchema: z.object({
        query: z.string().min(1).max(100).describe('Movie or TV series search query'),
      }),
      execute: async ({ query }) => {
        const res = await searchMulti(query, 1);
        const cards = toAgentCards(res.results, undefined, 5);
        return {
          query,
          count: cards.length,
          titles: cards,
        };
      },
    }),

    discoverCatalog: tool({
      description:
        'Discover and filter movies or TV series by genre IDs, minimum rating, original language ISO code (e.g. id, ko, ja, en), decade (e.g. 2020, 2010), or streaming provider ID (Netflix=8, Prime=119, Disney+=337, AppleTV+=350, Vidio=489).',
      inputSchema: z.object({
        type: z.enum(['movie', 'tv']).default('movie'),
        genres: z
          .array(z.number().int())
          .optional()
          .describe(
            'TMDB genre IDs (Action=28, Comedy=35, Drama=18, Horror=27, Mystery=9648, Romance=10749, Sci-Fi=878, Thriller=53, Animation=16, Crime=80)'
          ),
        minRating: z.number().min(0).max(9.5).optional(),
        language: z
          .string()
          .max(5)
          .optional()
          .describe('ISO 639-1 original language code such as en, id, ko, ja, fr, es'),
        decade: z.number().int().min(1950).max(2020).optional(),
        watchProvider: z.number().int().optional(),
        sortBy: z
          .enum(['popularity.desc', 'vote_average.desc', 'vote_count.desc'])
          .optional()
          .default('vote_count.desc'),
      }),
      execute: async (input) => {
        const res = await discoverCatalog({
          type: input.type,
          genres: input.genres,
          minRating: input.minRating,
          language: input.language,
          decade: input.decade,
          watchProvider: input.watchProvider,
          watchRegion: defaultRegion,
          sortBy: input.sortBy,
          page: 1,
        });
        const cards = toAgentCards(res.results, input.type, 5);
        return {
          type: input.type,
          region: defaultRegion,
          count: cards.length,
          titles: cards,
        };
      },
    }),

    getTrendingCatalog: tool({
      description: 'Fetch live globally trending movies or TV series this week from TMDB.',
      inputSchema: z.object({
        type: z.enum(['movie', 'tv']).default('movie'),
      }),
      execute: async ({ type }) => {
        const res =
          type === 'tv' ? await getTrendingTv(1, 'week') : await getTrendingMovies(1, 'week');
        const cards = toAgentCards(res.results, type, 5);
        return {
          type,
          count: cards.length,
          titles: cards,
        };
      },
    }),

    getWatchProviders: tool({
      description:
        'Look up legal streaming, rent, and buy providers (Netflix, Disney+, Prime Video, Vidio, Apple TV+) for a specific TMDB movie or TV ID in a region.',
      inputSchema: z.object({
        id: z.number().int().positive(),
        mediaType: z.enum(['movie', 'tv']).default('movie'),
        title: z.string().optional(),
        region: z.string().length(2).optional(),
      }),
      execute: async ({ id, mediaType, title, region }) => {
        const activeRegion = (region || defaultRegion || 'ID').toUpperCase();
        const data =
          mediaType === 'tv'
            ? await getTvWatchProviders(id)
            : await getMovieWatchProviders(id);
        const country = data?.results?.[activeRegion];
        return {
          id,
          mediaType,
          title: title || `Title #${id}`,
          region: activeRegion,
          link: country?.link ?? null,
          stream: (country?.flatrate ?? []).map((p) => p.provider_name),
          free: [...(country?.free ?? []), ...(country?.ads ?? [])].map((p) => p.provider_name),
          rent: (country?.rent ?? []).map((p) => p.provider_name),
          buy: (country?.buy ?? []).map((p) => p.provider_name),
        };
      },
    }),

    getTitleDetails: tool({
      description:
        'Retrieve detailed metadata (synopsis, director/creators, runtime, cast, genres, rating) for a specific movie or TV show ID.',
      inputSchema: z.object({
        id: z.number().int().positive(),
        mediaType: z.enum(['movie', 'tv']).default('movie'),
      }),
      execute: async ({ id, mediaType }) => {
        if (mediaType === 'tv') {
          const show = await getTvDetails(id);
          if (!show) return { found: false };
          return {
            found: true,
            id: show.id,
            mediaType: 'tv' as const,
            title: show.name || show.title || 'Untitled',
            year: getYear(show.first_air_date),
            rating: Number(show.vote_average.toFixed(1)),
            seasons: show.number_of_seasons,
            episodes: show.number_of_episodes,
            genres: show.genres.map((g) => g.name),
            creators: (show.created_by ?? []).map((c) => c.name),
            topCast: (show.credits?.cast ?? []).slice(0, 5).map((c) => c.name),
            overview: show.overview,
          };
        }

        const movie = await getMovieDetails(id);
        if (!movie) return { found: false };
        const freeScreening = getScreeningFilmByTmdbId(movie.id);
        return {
          found: true,
          id: movie.id,
          mediaType: 'movie' as const,
          title: movie.title || movie.name || 'Untitled',
          year: getYear(movie.release_date),
          rating: Number(movie.vote_average.toFixed(1)),
          runtimeMinutes: movie.runtime,
          tagline: movie.tagline,
          genres: movie.genres.map((g) => g.name),
          directors: (movie.credits?.crew ?? [])
            .filter((c) => c.job === 'Director')
            .map((c) => c.name),
          topCast: (movie.credits?.cast ?? []).slice(0, 5).map((c) => c.name),
          overview: movie.overview,
          freeWatchSlug: freeScreening?.slug ?? null,
          zeroAdNative: freeScreening ? isNativeZeroAdFilm(freeScreening) : false,
        };
      },
    }),

    searchScreeningRoom: tool({
      description:
        'Search MoveiHub\'s own 100% legal, free, ad-free Screening Room catalog (65+ verified titles including Oscar-winning modern shorts, Indonesian indie cinema, contemporary sci-fi & horror, open animation, documentaries, and restored classics playable directly in MoveiHub Theater). Always invoke this when a user asks for free, ad-free, or immediately watchable full films on MoveiHub.',
      inputSchema: z.object({
        query: z.string().max(100).optional().describe('Optional title, director, country, or genre keyword'),
        category: z
          .enum([
            'all',
            'indonesian',
            'scifi',
            'modern_horror',
            'festival',
            'animation',
            'classics',
            'documentary',
            'vintage_animation',
          ])
          .optional()
          .default('all'),
        mood: z
          .enum(['short', 'warm', 'suspense', 'midnight', 'scifi', 'heritage'])
          .optional()
          .describe('Viewing mood preset'),
        maxMinutes: z.number().int().min(4).max(180).optional().describe('Maximum film duration in minutes'),
        zeroAdNativeOnly: z.boolean().optional().default(false),
      }),
      execute: async (input) => {
        const catalog = await getAllPublishedScreeningFilms();
        const matches = queryScreeningRoomCatalog(
          {
            query: input.query,
            category: input.category,
            mood: input.mood as ScreeningMoodTag | undefined,
            maxMinutes: input.maxMinutes,
            zeroAdNativeOnly: input.zeroAdNativeOnly,
            limit: 5,
          },
          catalog
        );
        const cards: AgentCardItem[] = matches.map((film) => ({
          id: film.tmdbId,
          mediaType: 'movie',
          title: film.title,
          year: String(film.year),
          rating: film.rating,
          posterPath: film.posterPath,
          overview: `${film.runtimeMinutes}m · ${film.director} · ${film.synopsisEn}`.slice(0, 180),
          freeWatchSlug: film.slug,
          zeroAdNative: isNativeZeroAdFilm(film),
        }));
        return {
          count: cards.length,
          titles: cards,
        };
      },
    }),
  };
}
