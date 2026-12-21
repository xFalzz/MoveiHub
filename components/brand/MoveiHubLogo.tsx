import React from 'react';

/**
 * MoveiHub Architectural Monogram
 * Pure 2-path geometric mark: a monolithic ivory "M" framing a razor-sharp
 * Projector Gold keystone prism suspended with exact parallel clearance.
 * Zero outer box, zero overlapping paths, crisp from 16px favicon to hero display.
 */
export function MoveiHubMark({
  className = 'h-8 w-8',
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Continuous Architectural Monolith M */}
      <path
        d="M4 30V6H10.2L18 17.3L25.8 6H32V30H26.6V14L18 26.5L9.4 14V30H4Z"
        fill="#F5F2EB"
      />
      {/* Suspended Projector-Gold Keystone Prism (2.2u parallel inset clearance) */}
      <path d="M12.9 6H23.1L18 13.4L12.9 6Z" fill="#E5A93C" />
    </svg>
  );
}

/**
 * Minimalist Cinema Iris / Concierge Mark (2 clean geometric paths)
 */
export function ConciergeMark({
  className = 'h-4 w-4',
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M12 3L21 12L12 21L3 12L12 3Z"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <path d="M10.2 8.8L15.4 12L10.2 15.2V8.8Z" fill="currentColor" />
    </svg>
  );
}

/**
 * Unified Architectural Wordmark — Clean, balanced, timeless.
 */
export function MoveiHubWordmark({
  compact = false,
}: {
  compact?: boolean;
}) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <MoveiHubMark
        className={`${compact ? 'h-7 w-7' : 'h-8 w-8'} shrink-0 transition-transform duration-200 group-hover:scale-[1.04]`}
      />
      <span
        className={`${
          compact ? 'text-[17px]' : 'text-[19px]'
        } inline-flex items-baseline font-extrabold leading-none tracking-[-0.04em] text-[#F5F2EB]`}
      >
        <span>Movei</span>
        <span className="font-semibold text-[#E5A93C]">Hub</span>
      </span>
    </span>
  );
}
