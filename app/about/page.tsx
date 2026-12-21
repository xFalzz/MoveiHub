import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeftRight, Compass, Globe, ShieldCheck } from 'lucide-react';
import { getRequestPreferences } from '@/lib/i18n/server';
import { getDictionary } from '@/lib/i18n/dictionaries';
import { ConciergeMark } from '@/components/brand/MoveiHubLogo';

export const metadata: Metadata = {
  title: 'About MoveiHub',
  description:
    'Learn about MoveiHub: our mission to build a global cinema intelligence, comparison, and legal streaming discovery platform.',
  alternates: { canonical: '/about' },
};

export default async function AboutPage() {
  const { locale } = await getRequestPreferences();
  const dict = getDictionary(locale);

  return (
    <div className="min-h-screen bg-[#070709] pt-28 pb-16">
      <div className="mx-auto max-w-5xl space-y-14 px-4 sm:px-6 lg:px-10">
        <header className="space-y-4 border-b border-white/[0.08] pb-10">
          <h1 className="text-balance text-4xl font-extrabold tracking-tight text-[#F5F2EB] sm:text-6xl">
            {dict.about.headlineStart}{' '}
            <span className="font-serif italic font-normal text-[#E5A93C]">
              {dict.about.headlineAccent}
            </span>{' '}
            {dict.about.headlineEnd}
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-[#A6A29A] sm:text-lg">
            {dict.about.lead}
          </p>
        </header>

        <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-2xl bg-[#101015] p-6 hairline">
            <Compass className="h-5 w-5 text-[#E5A93C]" aria-hidden="true" />
            <h2 className="mt-4 text-lg font-bold text-[#F5F2EB]">{dict.about.f1Title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#A6A29A]">{dict.about.f1Body}</p>
          </div>

          <div className="rounded-2xl bg-[#101015] p-6 hairline">
            <ArrowLeftRight className="h-5 w-5 text-[#E5A93C]" aria-hidden="true" />
            <h2 className="mt-4 text-lg font-bold text-[#F5F2EB]">{dict.about.f2Title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#A6A29A]">{dict.about.f2Body}</p>
          </div>

          <div className="rounded-2xl bg-[#101015] p-6 hairline">
            <ShieldCheck className="h-5 w-5 text-[#E5A93C]" aria-hidden="true" />
            <h2 className="mt-4 text-lg font-bold text-[#F5F2EB]">{dict.about.f3Title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#A6A29A]">{dict.about.f3Body}</p>
          </div>

          <div className="rounded-2xl bg-[#101015] p-6 hairline">
            <div className="flex items-center gap-2 text-[#E5A93C]">
              <ConciergeMark className="h-5 w-5" />
              <Globe className="h-4 w-4 opacity-70" aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-lg font-bold text-[#F5F2EB]">{dict.about.f4Title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#A6A29A]">{dict.about.f4Body}</p>
          </div>
        </section>

        <section className="rounded-2xl bg-[#101015] p-8 hairline">
          <h2 className="text-xl font-bold text-[#F5F2EB]">{dict.about.attrTitle}</h2>
          <p className="mt-3 text-sm leading-relaxed text-[#A6A29A]">{dict.about.attrBody}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/discover"
              className="inline-flex min-h-11 items-center rounded-md bg-[#E5A93C] px-5 text-xs font-bold text-[#09090B]"
            >
              {dict.about.ctaDiscover}
            </Link>
            <Link
              href="/compare"
              className="inline-flex min-h-11 items-center rounded-md border border-white/15 px-5 text-xs font-semibold text-[#F5F2EB]"
            >
              {dict.about.ctaCompare}
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
