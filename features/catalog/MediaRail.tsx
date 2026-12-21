'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import useEmblaCarousel from 'embla-carousel-react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import type { MediaItem, MediaType } from '@/lib/tmdb/types';
import { MediaCard } from '@/features/catalog/MediaCard';

interface MediaRailProps {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  items: MediaItem[];
  forcedType?: MediaType;
  viewAllHref?: string;
  viewAllLabel?: string;
  ranked?: boolean;
}

export function MediaRail({
  title,
  subtitle,
  eyebrow,
  items,
  forcedType,
  viewAllHref,
  viewAllLabel = 'View All',
  ranked = false,
}: MediaRailProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: 'start',
    slidesToScroll: 2,
    dragFree: true,
    containScroll: 'trimSnaps',
  });

  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);

  const syncButtons = useCallback(() => {
    if (!emblaApi) return;
    setCanPrev(emblaApi.canScrollPrev());
    setCanNext(emblaApi.canScrollNext());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    syncButtons();
    emblaApi.on('select', syncButtons);
    emblaApi.on('reInit', syncButtons);
    return () => {
      emblaApi.off('select', syncButtons);
      emblaApi.off('reInit', syncButtons);
    };
  }, [emblaApi, syncButtons]);

  if (!items || items.length === 0) return null;

  return (
    <section aria-label={title} className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
      {/* Section Header */}
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          {eyebrow && (
            <p className="mb-1.5 font-mono text-[11px] uppercase tracking-[0.22em] text-[#E5A93C]">
              {eyebrow}
            </p>
          )}
          <h2 className="text-2xl font-bold tracking-tight text-[#F5F2EB] sm:text-3xl">
            {title}
          </h2>
          {subtitle && (
            <p className="mt-1 text-sm text-[#A6A29A]">{subtitle}</p>
          )}
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => emblaApi?.scrollPrev()}
              disabled={!canPrev}
              aria-label={`Scroll ${title} backward`}
              className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-white/10 bg-[#101015] text-[#F5F2EB] transition-colors hover:border-[#E5A93C]/50 hover:text-[#E5A93C] disabled:opacity-30"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => emblaApi?.scrollNext()}
              disabled={!canNext}
              aria-label={`Scroll ${title} forward`}
              className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-white/10 bg-[#101015] text-[#F5F2EB] transition-colors hover:border-[#E5A93C]/50 hover:text-[#E5A93C] disabled:opacity-30"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          {viewAllHref && (
            <Link
              href={viewAllHref}
              className="ml-1 inline-flex h-11 items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-4 text-xs font-semibold text-[#F5F2EB] transition-colors hover:border-[#E5A93C]/50 hover:text-[#E5A93C]"
            >
              <span>{viewAllLabel}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>

      {/* Embla Track */}
      <div ref={emblaRef} className="overflow-hidden">
        <div className="-ml-4 flex">
          {items.map((item, idx) => (
            <div
              key={`${item.media_type ?? forcedType ?? 'm'}-${item.id}`}
              className={
                ranked
                  ? 'min-w-0 shrink-0 basis-[68%] pl-4 sm:basis-[38%] md:basis-[28%] lg:basis-[22%] xl:basis-[19%]'
                  : 'min-w-0 shrink-0 basis-[48%] pl-4 sm:basis-[31%] md:basis-[23%] lg:basis-[18.5%] xl:basis-[16%]'
              }
            >
              <MediaCard
                item={item}
                forcedType={forcedType}
                rank={ranked ? idx + 1 : undefined}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
