import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Star } from 'lucide-react';
import { getBackdropUrl, getPosterUrl, getYear } from '@/lib/tmdb/images';
import { localizeCollection, type CuratedCollectionDef } from '@/lib/tmdb/constants';
import { getDictionary, type Locale } from '@/lib/i18n/dictionaries';
import type { MediaItem } from '@/lib/tmdb/types';

export function EditorialSpotlightCard({
  collection,
  items,
  locale = 'en',
}: {
  collection: CuratedCollectionDef;
  items: MediaItem[];
  locale?: Locale;
}) {
  const lead = items.find((i) => i.backdrop_path) ?? items[0];
  if (!lead) return null;

  const localized = localizeCollection(collection, locale);
  const dict = getDictionary(locale);
  const picks = items.slice(0, 3);
  const type = collection.discoverParams.type ?? 'movie';

  return (
    <section
      aria-label={`${dict.home.editorialTitle}: ${localized.title}`}
      className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10"
    >
      <div className="overflow-hidden rounded-2xl bg-[#101015] hairline">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Wide Widescreen Cinema Still */}
          <div className="relative min-h-[280px] overflow-hidden bg-[#181820] sm:min-h-[360px] lg:col-span-7 lg:min-h-[440px]">
            <Image
              src={getBackdropUrl(lead.backdrop_path, 'w1280')}
              alt={lead.title || lead.name || localized.title}
              fill
              sizes="(max-width: 1024px) 100vw, 58vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#101015] via-transparent to-black/30 lg:bg-gradient-to-r lg:from-transparent lg:via-transparent lg:to-[#101015]" />
            <div className="absolute bottom-5 left-5 rounded-md bg-[#070709]/90 px-3 py-1.5 hairline">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#E5A93C]">
                {dict.home.stillFrame} · {lead.title || lead.name}
              </p>
            </div>
          </div>

          {/* Editorial Copy + 3 Interactive Linked Posters */}
          <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-5 lg:p-10">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#E5A93C]">
                {localized.eyebrow}
              </p>
              <h2 className="mt-2 font-serif text-3xl italic tracking-tight text-[#F5F2EB] sm:text-4xl">
                {localized.title}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#A6A29A]">
                {localized.editorialNote}
              </p>

              {/* 3 Mini Linked Titles */}
              <div className="mt-6 space-y-2.5">
                {picks.map((item) => {
                  const title = item.title || item.name || 'Untitled';
                  const year = getYear(item.release_date || item.first_air_date);
                  return (
                    <Link
                      key={item.id}
                      href={`/${type}/${item.id}`}
                      className="group flex items-center gap-3.5 rounded-xl bg-white/[0.03] p-2 transition-colors hairline hover:border-[#E5A93C]/40 hover:bg-white/[0.06]"
                    >
                      <div className="relative h-14 w-10 shrink-0 overflow-hidden rounded-md bg-[#181820]">
                        <Image
                          src={getPosterUrl(item.poster_path, 'w185')}
                          alt={title}
                          fill
                          sizes="40px"
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-[#F5F2EB] transition-colors group-hover:text-[#E5A93C]">
                          {title}
                        </p>
                        <p className="mt-0.5 flex items-center gap-2 font-mono text-[11px] tabular-nums text-[#A6A29A]">
                          <span>{year}</span>
                          {item.vote_average > 0 && (
                            <span className="inline-flex items-center gap-1 text-[#F5F2EB]">
                              <Star className="h-3 w-3 fill-[#E5A93C] text-[#E5A93C]" aria-hidden="true" />
                              {item.vote_average.toFixed(1)}
                            </span>
                          )}
                        </p>
                      </div>
                      <ArrowRight className="mr-1 h-4 w-4 shrink-0 text-[#9A968E] transition-transform group-hover:translate-x-0.5 group-hover:text-[#E5A93C]" aria-hidden="true" />
                    </Link>
                  );
                })}
              </div>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href={`/collections/${collection.slug}`}
                className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#F5F2EB] px-5 text-xs font-bold text-[#09090B] transition-colors hover:bg-[#E5A93C]"
              >
                <span>{dict.home.openCollection}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <Link
                href="/collections"
                className="inline-flex min-h-11 items-center rounded-lg px-3 text-xs font-medium text-[#A6A29A] transition-colors hover:text-[#F5F2EB]"
              >
                {dict.home.allCollections}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
