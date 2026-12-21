import type { MetadataRoute } from 'next';
import { getServerEnv } from '@/lib/env';
import { CURATED_COLLECTIONS } from '@/lib/tmdb/constants';
import { getPopularMovies, getTrendingMovies, getTrendingTv } from '@/lib/tmdb/client';
import { SCREENING_CATALOG } from '@/lib/watch/catalog';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { siteUrl } = getServerEnv();
  const now = new Date();

  const staticRoutes = [
    { path: '', priority: 1.0, freq: 'daily' as const },
    { path: '/discover', priority: 0.9, freq: 'daily' as const },
    { path: '/compare', priority: 0.85, freq: 'weekly' as const },
    { path: '/movies/trending', priority: 0.9, freq: 'daily' as const },
    { path: '/movies/popular', priority: 0.85, freq: 'daily' as const },
    { path: '/movies/top-rated', priority: 0.85, freq: 'weekly' as const },
    { path: '/movies/now-playing', priority: 0.85, freq: 'daily' as const },
    { path: '/movies/upcoming', priority: 0.85, freq: 'daily' as const },
    { path: '/tv-shows/trending', priority: 0.9, freq: 'daily' as const },
    { path: '/tv-shows/popular', priority: 0.85, freq: 'daily' as const },
    { path: '/tv-shows/top-rated', priority: 0.85, freq: 'weekly' as const },
    { path: '/tv-shows/airing-today', priority: 0.85, freq: 'daily' as const },
    { path: '/collections', priority: 0.85, freq: 'weekly' as const },
    { path: '/watch', priority: 0.85, freq: 'daily' as const },
    { path: '/watchlist', priority: 0.7, freq: 'weekly' as const },
    { path: '/ai', priority: 0.8, freq: 'weekly' as const },
    { path: '/about', priority: 0.6, freq: 'monthly' as const },
    { path: '/pro', priority: 0.6, freq: 'monthly' as const },
    { path: '/creators', priority: 0.75, freq: 'monthly' as const },
    { path: '/developers', priority: 0.6, freq: 'monthly' as const },
    { path: '/legal/privacy', priority: 0.4, freq: 'yearly' as const },
    { path: '/legal/terms', priority: 0.4, freq: 'yearly' as const },
    { path: '/legal/copyright', priority: 0.5, freq: 'yearly' as const },
  ];

  const entries: MetadataRoute.Sitemap = [
    ...staticRoutes.map((r) => ({
      url: `${siteUrl}${r.path}`,
      lastModified: now,
      changeFrequency: r.freq,
      priority: r.priority,
    })),
    ...CURATED_COLLECTIONS.map((c) => ({
      url: `${siteUrl}/collections/${c.slug}`,
      lastModified: now,
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    })),
    ...SCREENING_CATALOG.map((film) => ({
      url: `${siteUrl}/watch/${film.slug}`,
      lastModified: now,
      changeFrequency: 'monthly' as const,
      priority: 0.85,
    })),
  ];

  // Dynamically index live top cinema & TV entities for SEO + GEO entity freshness
  try {
    const [trendingMovies, popularMovies, trendingTv] = await Promise.all([
      getTrendingMovies(1, 'week'),
      getPopularMovies(1),
      getTrendingTv(1, 'week'),
    ]);

    const movieIds = new Set<number>();
    for (const m of [...trendingMovies.results, ...popularMovies.results]) {
      movieIds.add(m.id);
    }
    for (const id of movieIds) {
      entries.push({
        url: `${siteUrl}/movie/${id}`,
        lastModified: now,
        changeFrequency: 'weekly',
        priority: 0.75,
      });
    }
    for (const show of trendingTv.results) {
      entries.push({
        url: `${siteUrl}/tv/${show.id}`,
        lastModified: now,
        changeFrequency: 'weekly',
        priority: 0.75,
      });
    }
  } catch {
    // Fallback cleanly to static + collection sitemap entries
  }

  return entries;
}
