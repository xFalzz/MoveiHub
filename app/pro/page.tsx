import type { Metadata } from 'next';
import Link from 'next/link';
import { Check } from 'lucide-react';
import { ConciergeMark } from '@/components/brand/MoveiHubLogo';

export const metadata: Metadata = {
  title: 'MoveiHub Pro Membership',
  description:
    'Compare MoveiHub Free access with upcoming MoveiHub Pro cloud sync, release alerts, expanded curation, and multi-device Taste DNA.',
  alternates: { canonical: '/pro' },
};

export default function ProPage() {
  const tiers = [
    {
      name: 'Cinema Free',
      badge: 'Available Now',
      price: 'Free',
      description: 'Complete access to global film and series intelligence, comparisons, trailers, and your local vault.',
      features: [
        'Full Movies, Series, Cast & Crew dossiers',
        'Head-to-head Compare Studio & Multi-Filter Discover',
        'In-app official trailer screening & regional Where to Watch',
        'Personal Vault, Taste DNA analytics & JSON export/import',
        'MoveiBot Concierge access (fair-use rate limits)',
      ],
      ctaLabel: 'Start Exploring',
      ctaHref: '/discover',
      highlighted: false,
    },
    {
      name: 'MoveiHub Pro',
      badge: 'Upcoming Membership',
      price: 'Coming Soon',
      description: 'Designed for dedicated cinephiles seeking cloud-synced vaults, instant release alerts, and extended curation.',
      features: [
        'Everything in Cinema Free',
        'Cross-device cloud vault & shareable custom collections',
        'Automated OTT streaming arrival & theatrical release alerts',
        'Extended MoveiBot Concierge priority & Group Movie Night Matcher',
        'Deep annual Cinema Wrapped & Taste DNA archive',
      ],
      ctaLabel: 'Explore MoveiBot Now',
      ctaHref: '/ai',
      highlighted: true,
    },
  ];

  return (
    <div className="min-h-screen bg-[#070709] pt-28 pb-16">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-10">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#E5A93C]">
            <ConciergeMark className="h-4 w-4" />
            <span>Membership</span>
          </div>
          <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-[#F5F2EB] sm:text-5xl">
            MoveiHub Plans
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#A6A29A] sm:text-base">
            Core cinema discovery, title comparisons, and legal streaming lookups remain free globally. MoveiHub Pro will unlock cloud synchronization and automated streaming alerts.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
          {tiers.map((tier) => (
            <div
              key={tier.name}
              className={`flex flex-col justify-between rounded-2xl bg-[#101015] p-8 ${
                tier.highlighted ? 'hairline-gold' : 'hairline'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-2xl font-bold text-[#F5F2EB]">{tier.name}</h2>
                  <span
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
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
                className={`mt-8 inline-flex min-h-12 items-center justify-center rounded-md px-6 text-sm font-bold transition-colors ${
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
