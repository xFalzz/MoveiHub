import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeftRight, Compass, Globe, ShieldCheck } from 'lucide-react';
import { ConciergeMark } from '@/components/brand/MoveiHubLogo';

export const metadata: Metadata = {
  title: 'About MoveiHub',
  description:
    'Learn about MoveiHub: our mission to build a global cinema intelligence, comparison, and legal streaming discovery platform.',
  alternates: { canonical: '/about' },
};

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#070709] pt-28 pb-16">
      <div className="mx-auto max-w-5xl space-y-14 px-4 sm:px-6 lg:px-10">
        <header className="space-y-4 border-b border-white/[0.08] pb-10">
          <h1 className="text-balance text-4xl font-extrabold tracking-tight text-[#F5F2EB] sm:text-6xl">
            Built for people who treat{' '}
            <span className="font-serif italic font-normal text-[#E5A93C]">cinema</span>{' '}
            with care.
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-[#A6A29A] sm:text-lg">
            MoveiHub is an independent cinema intelligence platform uniting structured film and series dossiers, head-to-head comparison tools, region-aware legal streaming availability, and editorial curation into one focused interface.
          </p>
        </header>

        <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-2xl bg-[#101015] p-6 hairline">
            <Compass className="h-5 w-5 text-[#E5A93C]" aria-hidden="true" />
            <h2 className="mt-4 text-lg font-bold text-[#F5F2EB]">Precision Discovery</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#A6A29A]">
              Combine genres, release eras, audience scores, original languages, and regional streaming platforms without fighting cluttered layouts or repetitive feeds.
            </p>
          </div>

          <div className="rounded-2xl bg-[#101015] p-6 hairline">
            <ArrowLeftRight className="h-5 w-5 text-[#E5A93C]" aria-hidden="true" />
            <h2 className="mt-4 text-lg font-bold text-[#F5F2EB]">Decision Intelligence</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#A6A29A]">
              Compare any two titles side-by-side in our Compare Studio, track your viewing profile with Taste DNA, and decide faster on movie night.
            </p>
          </div>

          <div className="rounded-2xl bg-[#101015] p-6 hairline">
            <ShieldCheck className="h-5 w-5 text-[#E5A93C]" aria-hidden="true" />
            <h2 className="mt-4 text-lg font-bold text-[#F5F2EB]">Licensed Viewing First</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#A6A29A]">
              We screen official studio trailers in-app and surface verified licensed OTT availability across Indonesia, the United States, Europe, Japan, and South Korea.
            </p>
          </div>

          <div className="rounded-2xl bg-[#101015] p-6 hairline">
            <div className="flex items-center gap-2 text-[#E5A93C]">
              <ConciergeMark className="h-5 w-5" />
              <Globe className="h-4 w-4 opacity-70" aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-lg font-bold text-[#F5F2EB]">MoveiBot Concierge</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#A6A29A]">
              Our dedicated cinema advisor verifies titles live against the global catalog, respects spoiler boundaries, and supports both English and Bahasa Indonesia.
            </p>
          </div>
        </section>

        <section className="rounded-2xl bg-[#101015] p-8 hairline">
          <h2 className="text-xl font-bold text-[#F5F2EB]">Data Attribution &amp; Editorial Independence</h2>
          <p className="mt-3 text-sm leading-relaxed text-[#A6A29A]">
            MoveiHub surfaces film, series, and artist metadata through TMDB, alongside regional streaming availability powered by JustWatch. MoveiHub is independently operated and is not endorsed or certified by TMDB.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/discover"
              className="inline-flex min-h-11 items-center rounded-md bg-[#E5A93C] px-5 text-xs font-bold text-[#09090B]"
            >
              Open Discover Studio
            </Link>
            <Link
              href="/compare"
              className="inline-flex min-h-11 items-center rounded-md border border-white/15 px-5 text-xs font-semibold text-[#F5F2EB]"
            >
              Try Compare Studio
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
