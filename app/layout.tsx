import type { Metadata, Viewport } from 'next';
import { Instrument_Serif, JetBrains_Mono, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { getRequestPreferences } from '@/lib/i18n/server';
import { getServerEnv } from '@/lib/env';
import { PreferencesProvider } from '@/components/providers/PreferencesProvider';
import { WatchlistProvider } from '@/features/watchlist/WatchlistContext';
import { TrailerProvider } from '@/features/catalog/TrailerContext';
import { MoveiBotProvider } from '@/features/ai-agents/MoveiBotContext';
import { Navbar } from '@/components/layout/Navbar';
import { MobileBottomNav } from '@/components/layout/MobileBottomNav';
import { Footer } from '@/components/layout/Footer';
import { PwaInstallPrompt } from '@/components/pwa/PwaInstallPrompt';
import { MoveiBotLauncher } from '@/features/ai-agents/MoveiBotLauncher';
import { ToastViewport } from '@/components/ui/ToastViewport';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
  display: 'swap',
});

const instrumentSerif = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  style: ['normal', 'italic'],
  variable: '--font-instrument',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains',
  display: 'swap',
});

const { siteUrl } = getServerEnv();

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#070709',
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'MoveiHub: Global Cinema Intelligence, Compare Studio & Legal Watch Hub',
    template: '%s | MoveiHub',
  },
  description:
    'Discover acclaimed films and series, compare titles head-to-head, watch official trailers, locate licensed regional streaming, and curate with MoveiBot.',
  keywords: [
    'MoveiHub',
    'cinema intelligence',
    'movie comparison',
    'TV series guide',
    'where to watch legally',
    'official trailers',
    'film curation',
  ],
  manifest: '/manifest.webmanifest',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'MoveiHub',
  },
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: 'MoveiHub: Global Cinema Intelligence & Legal Watch Hub',
    description:
      'Editorial cinema discovery, side-by-side title comparison, official trailers, regional legal streaming lookup, and MoveiBot curation.',
    type: 'website',
    url: siteUrl,
    siteName: 'MoveiHub',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'MoveiHub: Global Cinema Intelligence & Legal Watch Hub',
    description:
      'Discover films and series, compare titles side-by-side, watch official trailers, and locate licensed regional streams.',
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { locale, region } = await getRequestPreferences();

  const organizationSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${siteUrl}/#organization`,
        name: 'MoveiHub',
        url: siteUrl,
        logo: `${siteUrl}/apple-icon`,
        description:
          'Global cinema intelligence, title comparison studio, and legal streaming discovery platform.',
      },
      {
        '@type': 'WebSite',
        '@id': `${siteUrl}/#website`,
        url: siteUrl,
        name: 'MoveiHub',
        publisher: { '@id': `${siteUrl}/#organization` },
        inLanguage: ['en', 'id'],
        potentialAction: {
          '@type': 'SearchAction',
          target: {
            '@type': 'EntryPoint',
            urlTemplate: `${siteUrl}/search?q={search_term_string}`,
          },
          'query-input': 'required name=search_term_string',
        },
      },
    ],
  };

  return (
    <html
      lang={locale}
      className={`${plusJakarta.variable} ${instrumentSerif.variable} ${jetbrainsMono.variable} dark`}
    >
      <body className="min-h-screen bg-[#070709] text-[#F5F2EB] antialiased selection:bg-[#E5A93C] selection:text-[#09090B]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
        <PreferencesProvider initialLocale={locale} initialRegion={region}>
          <WatchlistProvider>
            <TrailerProvider>
              <MoveiBotProvider>
                <Navbar />
                <main id="main-content" className="min-h-screen">
                  {children}
                </main>
                <Footer />
                <MobileBottomNav />
                <PwaInstallPrompt />
                <MoveiBotLauncher />
                <ToastViewport />
              </MoveiBotProvider>
            </TrailerProvider>
          </WatchlistProvider>
        </PreferencesProvider>
      </body>
    </html>
  );
}
