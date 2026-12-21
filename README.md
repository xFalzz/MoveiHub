# MoveiHub

**Global Cinema Intelligence, Legal Watch Hub & Gemini AI Concierge**

MoveiHub is a production-grade Next.js App Router platform combining real-time film and television metadata, region-aware legal streaming availability (TMDB & JustWatch), multi-filter discovery, in-app official trailer screening, and a live tool-calling **MoveiBot AI Agent** powered by Google Gemini (with automatic OpenAI fallback).

---

## Key Capabilities

- **Awwwards-Grade Visual Direction ("Noir Celluloid & Projector Gold"):** Deep obsidian darkroom surfaces (`#070709`), warm editorial ivory ink (`#F5F2EB`), signature Projector Film-Gold accent (`#E5A93C`), paired with `Plus Jakarta Sans`, `Instrument Serif`, and `JetBrains Mono` (`tabular-nums`).
- **Server-First Next.js App Router Architecture:** React Server Components, ISR data caching (`next: { revalidate }`), `React.cache()` deduplication, dynamic SEO `generateMetadata()`, Schema.org JSON-LD (`Movie`, `TVSeries`), `sitemap.ts`, and `robots.ts`.
- **Multi-Page Cinema Platform:**
  - `/` — Editorial Home (5-Slide Hero Spotlight, Top 10 Ranked Rail, Mood & OTT Strip, Curated Anthology Split, Trending TV, Release Calendar, AI Showcase)
  - `/movies/[category]` & `/tv-shows/[category]` — Canonical paginated hubs (`trending`, `popular`, `top-rated`, `now-playing`, `upcoming`, `airing-today`)
  - `/discover` — URL-synced Multi-Filter Studio (Type, Multi-Genre, Decade, Min Rating, Original Language, Region-Aware OTT Provider, Sort)
  - `/movie/[id]` & `/tv/[id]` — Unified luxury detail pages with In-App Trailer Theater, Where to Watch (multi-region), Interactive TV Season & Episode Explorer, and clickable Cast
  - `/person/[id]` — Artist biography, signature works, and chronological filmography
  - `/search` + `Ctrl/Cmd+K` — Instant debounced command search and tabbed multi-type search (All, Movies, TV, People)
  - `/collections` & `/collections/[slug]` — Curated editorial film programs
  - `/watch` — 100% Legal Watch Hub (Official Trailers Theater + Regional OTT Quick-Launch)
  - `/watchlist` — Local persistent vault with status filters, Tonight's Pick roulette, Recently Viewed, and JSON export/import
  - `/ai` — Dedicated Full-Page MoveiBot Gemini AI Studio + lazy-loaded global drawer
  - `/about`, `/pro`, `/developers`, `/legal/privacy`, `/legal/terms` — Official global platform & compliance pages
- **MoveiBot v2 (Gemini AI Tool-Calling Agent):** Built with Vercel AI SDK (`ai` + `@ai-sdk/google` + `@ai-sdk/openai`), executing live TMDB catalog & watch-provider tools on the server and streaming interactive clickable movie cards directly into chat.
- **Prisma ORM Ready (`prisma/schema.prisma`):** Canonical PostgreSQL schema pre-architected for Phase 3 user accounts, cross-device Watchlist cloud sync, custom collections, spoiler-shielded reviews, release alerts, and AI usage telemetry.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Framework** | Next.js 15 (App Router, RSC, ISR, Server Redirects) |
| **Language** | TypeScript (`strict: true`) + Zod runtime validation |
| **Styling & Motion** | Tailwind CSS v4, Framer Motion, Embla Carousel, Lucide Icons |
| **AI Agents** | Vercel AI SDK (`ai`, `@ai-sdk/react`, `@ai-sdk/google`, `@ai-sdk/openai`) |
| **Database ORM** | Prisma ORM (`prisma` + `@prisma/client`, PostgreSQL) |
| **Data** | TMDB API v3 (server-only) + JustWatch regional Watch Providers |

---

## Quick Start

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `env.example` to `.env.local`:
   ```env
   TMDB_API_KEY=your_tmdb_api_key
   GOOGLE_GENERATIVE_AI_API_KEY=your_gemini_api_key
   # Optional fallback if Gemini key is not yet set:
   OPENAI_API_KEY=your_openai_api_key
   # Optional for Phase 3 cloud database activation:
   DATABASE_URL=postgresql://user:password@host:5432/moveihub
   ```

3. **Run development server:**
   ```bash
   npm run dev
   ```

4. **Verify quality gates:**
   ```bash
   npm run db:validate
   npm run typecheck
   npm run lint
   npm run build
   ```

---

## Documentation

- [docs/MOVEIHUB_MASTER_BLUEPRINT.md](docs/MOVEIHUB_MASTER_BLUEPRINT.md) — Full product vision, business monetization model, Gemini AI Agents architecture, and Post-v2.0 / Phase 3–4 roadmap.
- [docs/DESIGN_BRIEF.md](docs/DESIGN_BRIEF.md) — Signature "Noir Celluloid & Projector Gold" visual system, tokens, accessibility, and motion rules.

---

*Film metadata powered by TMDB. Streaming availability powered by JustWatch. This product uses the TMDB API but is not endorsed or certified by TMDB.*
