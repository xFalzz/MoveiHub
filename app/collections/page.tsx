import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { CURATED_COLLECTIONS, localizeCollection } from '@/lib/tmdb/constants';
import { discoverCatalog } from '@/lib/tmdb/client';
import { getBackdropUrl, getPosterUrl } from '@/lib/tmdb/images';
import { getRequestPreferences } from '@/lib/i18n/server';
import { getDictionary } from '@/lib/i18n/dictionaries';

export const metadata: Metadata = {
  title: 'Curated Cinema Collections',
  description:
    'Editorial film anthologies spanning mind-bending sci-fi, Nusantara cinema, Seoul noir, animated auteurs, and prestige television.',
};

export default async function CollectionsIndexPage() {
  const [{ locale }, previews] = await Promise.all([
    getRequestPreferences(),
    Promise.all(
      CURATED_COLLECTIONS.map((col) => discoverCatalog({ ...col.discoverParams, page: 1 }))
    ),
  ]);
  const dict = getDictionary(locale);

  return (
    <div className="min-h-screen bg-[#070709] pt-28 pb-16">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="max-w-3xl">
          <h1 className="text-3xl font-extrabold tracking-tight text-[#F5F2EB] sm:text-5xl">
            {dict.collections.title}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#A6A29A] sm:text-base">
            {dict.collections.subtitle}
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          {CURATED_COLLECTIONS.map((col, idx) => {
            const loc = localizeCollection(col, locale);
            const items = previews[idx]?.results ?? [];
            const heroItem = items.find((i) => i.backdrop_path) ?? items[0];
            const miniPosters = items.slice(0, 4);

            return (
              <Link
                key={col.slug}
                href={`/collections/${col.slug}`}
                className="group flex flex-col overflow-hidden rounded-2xl bg-[#101015] hairline transition-all duration-300 hover:-translate-y-1 hover:border-[#E5A93C]/50"
              >
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#181820]">
                  <Image
                    src={getBackdropUrl(heroItem?.backdrop_path, 'w780')}
                    alt={loc.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#101015] via-[#101015]/40 to-transparent" />
                  <span className="absolute left-5 top-5 rounded-md bg-[#070709]/90 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-[#E5A93C] hairline">
                    {loc.eyebrow}
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <h2 className="font-serif text-3xl italic text-[#F5F2EB] transition-colors group-hover:text-[#E5A93C]">
                      {loc.title}
                    </h2>
                    <p className="mt-2 text-sm text-[#A6A29A]">{loc.subtitle}</p>
                    <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-[#9A968E]">
                      {loc.editorialNote}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center justify-between gap-4 border-t border-white/[0.06] pt-4">
                    <div className="flex -space-x-2">
                      {miniPosters.map((p) => (
                        <div
                          key={p.id}
                          className="relative h-12 w-8 overflow-hidden rounded border border-[#070709] bg-[#181820]"
                        >
                          <Image
                            src={getPosterUrl(p.poster_path, 'w185')}
                            alt={p.title || p.name || ''}
                            fill
                            sizes="32px"
                            className="object-cover"
                          />
                        </div>
                      ))}
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#E5A93C]">
                      <span>{dict.collections.exploreProgram}</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
