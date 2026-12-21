/**
 * Bunny Stream Path-Based Token V2 Signer (Node.js ESM)
 * Generates expiring SHA-256 directory tokens compatible with MoveiHub's CDN edge.
 */

import crypto from "node:crypto";

/**
 * Normalize an HLS directory prefix so it always begins and ends with `/`.
 * Rejects path traversal attempts.
 * @param {string} rawPrefix
 */
export function normalizeStreamPrefix(rawPrefix) {
  const trimmed = String(rawPrefix || "").trim();
  if (!trimmed) {
    throw new Error("Stream pathPrefix must be non-empty.");
  }
  if (trimmed.includes("..")) {
    throw new Error("Stream pathPrefix must not contain path traversal sequences.");
  }
  const withLeading = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return withLeading.endsWith("/") ? withLeading : `${withLeading}/`;
}

/**
 * Mint a signed, expiring Bunny Stream Path-Based Token V2 manifest URL.
 * @param {{
 *   cdnHost: string;
 *   pathPrefix: string;
 *   signingSecret: string;
 *   manifestFile?: string;
 *   ttlSeconds?: number;
 *   nowUnix?: number;
 * }} params
 */
export function signBunnyStreamPath(params) {
  const secret = String(params.signingSecret || "").trim();
  if (!secret) {
    throw new Error("signingSecret is required.");
  }
  const cleanHost = String(params.cdnHost || "")
    .trim()
    .replace(/^https?:\/\//i, "")
    .replace(/\/+$/, "");
  if (!cleanHost) {
    throw new Error("cdnHost is required.");
  }

  const normalizedPrefix = normalizeStreamPrefix(params.pathPrefix);
  const ttl = Number(params.ttlSeconds ?? 3600);
  if (!Number.isFinite(ttl) || ttl <= 0 || ttl > 86400) {
    throw new Error("ttlSeconds must be between 1 and 86400.");
  }

  const now = Number.isFinite(params.nowUnix) ? Math.floor(params.nowUnix) : Math.floor(Date.now() / 1000);
  const expires = now + Math.floor(ttl);
  const manifest = String(params.manifestFile || "playlist.m3u8").replace(/^\/+/, "");

  const hashable = `${secret}${normalizedPrefix}${expires}token_path=${normalizedPrefix}`;
  const token = crypto
    .createHash("sha256")
    .update(hashable)
    .digest("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");

  return {
    token,
    expires,
    normalizedPrefix,
    signedManifestUrl: `https://${cleanHost}/bcdn_token=${token}&expires=${expires}&token_path=${encodeURIComponent(normalizedPrefix)}${normalizedPrefix}${manifest}`,
  };
}
