'use client';

import Link from 'next/link';
import { usePreferences } from '@/components/providers/PreferencesProvider';
import { MoveiHubWordmark } from '@/components/brand/MoveiHubLogo';

export function Footer() {
  const { dict } = usePreferences();
  const currentYear = new Date().getFullYear();

  return (
    <footer className="mt-24 border-t border-white/[0.08] bg-[#0B0B0F] pb-20 sm:pb-24">
      <div className="mx-auto max-w-[1440px] px-4 pt-16 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12">
          {/* Editorial Brand Summary */}
          <div className="md:col-span-5">
            <Link href="/" className="group inline-block" aria-label="MoveiHub Home">
              <MoveiHubWordmark />
            </Link>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-[#A6A29A]">
              {dict.footer.tagline}
            </p>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <Link
                href="/compare"
                className="inline-flex min-h-11 items-center rounded-md bg-[#E5A93C] px-4 text-xs font-bold text-[#09090B] transition-colors hover:bg-[#F2BE5C]"
              >
                Compare Titles
              </Link>
              <Link
                href="/ai"
                className="inline-flex min-h-11 items-center rounded-md border border-white/15 px-4 text-xs font-semibold text-[#F5F2EB] transition-colors hover:border-[#E5A93C]/50 hover:text-[#E5A93C]"
              >
                Open MoveiBot
              </Link>
            </div>
          </div>

          {/* Navigation Columns */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
            <div>
              <h3 className="text-xs font-semibold text-[#E5A93C]">{dict.footer.explore}</h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#A6A29A]">
                <li>
                  <Link href="/movies/trending" className="transition-colors hover:text-[#F5F2EB]">
                    Trending Movies
                  </Link>
                </li>
                <li>
                  <Link href="/tv-shows/popular" className="transition-colors hover:text-[#F5F2EB]">
                    Popular Series
                  </Link>
                </li>
                <li>
                  <Link href="/discover" className="transition-colors hover:text-[#F5F2EB]">
                    Discover Studio
                  </Link>
                </li>
                <li>
                  <Link href="/compare" className="transition-colors hover:text-[#F5F2EB]">
                    Compare Studio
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
              <h3 className="text-xs font-semibold text-[#E5A93C]">{dict.footer.platform}</h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#A6A29A]">
                <li>
                  <Link href="/ai" className="transition-colors hover:text-[#F5F2EB]">
                    MoveiBot Concierge
                  </Link>
                </li>
                <li>
                  <Link href="/watchlist" className="transition-colors hover:text-[#F5F2EB]">
                    Vault &amp; Taste DNA
                  </Link>
                </li>
                <li>
                  <Link href="/pro" className="transition-colors hover:text-[#F5F2EB]">
                    MoveiHub Pro
                  </Link>
                </li>
                <li>
                  <Link href="/developers" className="transition-colors hover:text-[#F5F2EB]">
                    Partners &amp; API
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
              <h3 className="text-xs font-semibold text-[#E5A93C]">{dict.footer.legal}</h3>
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

        <div className="mt-14 flex flex-col gap-3 border-t border-white/[0.08] pt-8 text-xs text-[#9A968E] sm:flex-row sm:items-center sm:justify-between">
          <p className="tabular-nums">&copy; {currentYear} MoveiHub. Crafted for global cinema.</p>
          <p className="max-w-xl sm:text-right">{dict.footer.attribution}</p>
        </div>
      </div>
    </footer>
  );
}
