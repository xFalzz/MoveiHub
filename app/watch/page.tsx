import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight, Film, Tv } from 'lucide-react';
import { getNewTrailersShowcase } from '@/lib/tmdb/client';
import { STREAMING_PROVIDERS } from '@/lib/tmdb/constants';
import { getRequestPreferences } from '@/lib/i18n/server';
import { getDictionary } from '@/lib/i18n/dictionaries';
import { getAllPublishedScreeningFilms } from '@/lib/watch/catalog-db';
import { FreeScreeningCatalog } from '@/features/watch/FreeScreeningCatalog';
import { WatchTrailersGrid } from '@/features/watch/WatchTrailersGrid';

export const metadata: Metadata = {
  title: 'Screening Room & Legal Watch Hub | Watch Free Legal Full Films',
  description:
    'Watch verified full-length Public Domain classics, official studio sci-fi films, Indonesian cinema shorts, and open animation legally for free inside MoveiHub, plus browse regional OTT catalogs.',
  alternates: { canonical: '/watch' },
};

export default async function WatchHubPage() {
  const [trailers, { locale, region }, screeningFilms] = await Promise.all([
    getNewTrailersShowcase(),
    getRequestPreferences(),
    getAllPublishedScreeningFilms(),
  ]);
  const dict = getDictionary(locale);

  return (
    <div className="min-h-screen bg-[#070709] pt-28 pb-16">
      <div className="mx-auto max-w-[1440px] space-y-16 px-4 sm:px-6 lg:px-10">
        {/* Header */}
        <header className="max-w-3xl border-b border-white/[0.08] pb-8">
          <p className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.22em] text-[#E5A93C]">
            <Film className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {dict.watch.badge} · {dict.nav.regionLabel} {region}
            </span>
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#F5F2EB] sm:text-5xl">
            {dict.watch.title}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#A6A29A] sm:text-base">
            {dict.watch.subtitle}
          </p>
        </header>

        {/* 1. Curated Legal Screening Room (Static + Neon DB Published Films) */}
        <FreeScreeningCatalog films={screeningFilms} />

        {/* 2. Regional Licensed OTT Quick-Launch */}
        <section aria-label={dict.watch.browseStreaming}>
          <div className="mb-5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Tv className="h-4 w-4 text-[#E5A93C]" aria-hidden="true" />
              <h2 className="text-xl font-bold text-[#F5F2EB]">
                {dict.watch.browseStreaming} {region}
              </h2>
            </div>
            <Link
              href="/discover"
              className="text-xs font-semibold text-[#E5A93C] hover:underline"
            >
              {dict.watch.allFilters}
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {STREAMING_PROVIDERS.map((provider) => (
              <Link
                key={provider.id}
                href={`/discover?type=movie&provider=${provider.id}&region=${region}`}
                className="group flex min-h-20 flex-col justify-between rounded-xl bg-[#101015] p-4 hairline transition-all hover:-translate-y-0.5 hover:border-[#E5A93C]/50"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#A6A29A]">
                    OTT
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-[#9A968E] transition-colors group-hover:text-[#E5A93C]" aria-hidden="true" />
                </div>
                <p className="text-base font-bold text-[#F5F2EB] group-hover:text-[#E5A93C]">
                  {provider.name}
                </p>
              </Link>
            ))}
          </div>
        </section>

        {/* 3. Official Theater Trailers Grid */}
        <section aria-label={dict.watch.latestTrailers}>
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-[#F5F2EB] sm:text-3xl">
              {dict.watch.latestTrailers}
            </h2>
          </div>
          <WatchTrailersGrid items={trailers} />
        </section>
      </div>
    </div>
  );
}
