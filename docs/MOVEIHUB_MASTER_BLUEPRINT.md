# MoveiHub — Master Product, Architecture, Gemini AI Agents & Global Business Blueprint

> **Document Purpose:** Single Source of Truth (SSOT) blueprint for upgrading **MoveiHub** from a v1.0 client-side TMDB viewer into a global-ready, multi-page cinema intelligence, legal watch-hub, and Gemini AI Agent-powered media-tech platform.
> **Baseline Status:** Local `main`, GitHub (`xfalzz/moveihub`), and Vercel Live (`moveihub.vercel.app`) are synchronized at commit `c859cd7`. Legacy Sep 2025 MoveiBot WIP files are safely archived on local branch `backup/moveibot-wip-2025` (`58af93f`).

---

## 1. Baseline Sync & Audit Summary (v1.0 Verified Findings)

### 1.1 Repository & Deployment Sync State
| Target | Branch / Source | Commit SHA | Sync Status |
| :--- | :--- | :--- | :--- |
| **GitHub** (`github.com/xfalzz/moveihub`) | `main` | `c859cd7` | Baseline canonical |
| **Vercel Production** (`moveihub.vercel.app`) | `dpl_EzV7b85JZ8rkUTZ1cFk6ve1vY7KH` | `c859cd7` | Identical to GitHub |
| **Local Workspace** (`d:\MoveiHub`) | `main` | `c859cd7` | Clean & identical (WIP backed up on `backup/moveibot-wip-2025`) |

### 1.2 Critical Bugs & Architectural Gaps in v1.0 (Must Fix in Phase 1)
1. **Dead / Non-Functional Controls:**
   - `components/Hero.jsx`: "Watch Trailer" button has no `onClick` or `href`.
   - `app/tv/[id]/page.jsx`: "Add to Watchlist" and "Share" buttons have no handlers; `app/movie/[id]/page.jsx` lacks them altogether.
2. **Broken Links & Routing Defects:**
   - `components/CarouselSlider.jsx`: "Explore All" generates `/movies/popular-movies`, `/movies/upcoming-movies`, and `/movies/similar-shows`, which fail `categoryMap` lookup and silently fall back to Popular Movies.
   - `components/Navbar.jsx`: Uses strict `pathname === link.href` (never highlights `/movies/*` or `/tv-shows/*`) and forces full page reload via `window.location.href` on search.
   - `app/movies/page.jsx` & `app/tv-shows/page.jsx`: Client-side `useEffect` redirect instead of instant server-side `redirect()`.
   - `app/movies/[category]/page.jsx`: Uses `useSearchParams()` without a `<Suspense>` boundary.
3. **Performance, Security & Media Issues:**
   - **100% Client-Side Rendering (`'use client'` + `useEffect`)** across all pages -> poor LCP, zero dynamic SEO for movie/TV detail pages, and exposed `NEXT_PUBLIC_TMDB_API_KEY` in browser network traffic.
   - Duplicate/redundant TMDB calls (`Home` + `Hero` double-fetch trending; `MovieDetail` makes 4 calls even though `getMovieDetails` already appends `videos,credits,similar`).
   - Missing placeholder assets (`/placeholder-movie.jpg`, `/placeholder-backdrop.jpg` do not exist in `public/`).
   - Risky CSS rules in `app/globals.css` (`[class*="__next"] { display: none !important; }` and `img { image-rendering: crisp-edges; }`).
   - Hardcoded `IMDb` label in `Hero.jsx` for TMDB scores, hardcoded `© 2024` footer only on Home, and `OPENAI_API_KEY` lacks rate-limiting on `/api/chatbot`.

---

## 2. Product Vision: Global-Ready Multi-Page Cinema Platform

MoveiHub is positioned as an **AI-Native Global Cinema Intelligence & Legal Watch Hub**: combining deep film/TV metadata, region-aware legal streaming availability, curated editorial discovery, social watchlists, and multimodal Gemini AI Agents.

### 2.1 Multi-Page Information Architecture (Official Platform Sitemap)

```text
moveihub.vercel.app (future: moveihub.com)
├── /                       # Editorial Home: Hero Spotlight, Top 10, Trending TV, Mood Chips, Release Calendar
├── /discover               # Advanced Multi-Filter Discovery (Genre, Year, Rating, Language, OTT Provider, Sort)
├── /movies                 # Movies Hub (tabs: Trending, Now Playing, Popular, Top Rated, Upcoming)
├── /movies/[category]      # Canonical category pages with server-rendered pagination & filters
├── /tv-shows               # TV Shows Hub (tabs: Trending, Airing Today, Popular, Top Rated)
├── /tv-shows/[category]    # Canonical TV category pages
├── /movie/[id]             # Unified Movie Detail (Trailer Modal, Where to Watch, Cast, Crew, Reviews, Similar)
├── /tv/[id]                # Unified TV Detail (+ Interactive Season & Episode Explorer)
├── /person/[id]            # Actor / Director / Crew Profile (Bio, Known For, Full Filmography)
├── /search                 # Full Multi-Type Search (All, Movies, TV, People) + Pagination + Cmd+K Palette
├── /collections            # Curated Editorial Lists & Franchises (e.g., Studio Ghibli, Nolan, A24, Best of ID)
├── /collections/[slug]     # Dedicated Collection / Franchise Page
├── /watch                  # Legal Watch Hub: Trailers, Featurettes, & Legal Indie/Public-Domain Showcase
├── /watchlist              # Personal Watchlist, Favorites, Watched Log & Taste Stats
├── /ai                     # Dedicated Full-Page MoveiBot AI Concierge Workspace (+ global floating drawer)
├── /about                  # Brand Mission, Data Attribution (TMDB/JustWatch), Press Kit
├── /pro                    # MoveiHub Pro Membership Overview (Monetization Tier)
├── /developers             # Future B2B Discovery & AI Recommendation API Portal (Post-v2.0)
└── /legal/                 # /legal/privacy (UU PDP + GDPR) & /legal/terms
```

### 2.2 Legal & Global "Information + Watch" Architecture
To protect global business viability (Vercel hosting, payment processors, advertisers, investors, and app store eligibility), MoveiHub **never** embeds unlicensed piracy streams. Instead, it delivers a complete legal watching ecosystem modeled on global leaders (JustWatch, Letterboxd, Plex, MUBI):

1. **In-App Official Video Theater:** Zero-redirect YouTube (`youtube-nocookie.com`) & Vimeo modal player for Official Trailers, Teasers, Clips, Featurettes, and Behind-the-Scenes reels.
2. **Region-Aware "Where to Watch" Deep-Link Hub:** Powered by TMDB Watch Providers (JustWatch data) across `ID`, `US`, `GB`, `JP`, `KR`, and 50+ countries—showing exact **Stream** (Netflix, Disney+, Prime Video, Vidio, Apple TV+, Max), **Rent**, and **Buy** availability with one-click deep links.
3. **Legal On-Platform Full Streaming ("MoveiHub Indie & Classics"):** Phase 3/4 HLS video player (Cloudflare Stream / Mux) hosting legally licensed indie short films, festival showcases, and restored Public Domain cinema.
4. **Companion Watch Mode:** Spoiler-safe scene discussion, episode recaps, and live AI companion designed to run side-by-side while users watch on their OTT app.

---

## 3. Global Tech-Business Prospect & Monetization Blueprint

| Revenue Pillar | Mechanism | Target Phase | Scalability |
| :--- | :--- | :--- | :--- |
| **1. OTT Affiliate Commerce** | Deep links to Apple TV, Amazon Prime Video, Google TV, and regional streaming signups/rentals via affiliate tracking IDs. | Phase 2 / 3 | Immediate passive revenue per click/conversion |
| **2. MoveiHub Pro (Freemium SaaS)** | Monthly/annual subscription: unlimited Gemini AI Concierge & Vision search, cross-device cloud sync, unlimited custom lists, instant OTT availability alerts, Taste DNA Wrapped, ad-free UI. | Phase 3 / 4 | High-margin recurring SaaS revenue (Stripe Global + Midtrans/Xendit ID) |
| **3. Native Editorial Sponsorships** | Branded spotlight slots for new theatrical releases, film festivals, and OTT originals (clean editorial cards, never pop-up malware ads). | Phase 3 / 4 | High CPM cinema audience |
| **4. B2B Cinema AI & Widget API** | White-label AI movie concierge widget & discovery API for local cinema chains, telcos, and smart-TV portals. | Post-v2.0 (v3.0) | Enterprise recurring contracts |

### Global Readiness Pillars
- **Localization (i18n) & Region Switching:** Built-in English (`en`) and Indonesian (`id`) from Phase 2, structured with `next-intl` so Japanese, Korean, Spanish, and Arabic (RTL) can be added cleanly. Separate **UI Language** from **Streaming Region (`ID`, `US`, `JP`, etc.)**.
- **Privacy & Legal Compliance:** Compliant with **UU No. 27/2022 (UU PDP Indonesia)** and **GDPR**—minimal PII, explicit cookie/analytics consent, clear data export & account deletion.
- **SEO & Organic Acquisition Engine:** Programmatic SSR/ISR pages for hundreds of thousands of movies, TV shows, people, and curated collections with dynamic OpenGraph cards and `Schema.org` JSON-LD (`Movie`, `TVSeries`, `Person`, `BreadcrumbList`).

---

## 4. Gemini AI Agents Integration Architecture (via API Key)

### 4.1 Can MoveiHub Integrate with Gemini AI Agents via API Key?
**Yes — 100% supported and architecturally ideal for MoveiHub.**

Two clean integration modes (both supported seamlessly through the **Vercel AI SDK `ai`**):
1. **Direct Google Gemini API Key (`GOOGLE_GENERATIVE_AI_API_KEY`):** Using `@ai-sdk/google` (or official `@google/genai` SDK) on Next.js server Route Handlers. Great for direct Google AI Studio billing, free-tier prototyping, and Gemini-native features (Google Search grounding, Vision, Audio/Live).
2. **Vercel AI Gateway (`AI_GATEWAY_API_KEY` or Vercel OIDC):** Unified routing using model strings like `"google/gemini-2.5-flash"` or `"google/gemini-3-flash"` with automatic provider failover, spend caps, and observability—allowing MoveiHub to use Gemini as primary and fall back cleanly if needed.

### 4.2 Recommended Model Routing Strategy (Verified Gateway Model Catalog)
| Workload | Recommended Gemini Model | Why |
| :--- | :--- | :--- |
| **Real-time MoveiBot Chat & Tool Calling** | `google/gemini-2.5-flash` or `google/gemini-3-flash` | Ultra-low latency TTFT, strong structured tool calling, cost-efficient at scale |
| **Deep Film Analysis, Franchise Recaps & Complex Taste Reasoning** | `google/gemini-2.5-pro` or `google/gemini-3.1-pro-preview` | Deep reasoning over multi-season plots, themes, cinematography, and complex preferences |
| **Fast Classification, Tagging & Autocomplete Intent** | `google/gemini-2.5-flash-lite` or `google/gemini-3.1-flash-lite` | Sub-second cost-minimal routing for query intent extraction |
| **Semantic Movie Search & Taste Similarity** | `google/gemini-embedding-001` | Vector embeddings for natural-language vibe search (*"rainy neon Tokyo loneliness sci-fi"*) |
| **Multimodal Poster/Scene Vision & Voice** | `google/gemini-2.5-flash` (Vision) / `google/gemini-live-1` (Voice) | Native image/video frame recognition & low-latency conversational voice |

### 4.3 Six High-Impact Gemini AI Agents for MoveiHub

1. **MoveiBot Concierge Agent (`ToolLoopAgent` — Phase 2):**
   - Replaces the static v1.0 chatbot with a real server-side tool-calling agent connected to TMDB:
     - `searchTitles(query, type)`
     - `discoverTitles({ genres, yearRange, minRating, language, watchProvider, region })`
     - `getTitleDetails(id, type)`
     - `getWatchProviders(id, type, region)`
     - `getPersonFilmography(name)`
   - Streams both conversational reasoning AND **structured interactive UI movie cards** (poster, rating, Watch Providers badge, one-click *Watch Trailer* and *Add to Watchlist*).
2. **Context-Aware Spoiler-Safe Companion Agent (Phase 2):**
   - Reads the active route (`/movie/[id]` or `/tv/[id]`) automatically.
   - Offers contextual actions: *"Summarize without spoilers"*, *"Explain the ending (confirm spoiler)"*, *"Recap Seasons 1–2 before Season 3"*, and *"Find similar movies with a happier tone"*.
3. **Movie Night Group Matcher Agent (Phase 3):**
   - Users enter 2–5 people's moods/favorite titles/available OTT subscriptions -> Gemini reasons across overlapping themes, calls TMDB Discover, and proposes 3 consensus picks with a short explanation of why everyone will enjoy each pick.
4. **Taste DNA & Personal Curator Agent (Phase 3):**
   - Analyzes a user's Watchlist, Watched log, and ratings to generate a visual **Cinema Taste Profile** (top eras, directors, pacing preference, hidden gem score) and weekly personalized picks.
5. **Multimodal "Snap & Find" Vision Agent (Post-v2.0 / Phase 4):**
   - Users upload a still frame, poster photo, or short clip -> Gemini Vision identifies the likely film/series/actor, verifies against TMDB via tool calling, and opens the exact MoveiHub detail & Watch Provider links.
6. **Scheduled Editorial & Alert Agents (Post-v2.0 / Phase 4 via Vercel Schedules):**
   - Automated background workflows that monitor Watch Provider changes (e.g., *"Dune: Part Two just arrived on Netflix Indonesia"*) and generate localized weekly release digests for subscribed users.

### 4.4 Mandatory Production AI Guardrails
- **Server-Only Keys:** Never expose `GOOGLE_GENERATIVE_AI_API_KEY` or `TMDB_API_KEY` to client bundles.
- **Abuse & Cost Control:** Enforce Zod input limits (`max 1,000 chars`, capped conversation window), per-IP / per-user sliding-window rate limiting (Upstash Redis), and hard token/step limits (`stopWhen: stepCountIs(5)`).
- **Prompt Injection Defense:** Wrap all external TMDB descriptions, user reviews, and tool outputs as untrusted data; strictly forbid the agent from inventing movie facts, ratings, or fake streaming links.
- **Graceful Degradation:** If Gemini quota is exceeded or network fails, degrade gracefully to direct TMDB search results with a clear retry action.

---

## 5. Technical & Full-Stack Architecture (Ready to Build)

### 5.1 Core Technology Stack
| Layer | Current (v1.0) | Target Architecture (v2.0 -> v3.0) |
| :--- | :--- | :--- |
| **Framework** | Next.js 15.3.4 (JS, 100% Client) | Next.js 15+ App Router, **TypeScript (`strict`)**, Server Components, ISR, Streaming `<Suspense>` |
| **Styling & UI** | Tailwind CSS v4 + raw inline styles | Tailwind CSS v4 semantic tokens (`DESIGN_BRIEF.md`), Embla Carousel, Radix/accessible primitives, `next/image` |
| **Data & Validation** | Axios (client-side) | Server-only native `fetch` with ISR (`revalidate`), `React.cache()`, **Zod** schemas |
| **AI Agents** | Raw `fetch` to OpenAI `gpt-3.5-turbo` | **Vercel AI SDK (`ai` + `@ai-sdk/react` + `@ai-sdk/google` / AI Gateway)**, `ToolLoopAgent`, streaming UI parts |
| **Database & ORM (Phase 3+ / Ready Now)** | None | **Prisma ORM (`prisma` + `@prisma/client`)** with PostgreSQL / Prisma Postgres (`prisma/schema.prisma`) + `pgvector` for Phase 4 semantic search |
| **Caching & Rate Limit** | None | Next.js Data Cache + **Upstash Redis** (rate limit + hot TMDB cache) |
| **Testing & QA** | None | `tsc --noEmit`, ESLint, **Vitest** (unit/API), **Playwright** (E2E critical flows) |

### 5.2 Modular Domain-Driven Folder Structure
```text
d:\MoveiHub\
├── app/
│   ├── layout.tsx                  # Global Shell (Navbar, CommandSearch, Footer, Lazy MoveiBot, Theme/Locale)
│   ├── page.tsx                    # RSC Editorial Home with <Suspense> rails
│   ├── loading.tsx / error.tsx / not-found.tsx
│   ├── robots.ts / sitemap.ts
│   ├── discover/page.tsx           # Multi-filter Discovery (URL searchParams driven)
│   ├── movies/[[...category]]/     # Movies Hub + Categories
│   ├── tv-shows/[[...category]]/   # TV Shows Hub + Categories
│   ├── movie/[id]/page.tsx         # RSC Detail + generateMetadata + JSON-LD
│   ├── tv/[id]/page.tsx            # RSC Detail + Season/Episode Explorer
│   ├── person/[id]/page.tsx        # Actor/Director Filmography
│   ├── search/page.tsx             # Tabbed Search (All/Movies/TV/People) + Pagination
│   ├── collections/                # Curated Lists & Franchises
│   ├── watch/page.tsx              # Legal Trailers & Indie Showcase
│   ├── watchlist/page.tsx          # Local -> Cloud Synced Watchlist
│   ├── ai/page.tsx                 # Full-screen MoveiBot Concierge Workspace
│   ├── about/ & pro/ & legal/      # Official Brand, Pricing & Compliance Pages
│   └── api/
│       ├── tmdb/[...path]/route.ts # Allowlisted, cached TMDB proxy for client interactions
│       ├── ai/concierge/route.ts   # Gemini ToolLoopAgent streaming endpoint + Zod + rate limit
│       └── ai/vision/route.ts      # Phase 4: Gemini Vision "Snap & Find" endpoint
├── features/
│   ├── catalog/                    # Movie/TV cards, Hero Spotlight, Rails, Trailer Modal, Watch Providers
│   ├── discovery/                  # Filter bar, URL state sync, Genre/Region maps
│   ├── person/                     # Cast/Crew profile & filmography components
│   ├── watchlist/                  # Versioned localStorage store + Phase 3 Supabase sync adapter
│   └── ai-agents/                  # MoveiBot UI drawer, Tool definitions, Interactive Chat Cards
├── lib/
│   ├── env.ts                      # Zod-validated server/client env loader
│   ├── tmdb/                       # Server-only typed TMDB client (fetch + ISR + React.cache)
│   ├── ai/                         # Gemini provider/gateway config, agent prompts, rate limiter
│   └── i18n/                       # EN/ID dictionaries & region config
├── components/ui/                  # Accessible primitives (Modal, Tabs, Skeleton, Badge, Toast)
└── docs/
    ├── MOVEIHUB_MASTER_BLUEPRINT.md
    └── DESIGN_BRIEF.md
```

### 5.3 Database Schema Blueprint (`prisma/schema.prisma` — Prisma ORM + PostgreSQL)
MoveiHub uses **Prisma ORM** (`prisma/schema.prisma`) as its canonical type-safe database layer, ready to connect to Prisma Postgres, Neon, or any managed PostgreSQL instance via `DATABASE_URL`:
- `User` (`id`, `email`, `username`, `displayName`, `avatarUrl`, `preferredRegion`, `preferredLocale`, `planTier`, `createdAt`, `updatedAt`)
- `WatchlistItem` (`id`, `userId`, `tmdbId`, `mediaType`, `status` [`WANT_TO_WATCH` | `WATCHING` | `WATCHED`], `personalRating`, `notes`, `updatedAt`, `@@unique([userId, tmdbId, mediaType])`)
- `CustomList` (`id`, `userId`, `slug`, `title`, `description`, `isPublic`, `createdAt`) & `CustomListItem`
- `Review` (`id`, `userId`, `tmdbId`, `mediaType`, `rating`, `body`, `containsSpoilers`, `createdAt`)
- `ReleaseAlert` (`id`, `userId`, `tmdbId`, `mediaType`, `region`, `targetProviderId`, `notifiedAt`)
- `AiUsageLog` (`id`, `userId`, `agentType`, `modelId`, `tokensIn`, `tokensOut`, `createdAt`)

---

## 6. Complete Phased Implementation Roadmap (Phase 0 -> Post-v2.0 & Phase 3+)

### Phase 0 — Baseline Sync & Repo Hygiene (`COMPLETED` for Git Sync)
- [x] Archive Sep 2025 MoveiBot WIP safely to `backup/moveibot-wip-2025` (`58af93f`).
- [x] Synchronize local `main` to `c859cd7` (100% identical to GitHub & Vercel live).
- [x] Author `docs/MOVEIHUB_MASTER_BLUEPRINT.md` and `docs/DESIGN_BRIEF.md`.
- [ ] Optional: Link local workspace via `vercel link`, remove empty `styles/globals.css`, and initialize TypeScript (`tsconfig.json`) + `AGENTS.md`.

### Phase 1 (v1.5) — Foundation, Bug Fixes, Security & RSC Migration
- Migrate `Home`, `Movies`, `TV Shows`, `Movie Detail`, `TV Detail`, and `Search` to **React Server Components** with ISR caching & `React.cache()`.
- Move TMDB API key to server-only `TMDB_API_KEY` + create cached internal `/api/tmdb/*` route for client search/filters.
- Configure `next/image` (`image.tmdb.org` remotePatterns) and create proper fallback SVG/blur placeholders.
- Fix all verified v1.0 bugs: dead Hero/TV buttons, broken `CarouselSlider` Explore links, Navbar active state & `router.push`, server redirects, `app/globals.css` unsafe selectors, and TMDB score labeling.
- Add `loading.tsx`, `error.tsx`, `not-found.tsx`, `generateMetadata()`, JSON-LD, `sitemap.ts`, and `robots.ts`.

### Phase 2 (v2.0) — Signature UI/UX, Multi-Page Discovery, Legal Watch Hub & Gemini MoveiBot v2
- Implement the **"Obsidian Cinema Editorial"** Design System (`docs/DESIGN_BRIEF.md`) across all pages with strict WCAG 2.1 AA & `44x44px` mobile ergonomics.
- Build **Hero Spotlight Carousel** (with pause control) + **In-App YouTube Trailer Modal**.
- Unify `/movie/[id]` & `/tv/[id]` with **Where to Watch (Region-Aware Watch Providers)**, **Season/Episode Explorer**, and clickable cast linking to new **`/person/[id]`** pages.
- Launch **`/discover`** (multi-filter URL-synced discovery), **`Cmd+K` Live Search Palette**, tabbed **`/search`** (incl. People + Pagination), **`/collections`**, **`/watchlist`** (versioned `localStorage`), and official **`/about`**, **`/pro`**, **`/legal/*`** pages.
- Launch **MoveiBot v2 powered by Gemini AI (`ai` + `@ai-sdk/google` / AI Gateway)** with real TMDB Tool Calling, streaming interactive movie cards, page context-awareness, Zod validation, and rate limiting.
- Launch **EN/ID Language Toggle** + **Streaming Region Selector (`ID`/`US`/`GB`/`JP`/`KR`)**.

### Phase 3 (v2.5) — Post-v2.0 Enhancements: Accounts, Prisma Cloud Sync, Social & Intelligent Curation
- **Authentication & Prisma Cloud Sync (Better Auth / NextAuth + Prisma ORM + PostgreSQL):** Migrate local Watchlist seamlessly on sign-in, enable public shareable profiles & custom lists.
- **Community Micro-Reviews & Ratings:** Spoiler-shielded reviews with helpful votes and moderation guardrails.
- **Gemini Taste DNA & Movie Night Group Matcher:** Personal cinema analytics + multi-user group movie picker.
- **Streaming & Release Alerts (Vercel Schedules):** Notify users when a waitlisted film lands on their subscribed OTT platform or hits theaters.
- **PWA & Observability:** Installable mobile web app, Vercel Web Analytics / Custom Metrics, and Playwright E2E CI pipeline via GitHub Actions.

### Phase 4 (v3.0) — Global Media-Tech Scale & Commercialization
- **Multimodal Gemini Vision ("Snap & Find") & Voice Companion:** Identify movies from screenshots/posters and support hands-free voice discovery (`gemini-live-1`).
- **Hybrid Semantic Vibe Search (`pgvector` + `gemini-embedding-001`):** Search by mood, aesthetic, plot vibe, or cinematography style.
- **Legal Indie Cinema & Public Domain Showcase (`/watch`):** Dedicated HLS video player for licensed indie shorts & classic films.
- **Monetization Activation:** MoveiHub Pro subscriptions (Stripe + Midtrans/Xendit), OTT affiliate links, native studio spotlight slots, and the `/developers` B2B Recommendation API portal.

---

## 7. Universal Definition of Done (Release Gate)
Every phase ships only after passing:
1. `tsc --noEmit` (zero type errors), `npm run lint` (zero errors), `npm run build` (clean production build).
2. Automated unit/API tests (Vitest) + critical user journey E2E checks (Playwright).
3. Responsive verification (`375px`, `768px`, `1280px`, `1440px`), keyboard-only navigation (`Tab`/`Enter`/`Escape`), WCAG 2.1 AA contrast check, and 5-state coverage (`default`, `loading`, `empty`, `error`, `success`).
4. Zero exposed server secrets (`TMDB_API_KEY`, `GOOGLE_GENERATIVE_AI_API_KEY`, `OPENAI_API_KEY`) in client bundles or VCS.
