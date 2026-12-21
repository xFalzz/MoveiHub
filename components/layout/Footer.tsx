'use client';

import Link from 'next/link';
import { usePreferences } from '@/components/providers/PreferencesProvider';
import { MoveiHubWordmark } from '@/components/brand/MoveiHubLogo';

export function Footer() {
  const { dict } = usePreferences();
  const currentYear = new Date().getFullYear();

  return (
    <footer className="mt-20 border-t border-white/[0.08] bg-[#0B0B0F] pb-28 md:mt-24 md:pb-24">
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
                {dict.footer.compareCta}
              </Link>
              <Link
                href="/ai"
                className="inline-flex min-h-11 items-center rounded-md border border-white/15 px-4 text-xs font-semibold text-[#F5F2EB] transition-colors hover:border-[#E5A93C]/50 hover:text-[#E5A93C]"
              >
                {dict.footer.aiCta}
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
                    {dict.footer.links.trendingMovies}
                  </Link>
                </li>
                <li>
                  <Link href="/tv-shows/popular" className="transition-colors hover:text-[#F5F2EB]">
                    {dict.footer.links.popularSeries}
                  </Link>
                </li>
                <li>
                  <Link href="/discover" className="transition-colors hover:text-[#F5F2EB]">
                    {dict.footer.links.discoverStudio}
                  </Link>
                </li>
                <li>
                  <Link href="/compare" className="transition-colors hover:text-[#F5F2EB]">
                    {dict.footer.links.compareStudio}
                  </Link>
                </li>
                <li>
                  <Link href="/collections" className="transition-colors hover:text-[#F5F2EB]">
                    {dict.footer.links.curatedCollections}
                  </Link>
                </li>
                <li>
                  <Link href="/watch" className="transition-colors hover:text-[#F5F2EB]">
                    {dict.footer.links.legalWatchHub}
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-[#E5A93C]">{dict.footer.platform}</h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#A6A29A]">
                <li>
                  <Link href="/ai" className="transition-colors hover:text-[#F5F2EB]">
                    {dict.footer.links.moveibotConcierge}
                  </Link>
                </li>
                <li>
                  <Link href="/watchlist" className="transition-colors hover:text-[#F5F2EB]">
                    {dict.footer.links.vaultTasteDna}
                  </Link>
                </li>
                <li>
                  <Link href="/pro" className="transition-colors hover:text-[#F5F2EB]">
                    {dict.footer.links.moveihubPro}
                  </Link>
                </li>
                <li>
                  <Link href="/developers" className="transition-colors hover:text-[#F5F2EB]">
                    {dict.footer.links.partnersApi}
                  </Link>
                </li>
                <li>
                  <Link href="/creators" className="transition-colors hover:text-[#F5F2EB]">
                    {dict.footer.links.creatorPortal}
                  </Link>
                </li>
                <li>
                  <Link href="/about" className="transition-colors hover:text-[#F5F2EB]">
                    {dict.footer.links.aboutMoveihub}
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-[#E5A93C]">{dict.footer.legal}</h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#A6A29A]">
                <li>
                  <Link href="/legal/privacy" className="transition-colors hover:text-[#F5F2EB]">
                    {dict.footer.links.privacy}
                  </Link>
                </li>
                <li>
                  <Link href="/legal/terms" className="transition-colors hover:text-[#F5F2EB]">
                    {dict.footer.links.terms}
                  </Link>
                </li>
                <li>
                  <Link href="/legal/copyright" className="transition-colors hover:text-[#F5F2EB]">
                    {dict.footer.links.copyrightPolicy}
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-white/[0.08] pt-8 text-xs text-[#9A968E] sm:flex-row sm:items-center sm:justify-between">
          <p className="tabular-nums">&copy; {currentYear} {dict.footer.copyright}</p>
          <p className="max-w-xl sm:text-right">{dict.footer.attribution}</p>
        </div>
      </div>
    </footer>
  );
}
