import type { Metadata } from 'next';
import Link from 'next/link';
import { Globe, Layers, Lock, Tv } from 'lucide-react';
import { getRequestPreferences } from '@/lib/i18n/server';
import { getDictionary } from '@/lib/i18n/dictionaries';
import { ConciergeMark } from '@/components/brand/MoveiHubLogo';

export const metadata: Metadata = {
  title: 'Partners & Platform Solutions | MoveiHub',
  description:
    'Discover MoveiHub partner integrations: embeddable cinema discovery widgets, regional legal streaming lookups, and curated editorial programs.',
  alternates: { canonical: '/developers' },
};

export default async function DevelopersPage() {
  const { locale } = await getRequestPreferences();
  const dict = getDictionary(locale);

  return (
    <div className="min-h-screen bg-[#070709] pt-28 pb-16">
      <div className="mx-auto max-w-5xl space-y-12 px-4 sm:px-6 lg:px-10">
        <header className="border-b border-white/[0.08] pb-8">
          <h1 className="text-3xl font-extrabold tracking-tight text-[#F5F2EB] sm:text-5xl">
            {dict.developers.title}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#A6A29A] sm:text-base">
            {dict.developers.subtitle}
          </p>
        </header>

        <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-2xl bg-[#101015] p-6 hairline">
            <ConciergeMark className="h-5 w-5 text-[#E5A93C]" />
            <h2 className="mt-3 text-lg font-bold text-[#F5F2EB]">{dict.developers.c1Title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#A6A29A]">{dict.developers.c1Body}</p>
          </div>

          <div className="rounded-2xl bg-[#101015] p-6 hairline">
            <Tv className="h-5 w-5 text-[#E5A93C]" aria-hidden="true" />
            <h2 className="mt-3 text-lg font-bold text-[#F5F2EB]">{dict.developers.c2Title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#A6A29A]">{dict.developers.c2Body}</p>
          </div>

          <div className="rounded-2xl bg-[#101015] p-6 hairline">
            <Layers className="h-5 w-5 text-[#E5A93C]" aria-hidden="true" />
            <h2 className="mt-3 text-lg font-bold text-[#F5F2EB]">{dict.developers.c3Title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#A6A29A]">{dict.developers.c3Body}</p>
          </div>

          <div className="rounded-2xl bg-[#101015] p-6 hairline">
            <div className="flex items-center gap-2 text-[#E5A93C]">
              <Lock className="h-5 w-5" aria-hidden="true" />
              <Globe className="h-4 w-4 opacity-70" aria-hidden="true" />
            </div>
            <h2 className="mt-3 text-lg font-bold text-[#F5F2EB]">{dict.developers.c4Title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#A6A29A]">{dict.developers.c4Body}</p>
          </div>
        </section>

        <section className="rounded-2xl bg-[#101015] p-8 hairline">
          <h2 className="text-xl font-bold text-[#F5F2EB]">{dict.developers.liveTitle}</h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#A6A29A]">
            {dict.developers.liveBody}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/compare"
              className="inline-flex min-h-11 items-center rounded-md bg-[#E5A93C] px-5 text-xs font-bold text-[#09090B]"
            >
              {dict.developers.ctaCompare}
            </Link>
            <Link
              href="/ai"
              className="inline-flex min-h-11 items-center rounded-md border border-white/15 px-5 text-xs font-semibold text-[#F5F2EB]"
            >
              {dict.developers.ctaAi}
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
