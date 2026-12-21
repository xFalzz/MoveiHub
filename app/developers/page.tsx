import type { Metadata } from 'next';
import Link from 'next/link';
import { Globe, Layers, Lock, Tv } from 'lucide-react';
import { ConciergeMark } from '@/components/brand/MoveiHubLogo';

export const metadata: Metadata = {
  title: 'Partners & Platform Solutions | MoveiHub',
  description:
    'Discover MoveiHub partner integrations: embeddable cinema discovery widgets, regional legal streaming lookups, and curated editorial programs.',
  alternates: { canonical: '/developers' },
};

export default function DevelopersPage() {
  return (
    <div className="min-h-screen bg-[#070709] pt-28 pb-16">
      <div className="mx-auto max-w-5xl space-y-12 px-4 sm:px-6 lg:px-10">
        <header className="border-b border-white/[0.08] pb-8">
          <h1 className="text-3xl font-extrabold tracking-tight text-[#F5F2EB] sm:text-5xl">
            MoveiHub for Partners
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#A6A29A] sm:text-base">
            We are building white-label cinema discovery widgets, licensed streaming lookup links, and editorial curation modules for film festivals, independent cinemas, and entertainment portals.
          </p>
        </header>

        <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-2xl bg-[#101015] p-6 hairline">
            <ConciergeMark className="h-5 w-5 text-[#E5A93C]" />
            <h2 className="mt-3 text-lg font-bold text-[#F5F2EB]">Embeddable Cinema Concierge</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#A6A29A]">
              Integrate MoveiBot&apos;s curated recommendation widget into regional entertainment portals with built-in spoiler protection and licensed-only routing.
            </p>
          </div>

          <div className="rounded-2xl bg-[#101015] p-6 hairline">
            <Tv className="h-5 w-5 text-[#E5A93C]" aria-hidden="true" />
            <h2 className="mt-3 text-lg font-bold text-[#F5F2EB]">Regional Watch Routing</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#A6A29A]">
              Connect audiences directly to official subscription, rental, and purchase destinations across Southeast Asia, North America, Europe, and East Asia.
            </p>
          </div>

          <div className="rounded-2xl bg-[#101015] p-6 hairline">
            <Layers className="h-5 w-5 text-[#E5A93C]" aria-hidden="true" />
            <h2 className="mt-3 text-lg font-bold text-[#F5F2EB]">Editorial Program Feeds</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#A6A29A]">
              Curated themed anthologies, premiere calendars, and festival spotlights ready for partner distribution and studio campaigns.
            </p>
          </div>

          <div className="rounded-2xl bg-[#101015] p-6 hairline">
            <div className="flex items-center gap-2 text-[#E5A93C]">
              <Lock className="h-5 w-5" aria-hidden="true" />
              <Globe className="h-4 w-4 opacity-70" aria-hidden="true" />
            </div>
            <h2 className="mt-3 text-lg font-bold text-[#F5F2EB]">Privacy &amp; Compliance First</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#A6A29A]">
              Designed for global deployment with strict data minimization, rate-limited access controls, and zero unauthorized media hosting.
            </p>
          </div>
        </section>

        <section className="rounded-2xl bg-[#101015] p-8 hairline">
          <h2 className="text-xl font-bold text-[#F5F2EB]">Experience the Platform Live</h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#A6A29A]">
            Explore our interactive Compare Studio and MoveiBot Concierge to preview the curation quality available for upcoming partner integrations.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/compare"
              className="inline-flex min-h-11 items-center rounded-md bg-[#E5A93C] px-5 text-xs font-bold text-[#09090B]"
            >
              Open Compare Studio
            </Link>
            <Link
              href="/ai"
              className="inline-flex min-h-11 items-center rounded-md border border-white/15 px-5 text-xs font-semibold text-[#F5F2EB]"
            >
              Launch MoveiBot
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
