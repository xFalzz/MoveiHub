# MoveiHub — Product Design Brief & Signature Visual System (`DESIGN_BRIEF.md`)

> **Brand Positioning:** MoveiHub is a global, editorial-grade cinema intelligence and legal watch-discovery platform—crafted to feel like a flagship cultural/media-tech product, never a generic dark-purple AI template or a 1:1 clone of Netflix/IMDb.

---

## 1. Core Job-to-be-Done & Primary CTAs

| Page | Primary User Job-to-be-Done | Single Primary CTA (High Contrast) | Secondary Actions |
| :--- | :--- | :--- | :--- |
| **Home (`/`)** | Decide what to watch tonight in under 60 seconds | **Watch Trailer** (opens embedded modal on Hero Spotlight) | View Details, Save to Watchlist |
| **Detail (`/movie/[id]`, `/tv/[id]`)** | Evaluate a title deeply & find where to watch legally | **Play Official Trailer** (or **Watch on [Provider]** when available) | Add to Watchlist, Share, Ask MoveiBot |
| **Discover (`/discover`)** | Narrow down titles by mood, genre, year, rating & OTT | **Apply Filters** (live reactive grid) | Reset Filters, Save Filter Preset |
| **AI Concierge (`/ai` & Drawer)** | Get personalized, real-time verified recommendations | **Send Prompt / Pick Quick Intent** | Click Movie Card, Add to Watchlist |
| **Watchlist (`/watchlist`)** | Manage saved titles & pick the next watch | **Pick Random From Watchlist / Filter by Provider** | Mark Watched, Share List |

---

## 2. User Context & Device Posture
- **Mobile-First Leisure (`375px–430px`):** Often used one-handed on the couch or commute. Prioritizes thumb-friendly bottom/reachable actions, `>= 44×44px` tap targets, horizontal snap rails with clear edge peek, zero horizontal page overflow, and readable `16px` body text.
- **Desktop Cinema Workbench (`1280px–1440px+`):** Used for deep browsing, reading cast/crew details, comparing OTT availability, and chatting with MoveiBot. Supports `Cmd/Ctrl+K` instant search, keyboard navigation, and widescreen 16:9 editorial hero framing.

---

## 3. Signature Art Direction: "Obsidian Cinema Editorial"

### Why This Identity (Anti-Slop Decision Log)
- **Why dark canvas?** Cinema artwork (vivid posters, warm/cool film stills, trailers) requires a deep neutral darkroom backdrop so film colors stay true and eye strain stays low during evening viewing.
- **Why NOT generic dark-purple?** v1.0 used `#000000` + `purple-400/600`, which reads as an AI default and clashes with warm film photography.
- **Signature Visual Hook:** Combine **deep obsidian darkroom surfaces** (`#070709` -> `#101015` -> `#181820`) with **Projector Film-Gold (`#E5A93C`)** as the unmistakable primary brand accent (evoking 35mm celluloid warmth, cinema awards, and theater projection), **Warm Ivory Ink (`#F5F2EB`)**, **Crimson Live Indicator (`#D9465F`)** strictly for live/now-playing status, **editorial serif display (`Instrument Serif`)** paired with **`Plus Jakarta Sans`** and **technical film-stock mono (`JetBrains Mono`)**, plus restrained `1px` architectural hairlines and ultra-subtle celluloid grain.
- **Awwwards Craft Criteria:** Intentional asymmetry, monumental serif numbering on Top 10, fluid Framer Motion choreography (spring modal physics, smooth tab indicators, staggered entrances respecting `prefers-reduced-motion`), zero template bloat, and museum-grade visual hierarchy.

---

## 4. Design Token Architecture (CSS Variables / Tailwind v4)

### 4.1 Surface & Border Hierarchy (60-30-10)
Elevation in dark mode is communicated through subtle surface luminance steps + hairline borders (never muddy black shadows).

```css
:root {
  /* 60% — Darkroom Neutral Surfaces */
  --bg-canvas: #070709;      /* Page root obsidian darkroom */
  --bg-surface: #101015;     /* Cards, rails, secondary panels */
  --bg-elevated: #181820;    /* Dropdowns, modals, command palette, chat drawer */
  --bg-overlay: rgba(7, 7, 9, 0.84);

  /* Architectural Hairline Borders */
  --border-subtle: rgba(245, 242, 235, 0.08);
  --border-strong: rgba(245, 242, 235, 0.16);
  --border-accent: rgba(229, 169, 60, 0.35);

  /* 30% — Editorial Ink (WCAG AA >= 4.5:1 verified on #070709 / #101015) */
  --ink-primary: #F5F2EB;    /* Warm ivory ~17.5:1 on canvas */
  --ink-secondary: #A6A29A;  /* Warm stone ~7.6:1 on canvas */
  --ink-muted: #726F69;      /* Large labels / disabled only — never small body text */

  /* 10% — Signature Projector Film-Gold Accent */
  --accent-primary: #E5A93C;       /* Projector Gold (~9.8:1 on #070709) */
  --accent-primary-hover: #F2BE5C;
  --accent-on-primary: #09090B;    /* ~9.8:1 contrast on #E5A93C */
  --accent-live: #D9465F;          /* Reserved exclusively for live/now-playing/trailer status */

  /* Semantic Rating & Status Tokens (always paired with icon/label, never color alone) */
  --semantic-rating-high: #10B981; /* >= 7.5 */
  --semantic-rating-mid: #E5A93C;  /* 5.5 - 7.4 */
  --semantic-rating-low: #EF4444;  /* < 5.5 */
  --semantic-info: #38BDF8;
}
```

### 4.2 Typography System
- **Display / Hero & Section Headings:** `Plus Jakarta Sans` (700/800, tracking `-0.025em`, `text-wrap: balance`) — authoritative, modern editorial geometry that handles both English and Indonesian cleanly.
- **Editorial Accent (Taglines / Featured Quotes / Top-10 Numerals):** `Instrument Serif` (italic/regular, used sparingly for distinctive cinema identity).
- **UI Body & Navigation:** `Plus Jakarta Sans` (400/500/600, base `16px`, line-height `1.6`, optimal reading measure `55–72ch`).
- **Numeric Metadata (`tabular-nums` mandatory):** `JetBrains Mono` or `font-variant-numeric: tabular-nums` on ratings (`8.4`), runtime (`148m`), release dates (`2026`), and box-office figures.

### 4.3 Spatial Rhythm, Radius & Glassmorphism Dose Cap
- **Spacing Scale:** Strict `4px` / `8px` increments (`4, 8, 12, 16, 24, 32, 48, 64, 96px`).
- **Radius Hierarchy:** Poster cards `10px` (`rounded-[10px]`), Buttons/Inputs `8px` (`rounded-lg`), Modals/Drawers `16px` (`rounded-2xl`), Filter chips `6px` (`rounded-md` — avoid pill-everything `rounded-full` except avatars & live status dots).
- **Backdrop Blur Dose Cap:** Maximum 1–2 functional surfaces at a time (sticky scrolled header and active modal backdrop). Never blur cards, badges, sidebar, and navbar simultaneously.

---

## 5. Page Composition & Section Rhythm (Home Wireframe)

Avoid repeating identical 6-column grids down the entire page. Alternate composition rhythm purposefully:

```text
+-------------------------------------------------------------------------+
| [MoveiHub]  Movies  TV Shows  Discover  Watch  Collections  [Cmd+K] [ID]|
+-------------------------------------------------------------------------+
| FULL-BLEED CINEMATIC HERO SPOTLIGHT (16:9 / 82dvh, max 760px)           |
|  Title (Display H1)                                                     |
|  8.6 TMDB · 2026 · 2h 28m · Sci-Fi, Drama                              |
|  2-line editorial synopsis (max 62ch)                                   |
|  [ ▶ Watch Trailer ]   [ + Watchlist ]   [ Details ]      [ || 1/5 > ]  |
+-------------------------------------------------------------------------+
| 1. TOP 10 TRENDING THIS WEEK (Horizontal Snap Rail w/ Large Editorial #)|
|    [01 Poster]  [02 Poster]  [03 Poster]  [04 Poster]  [05 Poster] ...  |
+-------------------------------------------------------------------------+
| 2. BROWSE BY MOOD & STREAMING PLATFORM (Compact Interactive Strip)      |
|    [Netflix] [Disney+] [Prime] [Vidio] | [Mind-Bending] [Cozy] [Action] |
+-------------------------------------------------------------------------+
| 3. EDITORIAL SPLIT FEATURE: "CRITICS' PICK / COLLECTION SPOTLIGHT"      |
|    [ Wide 16:9 Still Image ]   |  Curated Theme + 3 Mini Linked Titles  |
+-------------------------------------------------------------------------+
| 4. TRENDING TV SERIES (Horizontal Rail w/ Season Count & Airing Badge)  |
+-------------------------------------------------------------------------+
| 5. COMING SOON — RELEASE CALENDAR (Landscape Cards w/ Release Date Tag) |
+-------------------------------------------------------------------------+
| GLOBAL FOOTER: Brand + Navigation + Region/Lang + TMDB Attribution      |
+-------------------------------------------------------------------------+
```

---

## 6. Mandatory 5-State UI Matrix

Every data-driven component and route MUST implement all 5 states:
1. **Default:** Clean populated content with verified real metadata (never placeholder stats or fake reviews).
2. **Loading:** Dimension-matched skeleton cards/banners (`aspect-[2/3]` posters, `aspect-video` stills) matching final geometry so `CLS < 0.05`.
3. **Empty:** Clear explanation + actionable recovery CTA (e.g., *"No titles match all 4 filters"* + **[Reset Filters]** button; empty Watchlist -> **[Explore Trending]**).
4. **Error:** Plain-language cause (no stack traces, no vague apologies) + **[Retry]** button + preserved user input/filter state.
5. **Success / Optimistic Feedback:** Instant button state change (e.g., `+ Watchlist` -> `✓ In Watchlist`) + non-intrusive auto-dismiss toast (`3–4s`) with optional **Undo**.

---

## 7. Motion, Accessibility & Anti-Slop Quality Gate

- **Motion Discipline:** UI state transitions `150–200ms` (`cubic-bezier(0.2, 0, 0, 1)`), exit faster than enter (`120ms`). Animate ONLY `transform` and `opacity`. Full `@media (prefers-reduced-motion: reduce)` disablement.
- **Keyboard & Screen Readers (WCAG 2.1 AA):**
  - Skip-to-content link, semantic `<header>`, `<nav>`, `<main>`, `<footer>`, single `<h1>` per page, sequential headings.
  - Visible `:focus-visible` 2px ring on every link, button, tab, and input.
  - All modals (`TrailerModal`, `CommandSearch`, `MoveiBot` drawer) trap focus cleanly and close on `Escape`.
  - Every icon-only button has an explicit `aria-label`; decorative icons use `aria-hidden="true"`.
  - Carousel controls are always keyboard-accessible and visible on touch devices (never hover-only).
- **Anti-Slop Integrity:**
  - Zero dead buttons or placebo links.
  - Zero fabricated statistics, fake testimonials, or generic AI buzzword copy ("Revolutionary AI-Powered").
  - Accurate data attribution (`TMDB` score labeled `TMDB`, never `IMDb`; official TMDB & JustWatch attribution in footer).
