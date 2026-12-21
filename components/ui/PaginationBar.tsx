import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationBarProps {
  currentPage: number;
  totalPages: number;
  buildHref: (page: number) => string;
}

export function PaginationBar({ currentPage, totalPages, buildHref }: PaginationBarProps) {
  const cappedTotal = Math.min(totalPages, 500);
  if (cappedTotal <= 1) return null;

  const pages: Array<number | 'ellipsis'> = [];
  const start = Math.max(2, currentPage - 1);
  const end = Math.min(cappedTotal - 1, currentPage + 1);

  pages.push(1);
  if (start > 2) pages.push('ellipsis');
  for (let p = start; p <= end; p++) pages.push(p);
  if (end < cappedTotal - 1) pages.push('ellipsis');
  if (cappedTotal > 1) pages.push(cappedTotal);

  return (
    <nav
      aria-label="Pagination"
      className="mt-12 flex items-center justify-center gap-1.5 sm:gap-2"
    >
      {currentPage > 1 ? (
        <Link
          href={buildHref(currentPage - 1)}
          aria-label="Previous page"
          className="inline-flex h-11 min-w-11 items-center justify-center rounded-lg border border-white/10 bg-[#101015] px-3 text-sm text-[#F5F2EB] transition-colors hover:border-[#E5A93C]/50 hover:text-[#E5A93C]"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        </Link>
      ) : (
        <span
          aria-disabled="true"
          className="inline-flex h-11 min-w-11 items-center justify-center rounded-lg border border-white/5 bg-[#101015]/40 px-3 text-sm text-[#726F69] opacity-40"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        </span>
      )}

      {pages.map((entry, idx) =>
        entry === 'ellipsis' ? (
          <span
            key={`ellipsis-${idx}`}
            className="inline-flex h-11 min-w-9 items-center justify-center font-mono text-xs text-[#726F69]"
          >
            ...
          </span>
        ) : (
          <Link
            key={entry}
            href={buildHref(entry)}
            aria-current={entry === currentPage ? 'page' : undefined}
            className={`inline-flex h-11 min-w-11 items-center justify-center rounded-lg px-3 font-mono text-sm tabular-nums transition-colors ${
              entry === currentPage
                ? 'bg-[#E5A93C] font-bold text-[#09090B]'
                : 'border border-white/10 bg-[#101015] text-[#A6A29A] hover:border-white/25 hover:text-[#F5F2EB]'
            }`}
          >
            {entry}
          </Link>
        )
      )}

      {currentPage < cappedTotal ? (
        <Link
          href={buildHref(currentPage + 1)}
          aria-label="Next page"
          className="inline-flex h-11 min-w-11 items-center justify-center rounded-lg border border-white/10 bg-[#101015] px-3 text-sm text-[#F5F2EB] transition-colors hover:border-[#E5A93C]/50 hover:text-[#E5A93C]"
        >
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      ) : (
        <span
          aria-disabled="true"
          className="inline-flex h-11 min-w-11 items-center justify-center rounded-lg border border-white/5 bg-[#101015]/40 px-3 text-sm text-[#726F69] opacity-40"
        >
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </span>
      )}
    </nav>
  );
}
