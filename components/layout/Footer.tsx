'use client';

import Link from 'next/link';
import { usePreferences } from '@/components/providers/PreferencesProvider';

export function Footer() {
  const { dict } = usePreferences();
  const currentYear = new Date().getFullYear();

  return (
    <footer className="mt-24 border-t border-white/[0.08] bg-[#0B0B0F] pb-20 sm:pb-24">
      <div className="mx-auto max-w-[1440px] px-4 pt-16 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12">
          {/* Editorial Brand Manifesto */}
          <div className="md:col-span-5">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#E5A93C] text-[#09090B]">
                <span className="font-serif text-xl font-bold leading-none">M</span>
              </span>
              <span className="text-xl font-bold tracking-tight text-[#F5F2EB]">
                Movei<span className="font-serif italic font-normal text-[#E5A93C]">Hub</span>
              </span>
            </Link>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-[#A6A29A]">
              {dict.footer.tagline}
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              <Link
                href="/ai"
                className="inline-flex items-center rounded-lg bg-[#E5A93C] px-4 py-2 text-xs font-semibold text-[#09090B] transition-colors hover:bg-[#F2BE5C]"
              >
                Launch MoveiBot AI
              </Link>
              <Link
                href="/pro"
                className="inline-flex items-center rounded-lg border border-white/15 px-4 py-2 text-xs font-medium text-[#F5F2EB] transition-colors hover:border-[#E5A93C]/50 hover:text-[#E5A93C]"
              >
                Explore MoveiHub Pro
              </Link>
            </div>
          </div>

          {/* Navigation Columns */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
            <div>
              <h3 className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#E5A93C]">
                {dict.footer.explore}
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#A6A29A]">
                <li>
                  <Link href="/movies/trending" className="transition-colors hover:text-[#F5F2EB]">
                    Trending Movies
                  </Link>
                </li>
                <li>
                  <Link href="/tv-shows/popular" className="transition-colors hover:text-[#F5F2EB]">
                    Popular TV Series
                  </Link>
                </li>
                <li>
                  <Link href="/discover" className="transition-colors hover:text-[#F5F2EB]">
                    Multi-Filter Discover
                  </Link>
                </li>
                <li>
                  <Link href="/collections" className="transition-colors hover:text-[#F5F2EB]">
                    Curated Collections
                  </Link>
                </li>
                <li>
                  <Link href="/watch" className="transition-colors hover:text-[#F5F2EB]">
                    Legal Watch Hub
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#E5A93C]">
                {dict.footer.platform}
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#A6A29A]">
                <li>
                  <Link href="/ai" className="transition-colors hover:text-[#F5F2EB]">
                    MoveiBot Gemini Studio
                  </Link>
                </li>
                <li>
                  <Link href="/watchlist" className="transition-colors hover:text-[#F5F2EB]">
                    Personal Watchlist
                  </Link>
                </li>
                <li>
                  <Link href="/pro" className="transition-colors hover:text-[#F5F2EB]">
                    MoveiHub Pro
                  </Link>
                </li>
                <li>
                  <Link href="/developers" className="transition-colors hover:text-[#F5F2EB]">
                    Developers &amp; API
                  </Link>
                </li>
                <li>
                  <Link href="/about" className="transition-colors hover:text-[#F5F2EB]">
                    About MoveiHub
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#E5A93C]">
                {dict.footer.legal}
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#A6A29A]">
                <li>
                  <Link href="/legal/privacy" className="transition-colors hover:text-[#F5F2EB]">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link href="/legal/terms" className="transition-colors hover:text-[#F5F2EB]">
                    Terms of Service
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-white/[0.08] pt-8 text-xs text-[#726F69] sm:flex-row sm:items-center sm:justify-between">
          <p className="tabular-nums">&copy; {currentYear} MoveiHub. Crafted for global cinema.</p>
          <p className="max-w-xl sm:text-right">{dict.footer.attribution}</p>
        </div>
      </div>
    </footer>
  );
}
