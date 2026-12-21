import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { CURATED_COLLECTIONS, localizeCollection } from '@/lib/tmdb/constants';
import { discoverCatalog } from '@/lib/tmdb/client';
import { getBackdropUrl } from '@/lib/tmdb/images';
import { getRequestPreferences } from '@/lib/i18n/server';
import { getDictionary } from '@/lib/i18n/dictionaries';
import { MediaCard } from '@/features/catalog/MediaCard';
import { PaginationBar } from '@/components/ui/PaginationBar';

interface CollectionSlugProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string }>;
}

export async function generateMetadata({ params }: CollectionSlugProps): Promise<Metadata> {
  const { slug } = await params;
  const col = CURATED_COLLECTIONS.find((c) => c.slug === slug);
  if (!col) return { title: 'Collection Not Found' };
  return {
    title: `${col.title}: Curated Collection`,
    description: col.editorialNote,
    alternates: { canonical: `/collections/${col.slug}` },
  };
}

export default async function CollectionDetailPage({
  params,
  searchParams,
}: CollectionSlugProps) {
  const [{ slug }, sp, { locale }] = await Promise.all([
    params,
    searchParams,
    getRequestPreferences(),
  ]);
  const col = CURATED_COLLECTIONS.find((c) => c.slug === slug);
  if (!col) notFound();

  const dict = getDictionary(locale);
  const loc = localizeCollection(col, locale);
  const currentPage = Math.max(1, Math.min(20, Number(sp.page) || 1));
  const data = await discoverCatalog({ ...col.discoverParams, page: currentPage });
  const lead = data.results.find((i) => i.backdrop_path) ?? data.results[0];
  const type = col.discoverParams.type ?? 'movie';

  return (
    <div className="min-h-screen bg-[#070709] pb-16">
      <div className="relative h-[42vh] min-h-[300px] w-full overflow-hidden">
        <Image
          src={getBackdropUrl(lead?.backdrop_path, 'w1280')}
          alt={loc.title}
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#070709] via-[#070709]/65 to-[#070709]/35" />

        <div className="relative z-10 mx-auto flex h-full max-w-[1440px] flex-col justify-between px-4 pb-8 pt-24 sm:px-6 lg:px-10">
          <Link
            href="/collections"
            className="inline-flex min-h-11 w-fit items-center gap-2 rounded-lg border border-white/15 bg-[#070709]/85 px-4 text-xs font-semibold text-[#F5F2EB] transition-colors hover:border-[#E5A93C]/50 hover:text-[#E5A93C]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{dict.collections.allCollections}</span>
          </Link>

          <div className="max-w-3xl">
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#E5A93C]">
              {loc.eyebrow}
            </p>
            <h1 className="mt-2 font-serif text-4xl italic text-[#F5F2EB] sm:text-6xl">
              {loc.title}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#D4D0C8] sm:text-base">
              {loc.editorialNote}
            </p>
          </div>
        </div>
      </div>

      <div className="mx-auto mt-10 max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {data.results.map((item) => (
            <MediaCard key={item.id} item={item} forcedType={type} />
          ))}
        </div>

        <PaginationBar
          currentPage={currentPage}
          totalPages={Math.min(data.total_pages, 20)}
          buildHref={(p) => `/collections/${col.slug}?page=${p}`}
        />
      </div>
    </div>
  );
}
