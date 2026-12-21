import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'MoveiHub: Global Cinema Intelligence',
    short_name: 'MoveiHub',
    description:
      'Discover films and series, compare titles side-by-side, watch official trailers, locate legal regional streams, and curate with MoveiBot Concierge.',
    start_url: '/',
    display: 'standalone',
    background_color: '#070709',
    theme_color: '#070709',
    categories: ['entertainment', 'movies', 'television'],
    icons: [
      {
        src: '/icon',
        sizes: '32x32',
        type: 'image/png',
      },
      {
        src: '/apple-icon',
        sizes: '180x180',
        type: 'image/png',
      },
    ],
  };
}
