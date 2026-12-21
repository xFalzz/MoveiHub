import Link from 'next/link';
import { Compass, Film, Home } from 'lucide-react';
import { getRequestPreferences } from '@/lib/i18n/server';
import { getDictionary } from '@/lib/i18n/dictionaries';

export default async function NotFound() {
  const { locale } = await getRequestPreferences();
  const dict = getDictionary(locale);

  return (
    <div className="flex min-h-[82vh] items-center justify-center bg-[#070709] px-4 pt-20">
      <div className="w-full max-w-xl text-center">
        <p className="font-serif text-[7rem] italic leading-none text-[#E5A93C]/90 sm:text-[9rem]">
          404
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#F5F2EB] sm:text-3xl">
          {dict.errors.notFoundTitle}
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#A6A29A]">
          {dict.errors.notFoundBody}
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#E5A93C] px-5 text-sm font-bold text-[#09090B] transition-colors hover:bg-[#F2BE5C]"
          >
            <Home className="h-4 w-4" aria-hidden="true" />
            <span>{dict.common.backHome}</span>
          </Link>
          <Link
            href="/discover"
            className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-white/15 bg-white/[0.03] px-5 text-sm font-semibold text-[#F5F2EB] transition-colors hover:border-[#E5A93C]/50 hover:text-[#E5A93C]"
          >
            <Compass className="h-4 w-4" aria-hidden="true" />
            <span>{dict.errors.exploreCatalog}</span>
          </Link>
          <Link
            href="/movies/trending"
            className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-white/15 bg-white/[0.03] px-5 text-sm font-semibold text-[#F5F2EB] transition-colors hover:border-white/30"
          >
            <Film className="h-4 w-4" aria-hidden="true" />
            <span>{dict.errors.trendingNow}</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
