import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: 'MoveiHub: Global Cinema Intelligence & Ad-Free Screening Room',
    short_name: 'MoveiHub',
    description:
      'Discover films and series, compare titles side-by-side, stream 65+ legal ad-free full films, and curate with MoveiBot Concierge.',
    start_url: '/?source=pwa',
    scope: '/',
    display: 'standalone',
    display_override: ['window-controls-overlay', 'standalone', 'minimal-ui'],
    orientation: 'portrait-primary',
    background_color: '#070709',
    theme_color: '#070709',
    lang: 'en',
    categories: ['entertainment', 'movies', 'television'],
    icons: [
      {
        src: '/icons/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/icon-maskable-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
      {
        src: '/icons/apple-touch-icon.png',
        sizes: '180x180',
        type: 'image/png',
      },
    ],
    shortcuts: [
      {
        name: 'Screening Room',
        short_name: 'Watch',
        description: 'Stream 65+ verified legal ad-free full films',
        url: '/watch',
        icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }],
      },
      {
        name: 'Discover Studio',
        short_name: 'Discover',
        description: 'Filter global movies & TV by genre, era, and OTT platform',
        url: '/discover',
        icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }],
      },
      {
        name: 'Compare Studio',
        short_name: 'Compare',
        description: 'Compare any two movies or series head-to-head',
        url: '/compare',
        icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }],
      },
      {
        name: 'MoveiBot Concierge',
        short_name: 'MoveiBot',
        description: 'Curate tonight with MoveiBot Cinema Concierge',
        url: '/ai',
        icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }],
      },
    ],
  };
}
