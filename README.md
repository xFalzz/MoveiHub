<div align="center">

# MoveiHub

### Global Cinema Intelligence, Compare Studio & Ad-Free Legal Screening Room

[![Live Production](https://img.shields.io/badge/Live_Platform-moveihub.vercel.app-E5A93C?style=for-the-badge&logo=vercel&logoColor=09090B)](https://moveihub.vercel.app)
[![Next.js 15](https://img.shields.io/badge/Next.js-15.5-070709?style=for-the-badge&logo=nextdotjs&logoColor=F5F2EB)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-101015?style=for-the-badge&logo=typescript&logoColor=E5A93C)](https://www.typescriptlang.org)
[![Prisma ORM](https://img.shields.io/badge/Prisma-PostgreSQL-101015?style=for-the-badge&logo=prisma&logoColor=F5F2EB)](https://www.prisma.io)
[![Zero-Ad Policy](https://img.shields.io/badge/Cinema_Policy-100%25_Legal_%C2%B7_Ad--Free-181820?style=for-the-badge&labelColor=E5A93C)](https://moveihub.vercel.app/legal/copyright)

[Live Platform](https://moveihub.vercel.app) · [Screening Room (90 Films)](https://moveihub.vercel.app/watch) · [Compare Studio](https://moveihub.vercel.app/compare) · [MoveiBot Concierge](https://moveihub.vercel.app/ai) · [Creator Portal](https://moveihub.vercel.app/creators)

</div>

---

![MoveiHub Editorial Home Spotlight](docs/screenshots/01-home-hero.png)

## Overview

**MoveiHub** is a production-grade, bilingual (**English & Bahasa Indonesia**) global cinema platform built on an editorial **Noir Celluloid & Projector Gold** design system. It unifies real-time film and television dossiers, head-to-head title comparison, region-aware legal streaming discovery, a **65-film 100% legal ad-free Screening Room** (44 modern titles + 21 restored classics), a **5-layer smart recommendation engine**, a **MoveiBot Cinema Concierge**, a **Filmmaker Creator Portal**, and a **Zero-Trust Admin Studio CMS** backed by PostgreSQL and Bunny Stream Adaptive HLS.

> **Editorial & Legal Commitment:** MoveiHub operates under a strict **100% legal, zero-video-ad policy**. Every full-length film in the Screening Room is sourced from verified Public Domain archives, Creative Commons open cinema (`CC0`, `CC BY`, and strictly non-commercial `CC BY-NC-SA`), official studio free releases, or direct non-exclusive independent filmmaker agreements. Zero piracy links, zero pre-roll/mid-roll/pop-up ads.

---

## Visual Product Tour

### Curated Ad-Free Screening Room (`/watch`)
90 verified legal films led by modern cinema (49 modern 2010–2025 Oscar/Goya/festival shorts, Indonesian independent cinema, contemporary sci-fi & horror, 4K open animation, documentaries, plus 41 restored zero-ad direct MP4 classics) with Taste DNA recommendations, Continue Watching, Mood presets, and a 1-click **Modern Cinema 2010+** & **Direct Ad-Free Stream** filter.

![MoveiHub Curated Screening Room](docs/screenshots/02-screening-room.png)

### Core Studio Experiences

| Screening Theater & Native Player (`/watch/[slug]`) | Cinema Compare Studio (`/compare`) |
| :---: | :---: |
| ![MoveiHub Screening Theater](docs/screenshots/03-screening-theater.png) | ![MoveiHub Compare Studio](docs/screenshots/04-compare-studio.png) |
| Custom HTML5 + `hls.js` ad-free cinema player with Cinema Mode (dim lights), Resume Watching, keyboard shortcuts, WebVTT subtitles, and Double-Feature Pairing. | Side-by-side comparison across TMDB ratings, runtime, production budget, global box office ROI, shared genre DNA, creative credits, and regional OTT providers. |

### MoveiBot Cinema Concierge (`/ai`)
Interactive festival-programmer advisor with live catalog tool-calling, direct Screening Room playback cards, regional legal streaming verification, spoiler protection, and strict input guardrails.

![MoveiHub MoveiBot Concierge](docs/screenshots/05-moveibot-concierge.png)

---

## Core Capabilities & Platform Map

| Route | Experience | Key Highlights |
| :--- | :--- | :--- |
| `/` | **Editorial Home** | 5-slide full-bleed Hero Spotlight, Ranked Top 10 rail, 65-film Screening Room band, Regional OTT & Mood launcher, Editorial Anthology, Trending TV, Release Calendar, MoveiBot Showcase |
| `/watch` | **Screening Room & Watch Hub** | **90 verified legal films** (49 Modern 2010+ + 41 Restored Classics, 43 Zero-Ad Direct MP4) across 8 strands, Continue Watching strip, Taste DNA Match, 6 Viewing Mood presets, Regional OTT directory, Official Trailers |
| `/watch/[slug]` | **Native Ad-Free Theater** | Signed stream authorization (`/api/stream/authorize`), custom `<NativeCinemaPlayer>` (`hls.js` + direct MP4 + official studio fallback), Cinema Mode, keyboard controls (`Space/K`, `J/L`, `M`, `F`), Double-Feature pairing |
| `/discover` | **Multi-Filter Discover Studio** | URL-synced real-time filtering across Movies & TV by multi-genre, era/decade, minimum score, original language, regional OTT provider, and sort order |
| `/compare` | **Cinema Compare Studio** | Head-to-head comparison of any 2 films or series with ROI multiple, shared genre DNA, cast/directors, regional streaming, and 1-click MoveiBot analysis |
| `/movies/[category]` & `/tv-shows/[category]` | **Canonical Catalog Indexes** | Paginated hubs for `trending`, `popular`, `top-rated`, `now-playing`, `upcoming`, and `airing-today` |
| `/movie/[id]`, `/tv/[id]`, `/person/[id]` | **Rich Dossiers** | In-app official trailer modal, multi-region Where to Watch, interactive TV Season & Episode explorer, clickable filmography, and direct Watch Full Film CTAs |
| `/collections` & `/collections/[slug]` | **Editorial Anthologies** | Curated cinema programs spanning Indonesian cinema, sci-fi mysteries, Korean thrillers, animation auteurs, prestige TV, and late-night horror |
| `/watchlist` | **Personal Vault & Taste DNA** | Watch status tracking (`Want to Watch`, `Watching`, `Watched`, `Favorites`), Taste DNA profile analytics, Tonight's Pick roulette, Recently Viewed, and portable JSON export/import |
| `/ai` | **MoveiBot Concierge** | Dedicated full-page studio + lazy global drawer with 6 live catalog tools, spoiler-safe mode, multi-model runtime stream failover, and prompt-injection/abuse guardrails |
| `/creators` | **Creator Distribution Portal** | Bilingual filmmaker submission portal (70/30 net share model, non-exclusive rights, mandatory rights declaration, HTTPS validation, rate-limited PostgreSQL persistence + `MH-SUB-...` receipt) |
| `/admin` | **Admin Studio CMS** | Zero-Trust authenticated workbench (`noindex`) with 1-click TMDB Auto-Fill, Bunny Stream HLS Video GUID connector, WebVTT subtitle builder, license compliance lock, and Creator Submission review queue |
| `/legal/copyright`, `/legal/privacy`, `/legal/terms` | **Governance & Compliance** | 24-hour Notice-and-Takedown SLA (UU Hak Cipta No. 28/2014 & DMCA), UU PDP & GDPR data minimization, and strict `CC BY-NC-SA` non-commercial isolation |

---

## 5-Layer Smart Recommendation Engine

1. **Layer 1 — Taste DNA Match (`lib/watch/recommendations.ts`):** Dynamically scores unwatched Screening Room films against the visitor's saved Vault ratings, era affinity, and local playback strand history.
2. **Layer 2 — Curated Double-Feature Pairing:** Every screening theater surfaces a hand-paired companion film with localized editorial rationale and a direct `/compare` link.
3. **Layer 3 — Viewing Mood & Duration Presets:** Instant 1-click presets (`Quick Watch <= 20m`, `Smart Suspense & Noir`, `Midnight Horror & Cult`, `Sci-Fi Worlds`, `Warm & Witty`, `Docs & Film Heritage`) plus `Modern Cinema 2010+` and `Direct Ad-Free Stream` toggles.
4. **Layer 4 — MoveiBot Direct Routing:** MoveiBot invokes `searchScreeningRoom` against the live merged catalog (static + Neon PostgreSQL) and renders interactive **Watch Full Film** cards directly inside chat.
5. **Layer 5 — Film of the Week:** Deterministic weekly editorial spotlight highlighting modern curated cinema with zero hydration flicker.

---

## Architecture & Directory Map

```text
MoveiHub/
├── app/
│   ├── page.tsx                         # Editorial Home (RSC + DB-merged Screening Room)
│   ├── watch/                           # 65+ Film Screening Room & SSG/Dynamic Theater
│   ├── discover/ · compare/ · search/   # Interactive cinema intelligence studios
│   ├── movies/ · tv-shows/ · movie/ · tv/ · person/ · collections/ · watchlist/
│   ├── ai/ · creators/ · admin/         # MoveiBot, Creator Portal, Zero-Trust Admin CMS
│   ├── legal/                           # Privacy, Terms, Copyright & 24h Takedown Policy
│   ├── robots.ts · sitemap.ts           # Dynamic SEO/GEO indexing (/admin disallowed)
│   └── api/
│       ├── stream/authorize/            # Signed HMAC-SHA256 playback + territory & NC gate
│       ├── creators/submit/             # Rate-limited Zod submission -> PostgreSQL
│       ├── ai/concierge/ · status/      # Guardrailed multi-model streaming concierge
│       ├── admin/                       # Zero-Trust auth, TMDB lookup, catalog & queue APIs
│       └── tmdb/                        # Server-proxied search, compare, trailer, season APIs
├── features/                            # Domain modules (watch, catalog, discovery, ai-agents, creators, admin, watchlist)
├── lib/
│   ├── watch/                           # catalog.ts, modern-catalog.ts, catalog-db.ts, signer.ts (Bunny V2), recommendations.ts, progress.ts
│   ├── admin/auth.ts                    # Allowlisted admin emails, timing-safe passcode, signed HttpOnly sessions
│   ├── ai/                              # provider.ts (multi-model failover), tools.ts, guardrails.ts, rateLimit.ts
│   ├── tmdb/                            # Server-only TMDB v3 client, types, CDN image helpers
│   ├── i18n/                            # Full EN & ID dictionaries + server cookie preference resolver
│   └── db/prisma.ts                     # Lazy singleton PrismaClient
├── components/                          # Brand wordmark, Navbar, CommandSearch, Footer, Providers, UI primitives
├── prisma/schema.prisma                 # 14-model PostgreSQL schema (OTT assets, licenses, subtitles, creators, users)
└── docs/                                # Master Blueprint, Design Brief, Streaming Roadmap (.md/.docx) & screenshots
```

### Database Schema (14 PostgreSQL Models via Prisma ORM)
`ScreeningAsset` · `RightsLicense` · `SubtitleTrack` · `PlaybackSession` · `CreatorSubmission` · `TvodTransaction` *(with unique `idempotencyKey` & integer `amountMinor`)* · `TakedownAuditLog` · `User` · `WatchlistItem` · `CustomList` · `CustomListItem` · `Review` · `ReleaseAlert` · `AiUsageLog`.

### Security & Delivery Architecture
- **Server-Only Secrets:** All TMDB, AI, Database, and Stream signing credentials stay strictly server-side (`server-only`); zero secrets exposed to client bundles.
- **Bunny Stream Path-Based Token Auth V2 (`lib/watch/signer.ts`):** Signs HLS playlists with `/bcdn_token=...&expires=...&token_path=...` directory scope so child `.ts`/`.m4s` segments inherit authorization without 403 errors.
- **Hardened HTTP Headers (`next.config.mjs`):** `poweredByHeader: false`, `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy`, and `Permissions-Policy`.
- **Direct Edge Artwork Delivery:** `images: { unoptimized: true }` routes pre-sized TMDB CDN artwork (`w185`, `w342`, `w500`, `w780`, `w1280`) directly from `image.tmdb.org` with zero proxy bottlenecks.

---

## Design System — *Noir Celluloid & Projector Gold*

| Token | Hex | Usage |
| :--- | :--- | :--- |
| **Canvas** | `#070709` | Primary obsidian darkroom canvas |
| **Surface** | `#101015` | Editorial cards, panels, and input containers (`1px` subtle hairline borders) |
| **Elevated** | `#181820` | Interactive popovers, dropdowns, and command search palette |
| **Primary Ink** | `#F5F2EB` | High-contrast warm ivory headings and primary copy |
| **Secondary Ink** | `#A6A29A` | Metadata, secondary labels, and WCAG 2.1 AA compliant captions |
| **Projector Gold** | `#E5A93C` | Primary CTA, active states, spotlight framing, and playback controls |

- **Typography:** `Plus Jakarta Sans` (UI & display) · `Instrument Serif` (editorial curator notes) · `JetBrains Mono` (`tabular-nums` for ratings, durations, years, and metrics).
- **Accessibility:** WCAG 2.1 AA contrast, `>= 44×44px` mobile touch targets, skip-to-content landmark, full keyboard navigation (`Ctrl/Cmd+K` global search, player transport hotkeys).

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Framework** | Next.js `15.5` (App Router, RSC, ISR, SSG) & React `19` |
| **Language & Validation** | TypeScript (`strict: true`) & Zod `4` |
| **Styling & Motion** | Tailwind CSS `4`, Framer Motion `15`, Embla Carousel, Lucide Icons |
| **Adaptive Video Streaming** | Native HTML5 `<video>`, `hls.js` (lazy-loaded), Bunny Stream HLS V2, Cloudflare Stream |
| **AI Concierge SDK** | Vercel AI SDK `7` (`ai`, `@ai-sdk/react`, `@ai-sdk/google`, `@ai-sdk/openai`) |
| **Database & ORM** | Prisma ORM `6.19` + PostgreSQL (Neon Serverless) |
| **Catalog Metadata** | TMDB API v3 & JustWatch regional watch providers |

---

## Local Development Setup

### 1. Clone & Install
```bash
git clone https://github.com/xFalzz/MoveiHub.git
cd MoveiHub
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env.local` and configure your keys:
```bash
cp .env.example .env.local
```

| Variable | Required | Purpose |
| :--- | :---: | :--- |
| `TMDB_API_KEY` | Yes | Server-side TMDB v3 catalog & watch-provider lookups |
| `GOOGLE_GENERATIVE_AI_API_KEY` | Recommended | Powers MoveiBot Concierge with live catalog tool-calling |
| `DATABASE_URL` | Recommended | PostgreSQL connection string (Neon / Supabase) for Admin CMS & Creator Portal |
| `STREAM_SIGNING_SECRET` | Recommended | 64-char hex secret for deterministic HMAC-SHA256 playback & session signing |
| `ADMIN_PASSCODE` | For `/admin` | Strong passphrase (12+ chars) unlocking MoveiHub Admin Studio |
| `BUNNY_STREAM_CDN_HOST` | Optional | Your Bunny Stream Pull Zone hostname (`vz-xxxxxxxx-xxx.b-cdn.net`) |
| `BUNNY_STREAM_TOKEN_KEY` | Optional | Bunny CDN Token Authentication V2 signing key (when token auth is enabled) |
| `NEXT_PUBLIC_SITE_URL` | Optional | Canonical production URL (defaults to `https://moveihub.vercel.app`) |

### 3. Sync Database & Start Dev Server
```bash
npx prisma db push
npm run dev
```

### 4. Verification Quality Gates
Before opening a PR or deploying to production, ensure all four gates pass with exit code `0`:
```bash
npm run db:validate
npm run typecheck
npm run lint
npm run build
```

---

## Progressive Web App (PWA) & Mobile Experience

- **Installable Standalone App:** Full Web App Manifest (`app/manifest.ts`) with `192x192`, `512x512`, `maskable`, and Apple Touch icons, app shortcuts, and an in-app install prompt (`beforeinstallprompt` + iOS Safari guide).
- **Offline Resilience (`public/sw.js`):** Network-first HTML navigation with graceful `/offline` fallback, Stale-While-Revalidate TMDB artwork cache, and strict bypass on `/api/*`, `/admin`, and video streams.
- **Native Mobile Dock (`MobileBottomNav`):** Safe-area-aware bottom navigation bar (`Home`, `Watch`, `Discover`, `Vault`, `MoveiBot`) engineered for `320px`-`430px` mobile screens with `>= 44x44px` tap targets.

---

## Packages & Container Registry

MoveiHub publishes three official packages automatically via GitHub Actions on every release:

| Package | Registry | Purpose |
| :--- | :--- | :--- |
| **`@xfalzz/moveihub-sdk`** | [GitHub Packages (npm)](https://github.com/xFalzz/MoveiHub/packages) | Zero-dependency ESM SDK (`MoveiHubClient`, `SwrLruCache`, `compareCinemaDossiers`, `WatchlistVault`, `scoreTasteDna`, WebVTT cue binary search, Bunny Stream Path Token V2 signer). |
| **`@xfalzz/moveihub-cli`** | [GitHub Packages (npm)](https://github.com/xFalzz/MoveiHub/packages) | Zero-dependency CLI companion (`moveihub status\|search\|watch\|catalog\|sign`) with aligned ASCII tables & JSON output. |
| **`ghcr.io/xfalzz/moveihub`** | [GitHub Container Registry](https://github.com/xFalzz/MoveiHub/packages) | Hardened multi-stage Node 22 Alpine production container image with Prisma Client & healthcheck (`Dockerfile`). |

```bash
# Install the official MoveiHub SDK & CLI from GitHub Packages
npm install @xfalzz/moveihub-sdk --registry=https://npm.pkg.github.com
npm install -g @xfalzz/moveihub-cli --registry=https://npm.pkg.github.com

# Pull and run the production Docker container
docker pull ghcr.io/xfalzz/moveihub:latest
docker compose up -d
```

---

## Polyglot Architecture & Operational Services

| Layer | Language | Location | Capabilities |
| :--- | :--- | :--- | :--- |
| **Web Platform** | TypeScript + CSS | `app/`, `features/`, `app/styles/` | Next.js App Router, RSC, Native Cinema Player, PWA, modular Noir Celluloid stylesheets |
| **Cinema Intelligence** | Python 3.12 | `services/python-intelligence/`, `tools/media_ops/` | TF-IDF/MMR Taste DNA vector engine, Subtitle Studio (VTT/SRT/ASS), Rights Compliance, ABR ladder planner, SEO/GEO auditor, 70/30 revenue ledger |
| **Edge Gateway & Signer** | Go 1.22 | `services/go-edge-gateway/`, `tools/stream-signer/` | Sharded 32-bucket rate limiter, Bunny Path Token V2 + HMAC playback tickets, geo-fence guard, HLS rewriter, Prometheus metrics (`go test -race ./...`) |
| **SDK, CLI & Audits** | JavaScript (ESM) | `packages/moveihub-sdk/`, `packages/moveihub-cli/`, `scripts/` | Public API client, SWR LRU cache, Vault store, CLI companion, catalog/PWA audits |
| **Data Warehouse & RLS** | PL/pgSQL & SQL | `prisma/sql/` | Co-watch affinity & Taste DNA SQL functions, CC BY-NC-SA triggers, atomic DMCA takedown, monthly 70/30 settlement reports, SLA views, RLS |
| **Developer Portals** | HTML + CSS + JS | `public/api-docs/`, `public/design-system/` | Live Interactive API Sandbox (`/api-docs/index.html`) & Noir Celluloid Design System Specimen (`/design-system/index.html`) |
| **DevOps Runbooks** | Bash & Docker | `scripts/ops/`, `Dockerfile`, `Makefile` | Production E2E smoke test, Neon DB deploy & backup, Bunny CDN purge, local polyglot CI |

---

## Project Documentation

- **[docs/DESIGN_BRIEF.md](docs/DESIGN_BRIEF.md)** — Complete *Noir Celluloid & Projector Gold* visual specification, spacing rhythm, and accessibility standards.
- **[docs/MOVEIHUB_STREAMING_ROADMAP.md](docs/MOVEIHUB_STREAMING_ROADMAP.md)** & **[docs/MOVEIHUB_STREAMING_ROADMAP.docx](docs/MOVEIHUB_STREAMING_ROADMAP.docx)** — Zero-Ad Native Legal Streaming architecture, licensing tiers, CDN economics, and creator revenue share blueprint.

---

<div align="center">

*Film, series, and artist metadata provided by TMDB. Regional streaming availability provided by JustWatch. MoveiHub is independently operated and is not endorsed or certified by TMDB.*

</div>
