import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Compass, Globe, ShieldCheck, Sparkles } from 'lucide-react';

export const metadata: Metadata = {
  title: 'About MoveiHub',
  description:
    'Learn about MoveiHub: our mission to build a global cinema intelligence, legal streaming discovery, and Gemini AI concierge platform.',
};

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#070709] pt-28 pb-16">
      <div className="mx-auto max-w-5xl space-y-16 px-4 sm:px-6 lg:px-10">
        <header className="space-y-4 border-b border-white/[0.08] pb-10">
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#E5A93C]">
            Platform Manifesto
          </p>
          <h1 className="text-balance text-4xl font-extrabold tracking-tight text-[#F5F2EB] sm:text-6xl">
            Built for people who treat{' '}
            <span className="font-serif italic font-normal text-[#E5A93C]">cinema</span>{' '}
            as culture.
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-[#A6A29A] sm:text-lg">
            MoveiHub is an independent media-tech platform uniting comprehensive film and television metadata, region-aware legal streaming availability, and real-time Gemini AI curation into one fast, editorial interface.
          </p>
        </header>

        <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-2xl bg-[#101015] p-6 hairline">
            <Compass className="h-5 w-5 text-[#E5A93C]" aria-hidden="true" />
            <h2 className="mt-4 text-lg font-bold text-[#F5F2EB]">Zero-Friction Discovery</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#A6A29A]">
              Combine genres, release eras, audience scores, original languages, and regional streaming platforms without fighting cluttered interfaces or algorithmic noise.
            </p>
          </div>

          <div className="rounded-2xl bg-[#101015] p-6 hairline">
            <ShieldCheck className="h-5 w-5 text-[#E5A93C]" aria-hidden="true" />
            <h2 className="mt-4 text-lg font-bold text-[#F5F2EB]">100% Legal Streaming Ecosystem</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#A6A29A]">
              We embed official trailers directly in-app and guide audiences to verified OTT platforms via TMDB and JustWatch availability data across Indonesia, the US, Europe, Japan, and South Korea.
            </p>
          </div>

          <div className="rounded-2xl bg-[#101015] p-6 hairline">
            <Sparkles className="h-5 w-5 text-[#E5A93C]" aria-hidden="true" />
            <h2 className="mt-4 text-lg font-bold text-[#F5F2EB]">Gemini Tool-Calling Intelligence</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#A6A29A]">
              MoveiBot does not hallucinate static lists. It queries live TMDB catalog tools on the server and returns clickable, verified cinema cards tailored to your mood and streaming region.
            </p>
          </div>

          <div className="rounded-2xl bg-[#101015] p-6 hairline">
            <Globe className="h-5 w-5 text-[#E5A93C]" aria-hidden="true" />
            <h2 className="mt-4 text-lg font-bold text-[#F5F2EB]">Global-Ready Architecture</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#A6A29A]">
              Engineered on Next.js App Router Server Components, Prisma ORM PostgreSQL readiness, bilingual English/Indonesian support, and WCAG 2.1 AA accessibility foundations.
            </p>
          </div>
        </section>

        <section className="rounded-2xl bg-[#101015] p-8 hairline">
          <h2 className="text-xl font-bold text-[#F5F2EB]">Data Attribution &amp; Transparency</h2>
          <p className="mt-3 text-sm leading-relaxed text-[#A6A29A]">
            MoveiHub uses the TMDB API for movie, television, and artist metadata, along with JustWatch data surfaced through TMDB for regional streaming availability. MoveiHub is not endorsed or certified by TMDB.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/discover"
              className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#E5A93C] px-5 text-xs font-bold text-[#09090B]"
            >
              <span>Explore the Catalog</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <Link
              href="/developers"
              className="inline-flex min-h-11 items-center rounded-lg border border-white/15 px-5 text-xs font-semibold text-[#F5F2EB]"
            >
              View Developer Architecture
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
