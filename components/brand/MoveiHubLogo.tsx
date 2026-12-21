import React from 'react';

export function MoveiHubMark({
  className = 'h-8 w-8',
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Precision Obsidian Cinema Frame */}
      <rect
        x="1.5"
        y="1.5"
        width="37"
        height="37"
        rx="8"
        fill="#101015"
        stroke="#E5A93C"
        strokeOpacity="0.45"
        strokeWidth="1.5"
      />
      {/* Left & Right 35mm Sprocket Notches */}
      <rect x="4.5" y="10" width="2" height="3.5" rx="0.75" fill="#E5A93C" fillOpacity="0.55" />
      <rect x="4.5" y="18.25" width="2" height="3.5" rx="0.75" fill="#E5A93C" fillOpacity="0.55" />
      <rect x="4.5" y="26.5" width="2" height="3.5" rx="0.75" fill="#E5A93C" fillOpacity="0.55" />
      <rect x="33.5" y="10" width="2" height="3.5" rx="0.75" fill="#E5A93C" fillOpacity="0.55" />
      <rect x="33.5" y="18.25" width="2" height="3.5" rx="0.75" fill="#E5A93C" fillOpacity="0.55" />
      <rect x="33.5" y="26.5" width="2" height="3.5" rx="0.75" fill="#E5A93C" fillOpacity="0.55" />

      {/* Architectural Monogram "M" + Projector Aperture Keystone */}
      <path
        d="M11 29V11.5L20 20.5L29 11.5V29"
        stroke="#F5F2EB"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <polygon points="20,10 23.2,13.6 20,17.2 16.8,13.6" fill="#E5A93C" />
    </svg>
  );
}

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
      <circle cx="12" cy="12" r="9.25" stroke="currentColor" strokeWidth="1.75" />
      <path
        d="M12 6.2L14.1 9.9L17.8 12L14.1 14.1L12 17.8L9.9 14.1L6.2 12L9.9 9.9L12 6.2Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function MoveiHubWordmark({
  showSubtitle = false,
}: {
  showSubtitle?: boolean;
}) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <MoveiHubMark className="h-9 w-9 shrink-0 transition-transform duration-200 group-hover:scale-[1.03]" />
      <span className="flex flex-col">
        <span className="text-[19px] font-bold leading-none tracking-[-0.03em] text-[#F5F2EB]">
          Movei<span className="font-serif italic font-normal text-[#E5A93C]">Hub</span>
        </span>
        {showSubtitle && (
          <span className="mt-0.5 hidden text-[10px] tracking-[0.14em] text-[#9A968E] sm:block">
            Cinema Intelligence
          </span>
        )}
      </span>
    </span>
  );
}
