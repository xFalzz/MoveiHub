import type { Metadata } from 'next';
import { ArrowLeftRight, Film, ShieldCheck, Tv } from 'lucide-react';
import { MoveiBotChatCore } from '@/features/ai-agents/MoveiBotChatCore';

export const metadata: Metadata = {
  title: 'MoveiBot Concierge Studio',
  description:
    'Consult MoveiBot for mood-based film curation, head-to-head title comparisons, spoiler-safe breakdowns, and verified regional streaming lookup.',
  alternates: { canonical: '/ai' },
};

export default function AiStudioPage() {
  return (
    <div className="min-h-screen bg-[#070709] pt-24 pb-12">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Capabilities Sidebar — Zero Engine Disclosure */}
          <aside className="space-y-6 lg:col-span-4">
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight text-[#F5F2EB] sm:text-4xl">
                MoveiBot{' '}
                <span className="font-serif italic font-normal text-[#E5A93C]">Concierge</span>
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-[#A6A29A]">
                Your dedicated film programmer for live catalog curation, directing craft comparisons, and legal streaming availability in your country.
              </p>
            </div>

            <div className="space-y-3">
              <div className="rounded-[10px] bg-[#101015] p-4 hairline">
                <p className="flex items-center gap-2 text-xs font-bold text-[#F5F2EB]">
                  <Film className="h-4 w-4 text-[#E5A93C]" aria-hidden="true" />
                  <span>Live Verified Catalog</span>
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#A6A29A]">
                  Every recommendation is verified live against the global archive and returned with interactive poster cards and trailers.
                </p>
              </div>

              <div className="rounded-[10px] bg-[#101015] p-4 hairline">
                <p className="flex items-center gap-2 text-xs font-bold text-[#F5F2EB]">
                  <Tv className="h-4 w-4 text-[#E5A93C]" aria-hidden="true" />
                  <span>Regional Watch Lookup</span>
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#A6A29A]">
                  Checks licensed streaming, rental, and purchase options across major OTT services tailored to your active region.
                </p>
              </div>

              <div className="rounded-[10px] bg-[#101015] p-4 hairline">
                <p className="flex items-center gap-2 text-xs font-bold text-[#F5F2EB]">
                  <ArrowLeftRight className="h-4 w-4 text-[#E5A93C]" aria-hidden="true" />
                  <span>Craft &amp; Mood Curation</span>
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#A6A29A]">
                  Ask by pacing, cinematography, runtime, country of origin, or compare two titles before committing to tonight&apos;s watch.
                </p>
              </div>

              <div className="rounded-[10px] bg-[#101015] p-4 hairline">
                <p className="flex items-center gap-2 text-xs font-bold text-[#F5F2EB]">
                  <ShieldCheck className="h-4 w-4 text-[#E5A93C]" aria-hidden="true" />
                  <span>Spoiler-Safe &amp; Licensed Only</span>
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#A6A29A]">
                  Protects plot endings unless you explicitly ask for spoilers, and strictly supports legal streaming platforms.
                </p>
              </div>
            </div>
          </aside>

          {/* Full-Height Concierge Workspace */}
          <div className="flex h-[76vh] min-h-[560px] flex-col overflow-hidden rounded-2xl bg-[#101015] hairline-strong lg:col-span-8">
            <MoveiBotChatCore />
          </div>
        </div>
      </div>
    </div>
  );
}
