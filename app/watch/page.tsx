import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight, Film, ShieldCheck, Tv } from 'lucide-react';
import { getNewTrailersShowcase } from '@/lib/tmdb/client';
import { STREAMING_PROVIDERS } from '@/lib/tmdb/constants';
import { getRequestPreferences } from '@/lib/i18n/server';
import { WatchTrailersGrid } from '@/features/watch/WatchTrailersGrid';

export const metadata: Metadata = {
  title: 'Watch Hub: Official Trailers & Legal Streaming Guide',
  description:
    'Watch official cinema trailers in-app and discover legal streaming availability across Netflix, Disney+, Prime Video, Vidio, and Apple TV+.',
  alternates: { canonical: '/watch' },
};

export default async function WatchHubPage() {
  const [trailers, { region }] = await Promise.all([
    getNewTrailersShowcase(),
    getRequestPreferences(),
  ]);

  return (
    <div className="min-h-screen bg-[#070709] pt-28 pb-16">
      <div className="mx-auto max-w-[1440px] space-y-16 px-4 sm:px-6 lg:px-10">
        {/* Header */}
        <div className="max-w-3xl">
          <p className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.22em] text-[#E5A93C]">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>100% Legal Global Watch Hub • Region {region}</span>
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#F5F2EB] sm:text-5xl">
            Watch Official Reels &amp; Legal Streams
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#A6A29A] sm:text-base">
            Stream official theatrical trailers directly inside MoveiHub Theater, then jump straight to licensed OTT providers in your country with verified JustWatch availability.
          </p>
        </div>

        {/* Regional Legal Streaming Quick-Launch */}
        <section aria-label="Stream by platform">
          <div className="mb-5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Tv className="h-4 w-4 text-[#E5A93C]" aria-hidden="true" />
              <h2 className="text-xl font-bold text-[#F5F2EB]">
                Browse What&apos;s Streaming in {region}
              </h2>
            </div>
            <Link
              href="/discover"
              className="text-xs font-semibold text-[#E5A93C] hover:underline"
            >
              All Filters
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

        {/* Official Theater Trailers Grid */}
        <section aria-label="New official trailers">
          <div className="mb-6">
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#E5A93C]">
              MoveiHub Screening Room
            </p>
            <h2 className="mt-1 text-2xl font-bold text-[#F5F2EB] sm:text-3xl">
              Latest Theatrical Trailers
            </h2>
          </div>
          <WatchTrailersGrid items={trailers} />
        </section>

        {/* Legal Indie Showcase Coming Soon Banner (Honest Phase 4 Roadmap) */}
        <section className="rounded-2xl bg-[#101015] p-6 hairline-gold sm:p-10">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-2 text-xs font-semibold text-[#E5A93C]">
                <Film className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Upcoming Licensed Screening Room</span>
              </p>
              <h2 className="mt-2 font-serif text-3xl italic text-[#F5F2EB]">
                MoveiHub Indie &amp; Restored Classics
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#A6A29A]">
                We are building a licensed full-length HLS screening room for independent filmmakers, film festival short selections, and restored Public Domain cinema. Are you a filmmaker or distributor?
              </p>
            </div>
            <Link
              href="/about"
              className="inline-flex min-h-12 shrink-0 items-center justify-center rounded-lg border border-[#E5A93C]/50 bg-[#E5A93C]/10 px-6 text-xs font-bold text-[#E5A93C] transition-colors hover:bg-[#E5A93C] hover:text-[#09090B]"
            >
              Partner With MoveiHub
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
