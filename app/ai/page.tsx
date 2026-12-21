import type { Metadata } from 'next';
import { Cpu, Film, ShieldCheck, Tv } from 'lucide-react';
import { MoveiBotChatCore } from '@/features/ai-agents/MoveiBotChatCore';

export const metadata: Metadata = {
  title: 'MoveiBot AI Studio — Gemini Cinema Concierge',
  description:
    'Chat with MoveiBot powered by Gemini AI and real-time TMDB tool calling for curated movie recommendations and legal streaming lookup.',
};

export default function AiStudioPage() {
  return (
    <div className="min-h-screen bg-[#070709] pt-24 pb-12">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Capabilities Sidebar */}
          <aside className="space-y-6 lg:col-span-4">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#E5A93C]">
                MoveiBot Studio v2
              </p>
              <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#F5F2EB] sm:text-4xl">
                Gemini Cinema{' '}
                <span className="font-serif italic font-normal text-[#E5A93C]">Concierge</span>
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-[#A6A29A]">
                Real-time server-side TMDB tool calling paired with streaming conversational intelligence. Every recommendation renders verified posters, trailers, and watchlist actions.
              </p>
            </div>

            <div className="space-y-3">
              <div className="rounded-xl bg-[#101015] p-4 hairline">
                <p className="flex items-center gap-2 text-xs font-bold text-[#F5F2EB]">
                  <Film className="h-4 w-4 text-[#E5A93C]" aria-hidden="true" />
                  <span>Live Catalog Tools</span>
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#A6A29A]">
                  Executes real TMDB Search, Discover, Trending, and Title Dossier queries instead of guessing from stale text.
                </p>
              </div>

              <div className="rounded-xl bg-[#101015] p-4 hairline">
                <p className="flex items-center gap-2 text-xs font-bold text-[#F5F2EB]">
                  <Tv className="h-4 w-4 text-[#E5A93C]" aria-hidden="true" />
                  <span>Regional Legal Watch Lookup</span>
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#A6A29A]">
                  Checks Netflix, Disney+, Prime Video, Vidio, and Apple TV+ availability for your selected country.
                </p>
              </div>

              <div className="rounded-xl bg-[#101015] p-4 hairline">
                <p className="flex items-center gap-2 text-xs font-bold text-[#F5F2EB]">
                  <Cpu className="h-4 w-4 text-[#E5A93C]" aria-hidden="true" />
                  <span>Gemini API Ready</span>
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#A6A29A]">
                  Uses <code className="font-mono text-[11px] text-[#E5A93C]">GOOGLE_GENERATIVE_AI_API_KEY</code> (<code className="font-mono text-[11px]">gemini-2.5-flash</code>) with automatic fallback when configured.
                </p>
              </div>

              <div className="rounded-xl bg-[#101015] p-4 hairline">
                <p className="flex items-center gap-2 text-xs font-bold text-[#F5F2EB]">
                  <ShieldCheck className="h-4 w-4 text-[#E5A93C]" aria-hidden="true" />
                  <span>Spoiler-Safe by Default</span>
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#A6A29A]">
                  Never spoils endings unless you explicitly ask for a plot breakdown or ending explanation.
                </p>
              </div>
            </div>
          </aside>

          {/* Right Full-Height Interactive Studio */}
          <div className="flex h-[76vh] min-h-[560px] flex-col overflow-hidden rounded-2xl bg-[#101015] hairline-strong lg:col-span-8">
            <MoveiBotChatCore />
          </div>
        </div>
      </div>
    </div>
  );
}
