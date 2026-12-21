import type { MetadataRoute } from 'next';
import { getServerEnv } from '@/lib/env';
import { CURATED_COLLECTIONS } from '@/lib/tmdb/constants';

export default function sitemap(): MetadataRoute.Sitemap {
  const { siteUrl } = getServerEnv();
  const now = new Date();

  const staticRoutes = [
    '',
    '/discover',
    '/movies/trending',
    '/movies/popular',
    '/movies/top-rated',
    '/movies/now-playing',
    '/movies/upcoming',
    '/tv-shows/trending',
    '/tv-shows/popular',
    '/tv-shows/top-rated',
    '/tv-shows/airing-today',
    '/collections',
    '/watch',
    '/watchlist',
    '/ai',
    '/about',
    '/pro',
    '/developers',
    '/legal/privacy',
    '/legal/terms',
  ];

  const collectionRoutes = CURATED_COLLECTIONS.map((c) => `/collections/${c.slug}`);

  return [...staticRoutes, ...collectionRoutes].map((route) => ({
    url: `${siteUrl}${route}`,
    lastModified: now,
    changeFrequency: route === '' ? 'daily' : 'weekly',
    priority: route === '' ? 1 : 0.8,
  }));
}
