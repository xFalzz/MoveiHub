#!/usr/bin/env node
/**
 * MoveiHub Command-Line Companion (`@xfalzz/moveihub-cli`)
 *
 * Commands:
 *   moveihub search <query> [--base-url URL] [--json]
 *   moveihub watch <slug> [--base-url URL] [--json]
 *   moveihub status [--base-url URL] [--json]
 *   moveihub sign --host <cdn> --prefix </guid/> [--ttl 3600]
 *   moveihub catalog --data-dir <dir> [--category scifi] [--zero-ad] [--json]
 */

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { formatMinutes, parseArgs, renderTable, truncate } from "../lib/formatter.mjs";

const DEFAULT_BASE_URL = "https://moveihub.vercel.app";

export function signPathToken({ cdnHost, pathPrefix, secret, ttlSeconds = 3600, manifest = "playlist.m3u8" }) {
  if (!secret) throw new Error("STREAM_SIGNING_SECRET environment variable is required.");
  const cleanHost = String(cdnHost || "").replace(/^https?:\/\//i, "").replace(/\/+$/, "");
  if (!cleanHost) throw new Error("--host is required.");
  let prefix = String(pathPrefix || "").trim();
  if (!prefix || prefix.includes("..")) throw new Error("Valid --prefix without '..' is required.");
  if (!prefix.startsWith("/")) prefix = `/${prefix}`;
  if (!prefix.endsWith("/")) prefix = `${prefix}/`;

  const expires = Math.floor(Date.now() / 1000) + Math.max(60, Math.min(86400, Number(ttlSeconds) || 3600));
  const token = crypto
    .createHash("sha256")
    .update(`${secret}${prefix}${expires}token_path=${prefix}`)
    .digest("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");

  return {
    token,
    expires,
    normalizedPrefix: prefix,
    signedManifestUrl: `https://${cleanHost}/bcdn_token=${token}&expires=${expires}&token_path=${encodeURIComponent(prefix)}${prefix}${manifest}`,
  };
}

export function loadLocalCatalog(dataDir) {
  const films = [];
  for (const name of ["catalog-modern.json", "catalog-core.json"]) {
    const file = path.join(dataDir, name);
    if (fs.existsSync(file)) {
      const parsed = JSON.parse(fs.readFileSync(file, "utf8"));
      if (Array.isArray(parsed)) films.push(...parsed);
    }
  }
  return films;
}

async function fetchJson(url) {
  const res = await fetch(url, { headers: { Accept: "application/json", "User-Agent": "@xfalzz/moveihub-cli/1.0.0" } });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}: ${body.error || res.statusText}`);
  }
  return body;
}

function printHelp() {
  console.log(`MoveiHub CLI v1.0.0 — Global Cinema Intelligence & Zero-Ad Screening Companion

Usage:
  moveihub status [--base-url https://moveihub.vercel.app] [--json]
  moveihub search <query> [--page 1] [--json]
  moveihub watch <slug> [--json]
  moveihub catalog [--data-dir ./data] [--category scifi] [--zero-ad] [--json]
  moveihub sign --host <cdn-host> --prefix </guid/> [--ttl 3600]
`);
}

export async function runCli(argv = process.argv.slice(2)) {
  const { positional, flags } = parseArgs(argv);
  const command = positional[0];
  const baseUrl = String(flags["base-url"] || DEFAULT_BASE_URL).replace(/\/+$/, "");

  if (!command || command === "help" || flags.help) {
    printHelp();
    return 0;
  }

  if (command === "status") {
    const data = await fetchJson(`${baseUrl}/api/ai/status`);
    console.log(JSON.stringify(data, null, 2));
    return 0;
  }

  if (command === "search") {
    const query = positional.slice(1).join(" ").trim();
    if (!query) throw new Error("Please provide a search query.");
    const page = Number(flags.page || 1);
    const data = await fetchJson(`${baseUrl}/api/tmdb/search?q=${encodeURIComponent(query)}&page=${page}`);
    if (flags.json) {
      console.log(JSON.stringify(data, null, 2));
      return 0;
    }
    const items = Array.isArray(data.items) ? data.items : [];
    const rows = items.map((it) => [
      String(it.id),
      String(it.mediaType || "").toUpperCase(),
      truncate(it.title, 38),
      String(it.releaseDate || "-").slice(0, 4),
      Number(it.voteAverage || 0).toFixed(1),
    ]);
    console.log(renderTable(["TMDB ID", "TYPE", "TITLE", "YEAR", "RATING"], rows));
    return 0;
  }

  if (command === "watch") {
    const slug = positional[1];
    if (!slug) throw new Error("Please provide a Screening Room slug (e.g. sintel-2010).");
    const data = await fetchJson(`${baseUrl}/api/stream/authorize?slug=${encodeURIComponent(slug)}`);
    console.log(JSON.stringify(data, null, 2));
    return 0;
  }

  if (command === "catalog") {
    const dataDir = path.resolve(String(flags["data-dir"] || "data"));
    let films = loadLocalCatalog(dataDir);
    if (flags.category) {
      const cat = String(flags.category).toLowerCase();
      films = films.filter((f) => String(f.category || "").toLowerCase() === cat);
    }
    if (flags["zero-ad"]) {
      films = films.filter((f) => Boolean(f.directMp4Url || f.hlsPath));
    }
    if (flags.json) {
      console.log(JSON.stringify({ count: films.length, items: films }, null, 2));
      return 0;
    }
    const rows = films.slice(0, 25).map((f) => [
      truncate(f.slug, 28),
      truncate(f.title, 30),
      String(f.year),
      formatMinutes(f.runtimeMinutes),
      String(f.category),
      f.directMp4Url || f.hlsPath ? "Zero-Ad Native" : "Official Studio",
    ]);
    console.log(renderTable(["SLUG", "TITLE", "YEAR", "RUNTIME", "CATEGORY", "MODE"], rows));
    return 0;
  }

  if (command === "sign") {
    const result = signPathToken({
      cdnHost: flags.host || process.env.BUNNY_STREAM_CDN_HOST,
      pathPrefix: flags.prefix,
      secret: flags.secret || process.env.STREAM_SIGNING_SECRET,
      ttlSeconds: flags.ttl,
    });
    console.log(JSON.stringify(result, null, 2));
    return 0;
  }

  throw new Error(`Unknown command "${command}". Run "moveihub --help" for usage.`);
}

if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith("moveihub.mjs")) {
  runCli().then(
    (code) => process.exit(code),
    (err) => {
      console.error(`[moveihub-cli] ${err.message}`);
      process.exit(1);
    }
  );
}
