'use client';

import Image from 'next/image';
import { ExternalLink, Globe, Tv } from 'lucide-react';
import { SUPPORTED_REGIONS } from '@/lib/i18n/dictionaries';
import { getProviderLogoUrl } from '@/lib/tmdb/images';
import type { TmdbWatchProvider, TmdbWatchProvidersResponse } from '@/lib/tmdb/types';
import { usePreferences } from '@/components/providers/PreferencesProvider';

function ProviderGroup({
  label,
  providers,
  link,
}: {
  label: string;
  providers?: TmdbWatchProvider[];
  link?: string;
}) {
  if (!providers || providers.length === 0) return null;

  return (
    <div>
      <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#A6A29A]">
        {label}
      </p>
      <div className="flex flex-wrap gap-2">
        {providers.map((provider) => {
          const content = (
            <span className="inline-flex items-center gap-2 rounded-lg bg-[#181820] px-3 py-2 text-xs font-medium text-[#F5F2EB] hairline transition-colors hover:border-[#E5A93C]/50">
              <span className="relative h-6 w-6 overflow-hidden rounded">
                <Image
                  src={getProviderLogoUrl(provider.logo_path)}
                  alt={provider.provider_name}
                  fill
                  sizes="24px"
                  className="object-cover"
                />
              </span>
              <span>{provider.provider_name}</span>
            </span>
          );

          if (link) {
            return (
              <a
                key={provider.provider_id}
                href={link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block"
              >
                {content}
              </a>
            );
          }
          return <div key={provider.provider_id}>{content}</div>;
        })}
      </div>
    </div>
  );
}

export function WatchProvidersPanel({
  providersResponse,
}: {
  providersResponse?: TmdbWatchProvidersResponse;
}) {
  const { locale, region, setRegion, dict } = usePreferences();
  const countryData = providersResponse?.results?.[region];
  const hasAny = Boolean(
    countryData &&
      ((countryData.flatrate && countryData.flatrate.length > 0) ||
        (countryData.free && countryData.free.length > 0) ||
        (countryData.ads && countryData.ads.length > 0) ||
        (countryData.rent && countryData.rent.length > 0) ||
        (countryData.buy && countryData.buy.length > 0))
  );

  return (
    <section
      aria-label="Where to watch legally"
      className="rounded-2xl bg-[#101015] p-6 hairline"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
        <div className="flex items-center gap-2.5">
          <Tv className="h-4 w-4 text-[#E5A93C]" aria-hidden="true" />
          <h2 className="text-base font-bold text-[#F5F2EB]">
            {dict.detail.whereToWatch}
          </h2>
        </div>

        <label className="inline-flex items-center gap-2 text-xs text-[#A6A29A]">
          <Globe className="h-3.5 w-3.5 text-[#E5A93C]" aria-hidden="true" />
          <span className="sr-only">Select streaming region</span>
          <select
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            className="h-9 rounded-lg border border-white/15 bg-[#181820] px-2.5 font-mono text-xs text-[#F5F2EB]"
          >
            {SUPPORTED_REGIONS.map((r) => (
              <option key={r.code} value={r.code}>
                {locale === 'id' ? r.idLabel : r.label} ({r.code})
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="mt-4 space-y-4">
        {hasAny && countryData ? (
          <>
            <ProviderGroup
              label={dict.detail.stream}
              providers={countryData.flatrate}
              link={countryData.link}
            />
            <ProviderGroup
              label={dict.detail.free}
              providers={[...(countryData.free ?? []), ...(countryData.ads ?? [])]}
              link={countryData.link}
            />
            <ProviderGroup
              label={dict.detail.rent}
              providers={countryData.rent}
              link={countryData.link}
            />
            <ProviderGroup
              label={dict.detail.buy}
              providers={countryData.buy}
              link={countryData.link}
            />
            {countryData.link && (
              <div className="flex items-center justify-between pt-2 text-xs text-[#9A968E]">
                <span>{dict.detail.legalAttribution}</span>
                <a
                  href={countryData.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-[#E5A93C] hover:underline"
                >
                  <span>{dict.detail.allWatchOptions}</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </div>
            )}
          </>
        ) : (
          <p className="text-sm leading-relaxed text-[#A6A29A]">{dict.detail.noProviders}</p>
        )}
      </div>
    </section>
  );
}
