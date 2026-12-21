'use client';

import Link from 'next/link';
import { ArrowRight, MessageSquareText, Sparkles } from 'lucide-react';
import { usePreferences } from '@/components/providers/PreferencesProvider';
import { useMoveiBot } from '@/features/ai-agents/MoveiBotContext';

const STARTER_PROMPTS = [
  'Recommend 4 mind-bending sci-fi films rated above 7.8',
  'Film horor atau thriller Indonesia terbaik yang wajib ditonton',
  'Where can I stream Dune: Part Two legally right now?',
  'Pick a cozy under-2-hour movie for a rainy night',
];

export function AiShowcaseBand() {
  const { dict } = usePreferences();
  const { openBot } = useMoveiBot();

  return (
    <section
      aria-label="MoveiBot Gemini AI Concierge"
      className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10"
    >
      <div className="relative overflow-hidden rounded-2xl bg-[#101015] p-6 hairline-gold sm:p-10 lg:p-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#E5A93C]/10 blur-3xl"
        />

        <div className="relative grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <p className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.22em] text-[#E5A93C]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{dict.home.aiBandEyebrow}</span>
            </p>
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
                className="inline-flex min-h-12 items-center gap-2 rounded-lg bg-[#E5A93C] px-6 text-sm font-bold text-[#09090B] transition-colors hover:bg-[#F2BE5C]"
              >
                <MessageSquareText className="h-4 w-4" aria-hidden="true" />
                <span>Ask MoveiBot Now</span>
              </button>
              <Link
                href="/ai"
                className="inline-flex min-h-12 items-center gap-2 rounded-lg border border-white/15 px-5 text-sm font-semibold text-[#F5F2EB] transition-colors hover:border-[#E5A93C]/50 hover:text-[#E5A93C]"
              >
                <span>{dict.home.aiBandCta}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Interactive Click-to-Ask Prompt Deck */}
          <div className="space-y-2.5 lg:col-span-6">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#A6A29A]">
              Try a Live Tool-Calling Prompt
            </p>
            {STARTER_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => openBot(prompt)}
                className="group flex w-full items-center justify-between gap-4 rounded-xl bg-[#181820] px-4 py-3.5 text-left text-sm text-[#F5F2EB] transition-all hairline hover:border-[#E5A93C]/50 hover:bg-[#1E1E28]"
              >
                <span className="leading-snug">&ldquo;{prompt}&rdquo;</span>
                <ArrowRight className="h-4 w-4 shrink-0 text-[#726F69] transition-transform group-hover:translate-x-1 group-hover:text-[#E5A93C]" aria-hidden="true" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
