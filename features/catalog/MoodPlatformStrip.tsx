'use client';

import Link from 'next/link';
import { Compass, Tv } from 'lucide-react';
import { MOOD_PRESETS, STREAMING_PROVIDERS } from '@/lib/tmdb/constants';
import { usePreferences } from '@/components/providers/PreferencesProvider';

export function MoodPlatformStrip() {
  const { locale, region, dict } = usePreferences();

  return (
    <section
      aria-label="Browse by mood and streaming platform"
      className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10"
    >
      <div className="rounded-2xl bg-[#101015] p-6 hairline sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-lg">
            <h2 className="text-xl font-bold tracking-tight text-[#F5F2EB] sm:text-2xl">
              {dict.home.moodTitle}
            </h2>
            <p className="mt-1 text-sm text-[#A6A29A]">{dict.home.moodSubtitle}</p>
          </div>

          <Link
            href="/discover"
            className="inline-flex h-11 shrink-0 items-center gap-2 self-start rounded-md bg-[#E5A93C] px-5 text-xs font-bold text-[#09090B] transition-colors hover:bg-[#F2BE5C] lg:self-center"
          >
            <Compass className="h-4 w-4" aria-hidden="true" />
            <span>{dict.home.openDiscoverStudio}</span>
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 border-t border-white/[0.08] pt-6 md:grid-cols-2">
          <div>
            <p className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold text-[#A6A29A]">
              <Tv className="h-3.5 w-3.5 text-[#E5A93C]" aria-hidden="true" />
              <span>{dict.home.legalPlatforms} ({region})</span>
            </p>
            <div className="flex flex-wrap gap-2">
              {STREAMING_PROVIDERS.map((provider) => (
                <Link
                  key={provider.id}
                  href={`/discover?type=movie&provider=${provider.id}&region=${region}`}
                  className="inline-flex min-h-11 items-center rounded-md border border-white/10 bg-[#181820] px-3.5 text-xs font-medium text-[#F5F2EB] transition-colors hover:border-[#E5A93C]/50 hover:text-[#E5A93C]"
                >
                  {provider.name}
                </Link>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2.5 text-xs font-semibold text-[#A6A29A]">{dict.home.moodPresets}</p>
            <div className="flex flex-wrap gap-2">
              {MOOD_PRESETS.map((mood) => (
                <Link
                  key={mood.id}
                  href={mood.href}
                  className="inline-flex min-h-11 items-center rounded-md border border-white/10 bg-white/[0.03] px-3.5 text-xs font-medium text-[#D4D0C8] transition-colors hover:border-[#E5A93C]/50 hover:bg-[#E5A93C]/10 hover:text-[#E5A93C]"
                >
                  {locale === 'id' ? mood.idLabel : mood.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
