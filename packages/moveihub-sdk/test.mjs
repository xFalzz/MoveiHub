import assert from "node:assert/strict";
import test from "node:test";

import {
  MoveiHubClient,
  MoveiHubError,
  computeMoodSimilarity,
  formatRuntime,
  normalizeStreamPrefix,
  scoreTasteDna,
  signBunnyStreamPath,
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

test("MoveiHubClient sends POST JSON payload for authorizeStream", async () => {
  let capturedInit = null;
  let capturedUrl = "";

  const mockFetch = async (url, init) => {
    capturedUrl = url;
    capturedInit = init;
    return new Response(
      JSON.stringify({ authorized: true, slug: "sintel-2010", mode: "native-mp4" }),
      {
        status: 200,
        headers: { "content-type": "application/json" },
      }
    );
  };

  const client = new MoveiHubClient({ region: "SG", fetchImpl: mockFetch });
  const result = await client.authorizeStream("sintel-2010");

  assert.equal(capturedUrl, "https://moveihub.vercel.app/api/watch/authorize");
  assert.equal(capturedInit.method, "POST");
  assert.deepEqual(JSON.parse(capturedInit.body), { slug: "sintel-2010", region: "SG" });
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

test("scoreTasteDna ranks matching modern films above unwatched classics and filters watched", () => {
  const catalog = [
    {
      slug: "watched-one",
      title: "Already Watched",
      year: 2022,
      strand: "open-cinema",
      rating: 9.0,
      moodTags: ["sci-fi", "visionary"],
      hasNativeStream: true,
    },
    {
      slug: "cyber-modern",
      title: "Cyber Modern",
      year: 2021,
      strand: "open-cinema",
      rating: 8.2,
      moodTags: ["sci-fi", "visionary", "animated"],
      hasNativeStream: true,
    },
    {
      slug: "silent-classic",
      title: "Silent Classic",
      year: 1926,
      strand: "restored-classic",
      rating: 8.0,
      moodTags: ["slapstick", "historical"],
      hasNativeStream: true,
    },
  ];

  const ranked = scoreTasteDna(catalog, {
    moods: ["sci-fi", "visionary"],
    strands: ["open-cinema"],
    watchedSlugs: ["watched-one"],
    preferModern: true,
  });

  assert.equal(ranked.length, 2);
  assert.equal(ranked[0].slug, "cyber-modern");
  assert.ok(ranked[0].score > ranked[1].score);
});

test("computeMoodSimilarity and formatRuntime produce expected values", () => {
  assert.equal(computeMoodSimilarity(["noir", "thriller"], ["thriller", "drama"]), 1 / 3);
  assert.equal(formatRuntime(125), "2h 5m");
  assert.equal(formatRuntime(45), "45m");
  assert.equal(formatRuntime(120), "2h");
});
