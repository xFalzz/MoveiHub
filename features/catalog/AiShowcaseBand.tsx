'use client';

import Link from 'next/link';
import { ArrowLeftRight, MessageSquareText } from 'lucide-react';
import { usePreferences } from '@/components/providers/PreferencesProvider';
import { useMoveiBot } from '@/features/ai-agents/MoveiBotContext';
import { ConciergeMark } from '@/components/brand/MoveiHubLogo';

const STARTER_PROMPTS = [
  'Curate 4 cerebral sci-fi films rated above 7.8',
  'Film thriller atau horor Indonesia terbaik yang wajib ditonton',
  'Where can I stream Dune: Part Two legally right now?',
  'Pick a concise under-2-hour drama for a rainy evening',
];

export function AiShowcaseBand() {
  const { dict } = usePreferences();
  const { openBot } = useMoveiBot();

  return (
    <section
      aria-label="MoveiBot Concierge and Cinema Tools"
      className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10"
    >
      <div className="relative overflow-hidden rounded-2xl bg-[#101015] p-6 hairline-gold sm:p-10 lg:p-12">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#E5A93C]">
              <ConciergeMark className="h-4 w-4" />
              <span>{dict.home.aiBandEyebrow}</span>
            </div>
            <h2 className="mt-3 text-balance text-3xl font-extrabold tracking-tight text-[#F5F2EB] sm:text-4xl">
              {dict.home.aiBandTitle}
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#A6A29A] sm:text-base">
              {dict.home.aiBandSubtitle}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => openBot()}
                className="inline-flex min-h-12 items-center gap-2 rounded-md bg-[#E5A93C] px-6 text-sm font-bold text-[#09090B] transition-colors hover:bg-[#F2BE5C]"
              >
                <MessageSquareText className="h-4 w-4" aria-hidden="true" />
                <span>Ask MoveiBot</span>
              </button>
              <Link
                href="/compare"
                className="inline-flex min-h-12 items-center gap-2 rounded-md border border-white/15 bg-white/[0.03] px-5 text-sm font-semibold text-[#F5F2EB] transition-colors hover:border-[#E5A93C]/50 hover:text-[#E5A93C]"
              >
                <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
                <span>Compare Two Titles</span>
              </Link>
              <Link
                href="/ai"
                className="inline-flex min-h-12 items-center px-3 text-sm font-medium text-[#A6A29A] transition-colors hover:text-[#F5F2EB]"
              >
                {dict.home.aiBandCta}
              </Link>
            </div>
          </div>

          <div className="space-y-2.5 lg:col-span-6">
            <p className="text-xs font-semibold text-[#A6A29A]">
              Try a live cinema prompt
            </p>
            {STARTER_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => openBot(prompt)}
                className="flex min-h-12 w-full items-center justify-between gap-4 rounded-[10px] bg-[#181820] px-4 py-3 text-left text-sm text-[#F5F2EB] hairline transition-colors hover:border-[#E5A93C]/50 hover:text-[#E5A93C]"
              >
                <span className="leading-snug">&ldquo;{prompt}&rdquo;</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
