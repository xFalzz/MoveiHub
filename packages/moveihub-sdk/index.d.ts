export interface MoveiHubClientOptions {
  baseUrl?: string;
  region?: string;
  locale?: "en" | "id";
  timeoutMs?: number;
  maxRetries?: number;
  fetchImpl?: typeof fetch;
  headers?: Record<string, string>;
}

export interface CompareParams {
  leftId: number;
  leftType?: "movie" | "tv";
  rightId: number;
  rightType?: "movie" | "tv";
  region?: string;
}

export interface SignBunnyPathParams {
  cdnHost: string;
  pathPrefix: string;
  signingSecret: string;
  manifestFile?: string;
  ttlSeconds?: number;
  nowUnix?: number;
}

export interface SignedBunnyStream {
  token: string;
  expires: number;
  normalizedPrefix: string;
  signedManifestUrl: string;
}

export interface TasteDnaCandidate {
  slug: string;
  title: string;
  year?: number;
  strand?: string;
  rating?: number;
  moodTags?: string[];
  hasNativeStream?: boolean;
}

export interface TasteDnaProfile {
  moods?: string[];
  strands?: string[];
  watchedSlugs?: string[];
  preferModern?: boolean;
  limit?: number;
}

export interface ScoredTasteDnaCandidate extends TasteDnaCandidate {
  score: number;
  breakdown: {
    moodScore: number;
    strandScore: number;
    eraScore: number;
    qualityScore: number;
  };
}

export class MoveiHubError extends Error {
  status: number;
  code: string;
  details: unknown;
  constructor(message: string, meta?: { status?: number; code?: string; details?: unknown });
}

export class MoveiHubClient {
  baseUrl: string;
  region: string;
  locale: "en" | "id";
  timeoutMs: number;
  maxRetries: number;
  constructor(options?: MoveiHubClientOptions);
  request<T = unknown>(
    endpoint: string,
    config?: {
      method?: string;
      query?: Record<string, string | number | undefined>;
      body?: unknown;
      headers?: Record<string, string>;
    }
  ): Promise<T>;
  searchCatalog<T = unknown>(query: string, opts?: { page?: number; locale?: "en" | "id" }): Promise<T>;
  authorizeStream<T = unknown>(slug: string, opts?: { region?: string }): Promise<T>;
  compareTitles<T = unknown>(params: CompareParams): Promise<T>;
  getSeasonEpisodes<T = unknown>(tvId: number, seasonNumber: number): Promise<T>;
  getConciergeStatus<T = unknown>(): Promise<T>;
  submitCreatorFilm<T = unknown>(submission: Record<string, unknown>): Promise<T>;
}

export function normalizeStreamPrefix(rawPrefix: string): string;
export function signBunnyStreamPath(params: SignBunnyPathParams): SignedBunnyStream;
export function computeMoodSimilarity(leftTags?: string[], rightTags?: string[]): number;
export function formatRuntime(minutes: number): string;
export function scoreTasteDna(
  catalog: TasteDnaCandidate[],
  profile?: TasteDnaProfile
): ScoredTasteDnaCandidate[];
