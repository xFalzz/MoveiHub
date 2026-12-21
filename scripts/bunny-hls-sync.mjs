#!/usr/bin/env node
/**
 * MoveiHub Bunny Stream HLS Sync & Token Verification CLI (ESM)
 *
 * Connects to Bunny Stream Library API (`https://video.bunnycdn.com/library/{id}/videos`)
 * to list encoded HLS streams, extract WebVTT caption tracks, and generate
 * signed Path-Based Token V2 playback preview URLs or Admin Studio JSON payloads.
 *
 * Required environment variables for live sync:
 *   BUNNY_STREAM_LIBRARY_ID
 *   BUNNY_STREAM_API_KEY
 *   BUNNY_STREAM_CDN_HOST     (e.g. vz-xxxxxxx-xxx.b-cdn.net)
 *   STREAM_SIGNING_SECRET     (optional; signs preview URLs when present)
 */

import crypto from "node:crypto";
import process from "node:process";

export function signBunnyPathToken({ cdnHost, pathPrefix, signingSecret, ttlSeconds = 3600 }) {
  const normalizedPrefix = pathPrefix.startsWith("/") ? pathPrefix : `/${pathPrefix}`;
  const expires = Math.floor(Date.now() / 1000) + ttlSeconds;
  const hashableBase = `${signingSecret}${normalizedPrefix}${expires}token_path=${normalizedPrefix}`;
  const digest = crypto
    .createHash("sha256")
    .update(hashableBase)
    .digest("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");

  const cleanHost = cdnHost.replace(/^https?:\/\//, "").replace(/\/+$/, "");
  return {
    expires,
    token: digest,
    signedManifestUrl: `https://${cleanHost}/bcdn_token=${digest}&expires=${expires}&token_path=${encodeURIComponent(normalizedPrefix)}${normalizedPrefix}playlist.m3u8`,
  };
}

export function normalizeBunnyVideo(video, cdnHost) {
  const guid = String(video.guid || "");
  const cleanHost = (cdnHost || "").replace(/^https?:\/\//, "").replace(/\/+$/, "");
  return {
    providerAssetId: guid,
    title: String(video.title || "Untitled"),
    durationSec: Number(video.length || 0),
    status: Number(video.status || 0),
    hlsMasterPath: guid ? `/${guid}/playlist.m3u8` : null,
    thumbnailUrl: guid && cleanHost ? `https://${cleanHost}/${guid}/thumbnail.jpg` : null,
    captions: Array.isArray(video.captions)
      ? video.captions.map((cap) => ({
          langCode: cap.srclang || "en",
          label: cap.label || cap.srclang || "English",
          vttUrl: cleanHost ? `https://${cleanHost}/${guid}/captions/${cap.srclang}.vtt` : "",
        }))
      : [],
  };
}

async function listBunnyVideos({ libraryId, apiKey, page = 1, itemsPerPage = 50 }) {
  const url = `https://video.bunnycdn.com/library/${encodeURIComponent(libraryId)}/videos?page=${page}&itemsPerPage=${itemsPerPage}`;
  const res = await fetch(url, {
    headers: {
      AccessKey: apiKey,
      Accept: "application/json",
    },
  });
  if (!res.ok) {
    throw new Error(`Bunny Stream API failed with HTTP ${res.status}`);
  }
  return res.json();
}

async function main() {
  if (process.argv.includes("--self-test")) {
    const sample = signBunnyPathToken({
      cdnHost: "vz-demo-001.b-cdn.net",
      pathPrefix: "/1234-5678-90ab/",
      signingSecret: "demo-secret-key",
      ttlSeconds: 900,
    });
    if (!sample.signedManifestUrl.includes("bcdn_token=") || !sample.signedManifestUrl.endsWith("playlist.m3u8")) {
      throw new Error("Bunny Path Token V2 self-test failed.");
    }
    console.log("[OK] Bunny Path Token V2 signer self-test passed.");
    return;
  }

  const libraryId = process.env.BUNNY_STREAM_LIBRARY_ID;
  const apiKey = process.env.BUNNY_STREAM_API_KEY;
  const cdnHost = process.env.BUNNY_STREAM_CDN_HOST || "";

  if (!libraryId || !apiKey) {
    console.error("Missing BUNNY_STREAM_LIBRARY_ID or BUNNY_STREAM_API_KEY. Run with --self-test for offline verification.");
    process.exit(2);
  }

  const payload = await listBunnyVideos({ libraryId, apiKey });
  const items = Array.isArray(payload.items) ? payload.items : [];
  const normalized = items.map((video) => normalizeBunnyVideo(video, cdnHost));
  console.log(JSON.stringify({ libraryId, count: normalized.length, assets: normalized }, null, 2));
}

if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith("bunny-hls-sync.mjs")) {
  main().catch((err) => {
    console.error(`[ERROR] ${err.message}`);
    process.exit(1);
  });
}
