import type { Metadata } from 'next';
import Link from 'next/link';
import { Code2, Cpu, Database, Lock } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Developers & AI Architecture — MoveiHub',
  description:
    'Explore MoveiHub API contracts, Gemini ToolLoopAgent architecture, Prisma ORM schema, and upcoming B2B cinema recommendation SDK.',
};

export default function DevelopersPage() {
  return (
    <div className="min-h-screen bg-[#070709] pt-28 pb-16">
      <div className="mx-auto max-w-5xl space-y-12 px-4 sm:px-6 lg:px-10">
        <header className="border-b border-white/[0.08] pb-8">
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#E5A93C]">
            Platform Engineering &amp; B2B Vision
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#F5F2EB] sm:text-5xl">
            MoveiHub Developers
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#A6A29A] sm:text-base">
            Technical overview of MoveiHub&apos;s server-first Next.js App Router architecture, Gemini AI Tool-Calling Concierge, Prisma PostgreSQL data layer, and planned B2B Cinema Discovery endpoints.
          </p>
        </header>

        <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-2xl bg-[#101015] p-6 hairline">
            <Cpu className="h-5 w-5 text-[#E5A93C]" aria-hidden="true" />
            <h2 className="mt-3 text-lg font-bold text-[#F5F2EB]">Gemini Tool-Calling Agent</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#A6A29A]">
              Built on Vercel AI SDK with <code className="font-mono text-xs text-[#E5A93C]">@ai-sdk/google</code> (and OpenAI failover). The server agent executes live TMDB catalog tools and streams structured UI movie parts directly to clients.
            </p>
          </div>

          <div className="rounded-2xl bg-[#101015] p-6 hairline">
            <Database className="h-5 w-5 text-[#E5A93C]" aria-hidden="true" />
            <h2 className="mt-3 text-lg font-bold text-[#F5F2EB]">Prisma ORM Data Layer</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#A6A29A]">
              Canonical PostgreSQL models in <code className="font-mono text-xs text-[#E5A93C]">prisma/schema.prisma</code> covering Users, WatchlistItems, CustomLists, Reviews, ReleaseAlerts, and AiUsageLogs.
            </p>
          </div>

          <div className="rounded-2xl bg-[#101015] p-6 hairline">
            <Lock className="h-5 w-5 text-[#E5A93C]" aria-hidden="true" />
            <h2 className="mt-3 text-lg font-bold text-[#F5F2EB]">Zero-Exposure API Proxy</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#A6A29A]">
              All TMDB and Gemini credentials remain strictly server-only. Client features communicate through Zod-validated, HTTP-cached internal Route Handlers with sliding-window rate limits.
            </p>
          </div>

          <div className="rounded-2xl bg-[#101015] p-6 hairline">
            <Code2 className="h-5 w-5 text-[#E5A93C]" aria-hidden="true" />
            <h2 className="mt-3 text-lg font-bold text-[#F5F2EB]">B2B Cinema Widget (Phase 4)</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#A6A29A]">
              Planned white-label AI recommendation API and embeddable Where-to-Watch widget for independent cinema chains, streaming portals, and telco entertainment hubs.
            </p>
          </div>
        </section>

        <section className="rounded-2xl bg-[#101015] p-6 hairline">
          <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-[#E5A93C]">
            Active Internal Route Contracts
          </h2>
          <div className="mt-4 space-y-2 font-mono text-xs text-[#D4D0C8]">
            <div className="flex flex-wrap items-center gap-3 rounded-lg bg-[#070709] px-4 py-3 hairline">
              <span className="rounded bg-[#10B981]/20 px-2 py-0.5 text-[#10B981]">GET</span>
              <span>/api/tmdb/search?q=&lt;query&gt;</span>
              <span className="ml-auto text-[#726F69]">Zod-validated live multi-search</span>
            </div>
            <div className="flex flex-wrap items-center gap-3 rounded-lg bg-[#070709] px-4 py-3 hairline">
              <span className="rounded bg-[#10B981]/20 px-2 py-0.5 text-[#10B981]">GET</span>
              <span>/api/tmdb/trailer?id=&lt;id&gt;&amp;type=movie|tv</span>
              <span className="ml-auto text-[#726F69]">Official YouTube video keys</span>
            </div>
            <div className="flex flex-wrap items-center gap-3 rounded-lg bg-[#070709] px-4 py-3 hairline">
              <span className="rounded bg-[#10B981]/20 px-2 py-0.5 text-[#10B981]">GET</span>
              <span>/api/tmdb/season?tvId=&lt;id&gt;&amp;season=&lt;n&gt;</span>
              <span className="ml-auto text-[#726F69]">TV season episode catalog</span>
            </div>
            <div className="flex flex-wrap items-center gap-3 rounded-lg bg-[#070709] px-4 py-3 hairline">
              <span className="rounded bg-[#E5A93C]/20 px-2 py-0.5 text-[#E5A93C]">POST</span>
              <span>/api/ai/concierge</span>
              <span className="ml-auto text-[#726F69]">Streaming Gemini Tool-Calling Agent</span>
            </div>
          </div>

          <div className="mt-6">
            <Link
              href="/ai"
              className="inline-flex min-h-11 items-center rounded-lg bg-[#E5A93C] px-5 text-xs font-bold text-[#09090B]"
            >
              Test Live AI Concierge
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
