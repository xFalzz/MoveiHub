export type MediaType = 'movie' | 'tv';
export type MultiMediaType = 'movie' | 'tv' | 'person';

export interface TmdbGenre {
  id: number;
  name: string;
}

export interface TmdbProductionCompany {
  id: number;
  logo_path: string | null;
  name: string;
  origin_country: string;
}

export interface TmdbVideo {
  id: string;
  iso_639_1: string;
  iso_3166_1: string;
  key: string;
  name: string;
  official: boolean;
  published_at: string;
  site: string;
  size: number;
  type: string;
}

export interface TmdbCastMember {
  id: number;
  name: string;
  original_name?: string;
  character?: string;
  profile_path: string | null;
  known_for_department?: string;
  order?: number;
}

export interface TmdbCrewMember {
  id: number;
  name: string;
  job: string;
  department: string;
  profile_path: string | null;
}

export interface TmdbWatchProvider {
  logo_path: string;
  provider_id: number;
  provider_name: string;
  display_priority: number;
}

export interface TmdbWatchProviderCountry {
  link?: string;
  flatrate?: TmdbWatchProvider[];
  rent?: TmdbWatchProvider[];
  buy?: TmdbWatchProvider[];
  free?: TmdbWatchProvider[];
  ads?: TmdbWatchProvider[];
}

export interface TmdbWatchProvidersResponse {
  results?: Record<string, TmdbWatchProviderCountry>;
}

export interface TmdbReview {
  id: string;
  author: string;
  author_details: {
    name: string;
    username: string;
    avatar_path: string | null;
    rating: number | null;
  };
  content: string;
  created_at: string;
  url: string;
}

export interface MediaItem {
  id: number;
  title?: string;
  name?: string;
  original_title?: string;
  original_name?: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  profile_path?: string | null;
  release_date?: string;
  first_air_date?: string;
  vote_average: number;
  vote_count: number;
  popularity: number;
  genre_ids?: number[];
  original_language?: string;
  media_type?: MultiMediaType;
  known_for_department?: string;
  known_for?: MediaItem[];
}

export interface PaginatedResponse<T> {
  page: number;
  results: T[];
  total_pages: number;
  total_results: number;
}

export interface TmdbSeasonSummary {
  id: number;
  air_date: string | null;
  episode_count: number;
  name: string;
  overview: string;
  poster_path: string | null;
  season_number: number;
  vote_average: number;
}

export interface TmdbEpisode {
  id: number;
  name: string;
  overview: string;
  episode_number: number;
  season_number: number;
  air_date: string | null;
  runtime: number | null;
  still_path: string | null;
  vote_average: number;
  vote_count: number;
}

export interface TmdbSeasonDetails extends TmdbSeasonSummary {
  episodes: TmdbEpisode[];
}

export interface MovieDetail extends MediaItem {
  tagline: string | null;
  runtime: number | null;
  status: string;
  budget: number;
  revenue: number;
  imdb_id: string | null;
  homepage: string | null;
  production_countries?: Array<{ iso_3166_1: string; name: string }>;
  genres: TmdbGenre[];
  production_companies: TmdbProductionCompany[];
  spoken_languages?: Array<{ english_name: string; iso_639_1: string; name: string }>;
  belongs_to_collection?: {
    id: number;
    name: string;
    poster_path: string | null;
    backdrop_path: string | null;
  } | null;
  credits?: {
    cast: TmdbCastMember[];
    crew: TmdbCrewMember[];
  };
  videos?: {
    results: TmdbVideo[];
  };
  similar?: PaginatedResponse<MediaItem>;
  recommendations?: PaginatedResponse<MediaItem>;
  reviews?: PaginatedResponse<TmdbReview>;
  'watch/providers'?: TmdbWatchProvidersResponse;
  images?: {
    backdrops: Array<{ file_path: string; width: number; height: number }>;
    posters: Array<{ file_path: string; width: number; height: number }>;
  };
}

export interface TvDetail extends MediaItem {
  tagline: string | null;
  episode_run_time: number[];
  status: string;
  type: string;
  homepage: string | null;
  in_production: boolean;
  number_of_seasons: number;
  number_of_episodes: number;
  last_air_date: string | null;
  genres: TmdbGenre[];
  networks?: Array<{ id: number; name: string; logo_path: string | null; origin_country: string }>;
  production_companies: TmdbProductionCompany[];
  seasons: TmdbSeasonSummary[];
  created_by?: Array<{ id: number; name: string; profile_path: string | null }>;
  credits?: {
    cast: TmdbCastMember[];
    crew: TmdbCrewMember[];
  };
  videos?: {
    results: TmdbVideo[];
  };
  similar?: PaginatedResponse<MediaItem>;
  recommendations?: PaginatedResponse<MediaItem>;
  reviews?: PaginatedResponse<TmdbReview>;
  'watch/providers'?: TmdbWatchProvidersResponse;
  images?: {
    backdrops: Array<{ file_path: string; width: number; height: number }>;
    posters: Array<{ file_path: string; width: number; height: number }>;
  };
}

export interface PersonCredit extends MediaItem {
  character?: string;
  job?: string;
  department?: string;
  credit_id: string;
  media_type: MediaType;
}

export interface PersonDetail {
  id: number;
  name: string;
  biography: string;
  birthday: string | null;
  deathday: string | null;
  place_of_birth: string | null;
  profile_path: string | null;
  known_for_department: string;
  also_known_as: string[];
  popularity: number;
  imdb_id: string | null;
  homepage: string | null;
  combined_credits?: {
    cast: PersonCredit[];
    crew: PersonCredit[];
  };
  external_ids?: {
    imdb_id: string | null;
    instagram_id: string | null;
    twitter_id: string | null;
  };
}

export interface HeroSpotlightItem {
  id: number;
  mediaType: MediaType;
  title: string;
  overview: string;
  backdropPath: string | null;
  posterPath: string | null;
  releaseYear: string;
  rating: number;
  genres: string[];
  trailerKey: string | null;
}

export interface DiscoverParams {
  type?: MediaType;
  genres?: number[];
  year?: number;
  decade?: number;
  minRating?: number;
  language?: string;
  sortBy?: string;
  watchProvider?: number;
  watchRegion?: string;
  page?: number;
}
