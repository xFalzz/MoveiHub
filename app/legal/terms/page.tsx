import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Terms of Service | MoveiHub',
  description: 'Terms governing use of MoveiHub cinema discovery, Watch Hub, and MoveiBot Concierge.',
  alternates: { canonical: '/legal/terms' },
};

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-[#070709] pt-28 pb-16">
      <article className="mx-auto max-w-3xl space-y-6 px-4 sm:px-6 lg:px-10">
        <header className="border-b border-white/[0.08] pb-6">
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#E5A93C]">
            Legal &amp; Governance
          </p>
          <h1 className="mt-2 text-3xl font-extrabold text-[#F5F2EB] sm:text-4xl">
            Terms of Service
          </h1>
          <p className="mt-2 font-mono text-xs text-[#A6A29A]">
            Effective Date: December 2026
          </p>
        </header>

        <section className="space-y-3 text-sm leading-relaxed text-[#D4D0C8]">
          <h2 className="text-lg font-bold text-[#F5F2EB]">1. Scope of Service</h2>
          <p>
            MoveiHub is a cinema discovery, metadata intelligence, official trailer showcase, and legal streaming directory platform. MoveiHub does not host or distribute copyrighted full-length feature films without authorization.
          </p>
        </section>

        <section className="space-y-3 text-sm leading-relaxed text-[#D4D0C8]">
          <h2 className="text-lg font-bold text-[#F5F2EB]">2. Catalog &amp; Provider Accuracy</h2>
          <p>
            Film metadata, ratings, release schedules, and regional streaming availability are sourced from TMDB and JustWatch. Availability on third-party platforms can change at any time based on licensing windows in your territory.
          </p>
        </section>

        <section className="space-y-3 text-sm leading-relaxed text-[#D4D0C8]">
          <h2 className="text-lg font-bold text-[#F5F2EB]">3. Fair Use of MoveiBot AI</h2>
          <p>
            Automated scraping, abusive prompt flooding, or attempts to bypass rate limits on MoveiHub&apos;s AI endpoints are prohibited to keep the service responsive and fair for all visitors.
          </p>
        </section>
      </article>
    </div>
  );
}
