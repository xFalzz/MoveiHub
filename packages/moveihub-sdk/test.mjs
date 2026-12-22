import assert from "node:assert/strict";
import test from "node:test";

import {
  MoveiHubClient,
  MoveiHubError,
  SwrLruCache,
  WatchlistVault,
  compareCinemaDossiers,
  computeMoodSimilarity,
  computeRoiMultiple,
  describeLicense,
  findActiveCue,
  formatRuntime,
  normalizeStreamPrefix,
  parseWebVttCues,
  scoreTasteDna,
  signBunnyStreamPath,
  validateCommercialCompliance,
} from "./index.js";

test("MoveiHubClient retries transient 503 on GET and returns parsed JSON", async () => {
  let calls = 0;
  const mockFetch = async () => {
    calls += 1;
    if (calls === 1) {
      return new Response(JSON.stringify({ error: "Temporarily busy" }), {
        status: 503,
        headers: { "content-type": "application/json" },
      });
    }
    return new Response(JSON.stringify({ ready: true, region: "ID" }), {
      status: 200,
      headers: { "content-type": "application/json" },
    });
  };

  const client = new MoveiHubClient({
    baseUrl: "https://moveihub.vercel.app",
    maxRetries: 2,
    fetchImpl: mockFetch,
  });

  const status = await client.getConciergeStatus();
  assert.equal(calls, 2);
  assert.equal(status.ready, true);
});

test("MoveiHubClient calls GET /api/stream/authorize with slug query parameter", async () => {
  let capturedInit = null;
  let capturedUrl = "";

  const mockFetch = async (url, init) => {
    capturedUrl = url;
    capturedInit = init;
    return new Response(
      JSON.stringify({ authorized: true, slug: "sintel-2010", mode: "native-mp4" }),
      { status: 200, headers: { "content-type": "application/json" } }
    );
  };

  const client = new MoveiHubClient({ region: "SG", fetchImpl: mockFetch });
  const result = await client.authorizeStream("sintel-2010");

  assert.equal(capturedUrl, "https://moveihub.vercel.app/api/stream/authorize?slug=sintel-2010");
  assert.equal(capturedInit.method, "GET");
  assert.equal(result.authorized, true);
});

test("MoveiHubClient rejects empty search query with MoveiHubError", () => {
  const client = new MoveiHubClient({ fetchImpl: async () => new Response("{}") });
  assert.throws(() => client.searchCatalog("   "), MoveiHubError);
});

test("signBunnyStreamPath generates deterministic expiring Token V2 URL", () => {
  const signed = signBunnyStreamPath({
    cdnHost: "https://vz-test-001.b-cdn.net/",
    pathPrefix: "video-guid-123",
    signingSecret: "moveihub-secret",
    ttlSeconds: 1800,
    nowUnix: 1700000000,
  });

  assert.equal(signed.normalizedPrefix, "/video-guid-123/");
  assert.equal(signed.expires, 1700001800);
  assert.match(signed.signedManifestUrl, /^https:\/\/vz-test-001\.b-cdn\.net\/bcdn_token=/);
  assert.ok(signed.signedManifestUrl.endsWith("/video-guid-123/playlist.m3u8"));
});

test("normalizeStreamPrefix blocks path traversal", () => {
  assert.throws(() => normalizeStreamPrefix("/films/../admin/"), /traversal/);
});

test("scoreTasteDna ranks matching modern films above classics and filters watched", () => {
  const catalog = [
    { slug: "watched-one", title: "Already Watched", year: 2022, strand: "open-cinema", rating: 9.0, moodTags: ["sci-fi"], hasNativeStream: true },
    { slug: "cyber-modern", title: "Cyber Modern", year: 2021, strand: "open-cinema", rating: 8.2, moodTags: ["sci-fi", "visionary"], hasNativeStream: true },
    { slug: "silent-classic", title: "Silent Classic", year: 1926, strand: "restored-classic", rating: 8.0, moodTags: ["slapstick"], hasNativeStream: true },
  ];
  const ranked = scoreTasteDna(catalog, {
    moods: ["sci-fi", "visionary"],
    strands: ["open-cinema"],
    watchedSlugs: ["watched-one"],
    preferModern: true,
  });
  assert.equal(ranked.length, 2);
  assert.equal(ranked[0].slug, "cyber-modern");
});

test("SwrLruCache coalesces concurrent requests and serves fresh hits", async () => {
  let clock = 1000;
  let loads = 0;
  const cache = new SwrLruCache({ defaultTtlMs: 5000, staleGraceMs: 5000, now: () => clock });
  const loader = async () => {
    loads += 1;
    await new Promise((r) => setTimeout(r, 15));
    return { ok: true, seq: loads };
  };

  const [a, b] = await Promise.all([cache.getOrLoad("k1", loader), cache.getOrLoad("k1", loader)]);
  assert.equal(loads, 1);
  assert.deepEqual(a, b);
  const c = await cache.getOrLoad("k1", loader);
  assert.equal(c.seq, 1);
  assert.equal(cache.getStats().hits, 1);
  assert.equal(cache.getStats().coalesced, 1);
  clock += 20_000;
  assert.equal(cache.get("k1"), undefined);
});

test("compareCinemaDossiers calculates ROI, overlap, and winners accurately", () => {
  assert.equal(computeRoiMultiple(165_000_000, 701_729_206), 4.25);
  const diff = compareCinemaDossiers(
    { title: "Interstellar", rating: 8.7, runtimeMinutes: 169, budget: 165_000_000, revenue: 701_729_206, genres: ["Sci-Fi", "Drama"], providers: ["Netflix", "Apple TV"] },
    { title: "Arrival", rating: 7.9, runtimeMinutes: 116, budget: 47_000_000, revenue: 203_388_186, genres: ["Sci-Fi", "Drama", "Mystery"], providers: ["Apple TV"] }
  );
  assert.equal(diff.winnerBy.criticalScore, "left");
  assert.equal(diff.winnerBy.shorterWatch, "right");
  assert.equal(diff.genreOverlapPct, 67);
  assert.deepEqual(diff.sharedProviders, ["Apple TV"]);
});

test("WatchlistVault merges snapshots and computes Taste DNA summary", () => {
  const vault = new WatchlistVault([
    { tmdbId: 157336, mediaType: "MOVIE", title: "Interstellar", status: "WATCHED", isFavorite: true, personalRating: 9, genres: ["Sci-Fi", "Drama"], updatedAt: "2026-01-01T00:00:00Z" },
  ]);
  const merged = vault.mergeSnapshot([
    { tmdbId: 157336, mediaType: "MOVIE", title: "Interstellar", status: "WATCHED", isFavorite: true, personalRating: 10, genres: ["Sci-Fi", "Drama"], updatedAt: "2026-02-01T00:00:00Z" },
    { tmdbId: 603, mediaType: "MOVIE", title: "The Matrix", status: "WANT_TO_WATCH", genres: ["Sci-Fi", "Action"], updatedAt: "2026-02-02T00:00:00Z" },
  ]);
  assert.equal(merged.added, 1);
  assert.equal(merged.updated, 1);
  const summary = vault.computeTasteSummary();
  assert.equal(summary.totalItems, 2);
  assert.equal(summary.avgPersonalRating, 10);
  assert.equal(summary.topGenres[0].genre, "Sci-Fi");
});

test("WebVTT cue parser and binary search locate active cues accurately", () => {
  const vtt = "WEBVTT\n\n00:00:01.000 --> 00:00:03.500\nFirst line\n\n00:00:05.000 --> 00:00:08.000\nSecond line\n";
  const cues = parseWebVttCues(vtt);
  assert.equal(cues.length, 2);
  assert.equal(findActiveCue(cues, 2.2)?.text, "First line");
  assert.equal(findActiveCue(cues, 4.0), null);
  assert.equal(findActiveCue(cues, 6.5)?.text, "Second line");
});

test("rights validator enforces CC BY-NC-SA compliance and localized labels", () => {
  assert.equal(describeLicense("public_domain", "id").code, "PD");
  const bad = validateCommercialCompliance({ licenseType: "cc_by_nc_sa", accessTier: "PRO", isCommercialAllowed: true });
  assert.equal(bad.compliant, false);
  const good = validateCommercialCompliance({ licenseType: "cc_by_nc_sa", accessTier: "FREE", isCommercialAllowed: false });
  assert.equal(good.compliant, true);
  assert.equal(computeMoodSimilarity(["noir", "thriller"], ["thriller", "drama"]), 1 / 3);
  assert.equal(formatRuntime(125), "2h 5m");
});
