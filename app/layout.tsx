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
import { Footer } from '@/components/layout/Footer';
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
  themeColor: '#070709',
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'MoveiHub — Global Cinema Intelligence, Legal Watch Hub & Gemini AI',
    template: '%s | MoveiHub',
  },
  description:
    'Discover acclaimed films and TV series, watch official trailers, check legal regional streaming availability, and curate with MoveiBot Gemini AI.',
  keywords: [
    'MoveiHub',
    'movies',
    'TV series',
    'cinema discovery',
    'where to watch',
    'official trailers',
    'Gemini AI movie recommendations',
  ],
  openGraph: {
    title: 'MoveiHub — Global Cinema Intelligence & Legal Watch Hub',
    description:
      'Editorial film discovery, official trailers, region-aware legal streaming guide, and Gemini AI concierge.',
    type: 'website',
    siteName: 'MoveiHub',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'MoveiHub — Global Cinema Intelligence & Legal Watch Hub',
    description:
      'Discover films & TV series, watch trailers, find legal streaming platforms, and curate with MoveiBot AI.',
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { locale, region } = await getRequestPreferences();

  return (
    <html
      lang={locale}
      className={`${plusJakarta.variable} ${instrumentSerif.variable} ${jetbrainsMono.variable} dark`}
    >
      <body className="min-h-screen bg-[#070709] text-[#F5F2EB] antialiased selection:bg-[#E5A93C] selection:text-[#09090B]">
        <PreferencesProvider initialLocale={locale} initialRegion={region}>
          <WatchlistProvider>
            <TrailerProvider>
              <MoveiBotProvider>
                <Navbar />
                <main id="main-content" className="min-h-screen">
                  {children}
                </main>
                <Footer />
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
