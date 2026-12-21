# MoveiHub — Repository Engineering Instructions (`AGENTS.md`)

## 1. System Snapshot
- **Product:** MoveiHub — Global Cinema Intelligence, Legal Watch Hub & Gemini AI Concierge.
- **Stack:** Next.js 15 (App Router, RSC, ISR), React 19, TypeScript (`strict`), Tailwind CSS v4, Framer Motion, Embla Carousel, Zod, Vercel AI SDK (`ai` + `@ai-sdk/google` + `@ai-sdk/openai`), Prisma ORM (PostgreSQL).
- **Deployment:** Vercel Production (`moveihub.vercel.app`) auto-deployed from GitHub `main`.

## 2. Verified Command Table
| Task | Command | Notes |
| :--- | :--- | :--- |
| Install | `npm install` | Standard npm lockfile |
| Dev Server | `npm run dev` | Requires `TMDB_API_KEY` (or `NEXT_PUBLIC_TMDB_API_KEY`) in `.env.local` |
| Typecheck | `npm run typecheck` | Runs `tsc --noEmit` |
| Lint | `npm run lint` | Runs `next lint` |
| Prisma Schema Validate | `npm run db:validate` | Validates `prisma/schema.prisma` |
| Prisma Client Generate | `npm run db:generate` | Generates typed `@prisma/client` |
| Production Build | `npm run build` | Runs `prisma generate && next build` |

## 3. Architecture & Ownership Map
- `app/` — Next.js App Router pages (Server Components by default), SEO routes (`sitemap.ts`, `robots.ts`), error/loading boundaries, and internal Route Handlers (`app/api/tmdb/*`, `app/api/ai/*`).
- `features/` — Cohesive domain modules (`catalog/`, `discovery/`, `watch/`, `watchlist/`, `ai-agents/`).
- `lib/` — Server-only infrastructure (`env.ts`, `tmdb/client.ts`, `ai/provider.ts`, `ai/tools.ts`, `ai/rateLimit.ts`, `db/prisma.ts`, `i18n/`).
- `components/` — Shared layout shell (`Navbar`, `CommandSearch`, `Footer`), providers, and UI primitives (`PaginationBar`, `ToastViewport`).
- `prisma/` — Canonical PostgreSQL schema (`prisma/schema.prisma`).
- `docs/` — Product & design source-of-truth (`MOVEIHUB_MASTER_BLUEPRINT.md`, `DESIGN_BRIEF.md`).
- **Never hand-edit:** `.next/`, `node_modules/`.

## 4. Non-Negotiable Domain & Security Invariants
- **Server-Only Secrets:** Never import `lib/tmdb/client.ts`, `lib/env.ts`, `lib/ai/*`, or `lib/db/prisma.ts` in Client Components. All browser data lookups go through Zod-validated Route Handlers (`/api/tmdb/*`, `/api/ai/*`).
- **Legal Watch Policy:** Never embed unlicensed/piracy streaming iframes. Only embed official YouTube (`youtube-nocookie.com`) trailers/clips and link to legal OTT providers from TMDB/JustWatch.
- **Data Integrity:** Label TMDB ratings explicitly as `TMDB` (never `IMDb`). Never fabricate statistics, fake reviews, or placeholder claims.
- **Design System Consistency:** Follow `docs/DESIGN_BRIEF.md` ("Noir Celluloid & Projector Gold": `#070709` canvas, `#101015` surface, `#F5F2EB` ink, `#E5A93C` primary gold accent, WCAG 2.1 AA contrast, `>= 44x44px` mobile targets, `tabular-nums` on figures).

## 5. Sharp Gotchas
- **Next.js 15 Dynamic Params:** Both page `params`/`searchParams` and Route Handler `params` are `Promise` objects—always `await` them.
- **Env Compatibility:** `lib/env.ts` reads `TMDB_API_KEY || NEXT_PUBLIC_TMDB_API_KEY` server-side for seamless production compatibility, and `GOOGLE_GENERATIVE_AI_API_KEY || GEMINI_API_KEY` (falling back to `OPENAI_API_KEY`) for MoveiBot.
- **AI SDK v7 API:** Use `inputSchema` (not `parameters`), `isStepCount(N)` (not `maxSteps`), `createUIMessageStreamResponse` + `toUIMessageStream`, `DefaultChatTransport`, `sendMessage({ text })`, and `message.parts`.

## 6. Completion Gate
Before declaring work complete, all 4 checks must pass with exit code `0`:
1. `npm run db:validate`
2. `npm run typecheck`
3. `npm run lint`
4. `npm run build`
