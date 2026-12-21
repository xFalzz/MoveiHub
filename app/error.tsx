'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { AlertTriangle, Home, RotateCcw } from 'lucide-react';
import { usePreferences } from '@/components/providers/PreferencesProvider';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { dict } = usePreferences();

  useEffect(() => {
    console.error('[MoveiHub Runtime Boundary]', error);
  }, [error]);

  return (
    <div className="flex min-h-[80vh] items-center justify-center bg-[#070709] px-4 pt-20">
      <div className="w-full max-w-lg rounded-2xl bg-[#101015] p-8 text-center hairline-strong">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-[#D9465F]/15 text-[#D9465F]">
          <AlertTriangle className="h-7 w-7" aria-hidden="true" />
        </div>
        <p className="mt-5 font-mono text-[11px] uppercase tracking-[0.22em] text-[#E5A93C]">
          {dict.errors.runtimeLabel}
        </p>
        <h1 className="mt-2 text-2xl font-bold text-[#F5F2EB]">
          {dict.errors.runtimeTitle}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#A6A29A]">
          {dict.errors.runtimeBody}
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#E5A93C] px-5 text-sm font-bold text-[#09090B] transition-colors hover:bg-[#F2BE5C]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>{dict.common.retry}</span>
          </button>
          <Link
            href="/"
            className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-white/15 px-5 text-sm font-semibold text-[#F5F2EB] transition-colors hover:border-white/30"
          >
            <Home className="h-4 w-4" aria-hidden="true" />
            <span>{dict.common.backHome}</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
