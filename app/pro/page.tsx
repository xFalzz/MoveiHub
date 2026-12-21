import type { Metadata } from 'next';
import Link from 'next/link';
import { Check, Sparkles } from 'lucide-react';

export const metadata: Metadata = {
  title: 'MoveiHub Pro — Membership & Roadmap',
  description:
    'Compare MoveiHub Free access with upcoming MoveiHub Pro cloud sync, unlimited Gemini AI agents, release alerts, and Taste DNA analytics.',
};

export default function ProPage() {
  const tiers = [
    {
      name: 'Cinema Free',
      badge: 'Live Now',
      price: 'Free',
      description: 'Complete access to the global film & TV archive, trailers, and local watchlist.',
      features: [
        'Full Movies, TV Series, Cast & Crew catalog',
        'In-app official trailer theater & regional Where to Watch',
        'Multi-filter Discover Studio & Cmd+K instant search',
        'Browser-persisted Watchlist with JSON export/import',
        'MoveiBot Gemini AI concierge (fair-use rate limit)',
      ],
      ctaLabel: 'Start Exploring',
      ctaHref: '/discover',
      highlighted: false,
    },
    {
      name: 'MoveiHub Pro',
      badge: 'Phase 3 — Coming Soon',
      price: 'Roadmap',
      description: 'For dedicated cinephiles seeking cross-device Prisma cloud sync and deeper AI curation.',
      features: [
        'Everything in Cinema Free',
        'Cross-device Cloud Watchlist & Custom Lists via Prisma PostgreSQL',
        'Real-time OTT streaming & theatrical release alerts',
        'Higher Gemini AI Agent quota + Taste DNA & Movie Night Matcher',
        'Multimodal "Snap & Find" Vision scene lookup (Phase 4)',
      ],
      ctaLabel: 'Try MoveiBot AI Today',
      ctaHref: '/ai',
      highlighted: true,
    },
  ];

  return (
    <div className="min-h-screen bg-[#070709] pt-28 pb-16">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-10">
        <div className="max-w-2xl">
          <p className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.22em] text-[#E5A93C]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Sustainable Media-Tech Model</span>
          </p>
          <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-[#F5F2EB] sm:text-5xl">
            MoveiHub Membership
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#A6A29A] sm:text-base">
            Core cinema discovery stays free and accessible globally. MoveiHub Pro introduces cloud synchronization, automated streaming alerts, and expanded Gemini AI capabilities as Phase 3 launches.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
          {tiers.map((tier) => (
            <div
              key={tier.name}
              className={`flex flex-col justify-between rounded-2xl p-8 ${
                tier.highlighted
                  ? 'bg-[#101015] hairline-gold'
                  : 'bg-[#101015] hairline'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-2xl font-bold text-[#F5F2EB]">{tier.name}</h2>
                  <span
                    className={`rounded-md px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider ${
                      tier.highlighted
                        ? 'bg-[#E5A93C]/20 text-[#E5A93C]'
                        : 'bg-white/5 text-[#A6A29A]'
                    }`}
                  >
                    {tier.badge}
                  </span>
                </div>

                <p className="mt-4 font-serif text-4xl italic text-[#F5F2EB]">{tier.price}</p>
                <p className="mt-2 text-sm leading-relaxed text-[#A6A29A]">
                  {tier.description}
                </p>

                <ul className="mt-6 space-y-3 border-t border-white/[0.08] pt-6">
                  {tier.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5 text-sm text-[#D4D0C8]">
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#E5A93C]"
                        aria-hidden="true"
                      />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Link
                href={tier.ctaHref}
                className={`mt-8 inline-flex min-h-12 items-center justify-center rounded-lg px-6 text-sm font-bold transition-colors ${
                  tier.highlighted
                    ? 'bg-[#E5A93C] text-[#09090B] hover:bg-[#F2BE5C]'
                    : 'border border-white/15 bg-white/[0.04] text-[#F5F2EB] hover:border-white/30'
                }`}
              >
                {tier.ctaLabel}
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
