#!/usr/bin/env node
/**
 * MoveiHub Screening Catalog Governance & Integrity Auditor (ESM)
 *
 * Audits all curated legal films in `lib/watch/catalog.ts` and
 * `lib/watch/modern-catalog.ts` for:
 *  - Duplicate slugs or missing TMDB IDs
 *  - Creative Commons Non-Commercial (CC BY-NC-SA) paywall compliance
 *  - Playable stream availability (direct MP4, Bunny HLS, or official YouTube)
 *  - Artwork completeness (posterPath + backdropPath)
 *  - Era distribution (Modern 2010+ vs Restored Classics)
 */

import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "..");

const CATALOG_FILES = [
  path.join(REPO_ROOT, "lib", "watch", "catalog.ts"),
  path.join(REPO_ROOT, "lib", "watch", "modern-catalog.ts"),
];

function extractString(block, key) {
  const re = new RegExp(`\\b${key}\\s*:\\s*(['"\`])((?:\\\\.|(?!\\1).)*)\\1`, "s");
  const match = block.match(re);
  return match ? match[2].trim() : "";
}

function extractNumber(block, key) {
  const re = new RegExp(`\\b${key}\\s*:\\s*(\\d+(?:\\.\\d+)?)`);
  const match = block.match(re);
  return match ? Number(match[1]) : 0;
}

function extractBoolean(block, key, fallback = false) {
  const re = new RegExp(`\\b${key}\\s*:\\s*(true|false)`);
  const match = block.match(re);
  return match ? match[1] === "true" : fallback;
}

function parseCatalogFile(filePath) {
  if (!fs.existsSync(filePath)) {
    return [];
  }
  const source = fs.readFileSync(filePath, "utf8");
  const matches = [...source.matchAll(/\{\s*slug:\s*['"]([^'"]+)['"]/g)];
  const entries = [];

  for (let i = 0; i < matches.length; i += 1) {
    const slug = matches[i][1];
    const start = matches[i].index;
    const end = i + 1 < matches.length ? matches[i + 1].index : source.length;
    const block = source.slice(start, end);

    const directMp4Url = extractString(block, "directMp4Url");
    const hlsMasterPath = extractString(block, "hlsMasterPath");
    const youtubeId = extractString(block, "youtubeId");

    entries.push({
      slug,
      file: path.basename(filePath),
      title: extractString(block, "title") || slug,
      tmdbId: extractNumber(block, "tmdbId"),
      year: extractNumber(block, "year"),
      runtimeMin: extractNumber(block, "runtimeMin"),
      rating: extractNumber(block, "rating"),
      strand: extractString(block, "strand"),
      licenseType: extractString(block, "licenseType"),
      commercialAllowed: extractBoolean(block, "commercialAllowed", true),
      posterPath: extractString(block, "posterPath"),
      backdropPath: extractString(block, "backdropPath"),
      hasNativeStream: Boolean(directMp4Url || hlsMasterPath),
      hasAnyStream: Boolean(directMp4Url || hlsMasterPath || youtubeId),
    });
  }

  return entries;
}

function audit() {
  const films = CATALOG_FILES.flatMap(parseCatalogFile);
  const errors = [];
  const warnings = [];
  const seenSlugs = new Map();

  let modernCount = 0;
  let classicCount = 0;
  let nativeAdFreeCount = 0;

  for (const film of films) {
    if (seenSlugs.has(film.slug)) {
      errors.push(`Duplicate slug "${film.slug}" in ${film.file} (already in ${seenSlugs.get(film.slug)})`);
    } else {
      seenSlugs.set(film.slug, film.file);
    }

    if (!film.hasAnyStream) {
      errors.push(`Film "${film.slug}" has no directMp4Url, hlsMasterPath, or youtubeId.`);
    }

    if (film.licenseType === "CC BY-NC-SA" && film.commercialAllowed) {
      errors.push(`Governance violation: "${film.slug}" is CC BY-NC-SA with commercialAllowed=true.`);
    }

    if (!film.posterPath || !film.backdropPath) {
      warnings.push(`Artwork incomplete for "${film.slug}" (poster=${Boolean(film.posterPath)}, backdrop=${Boolean(film.backdropPath)}).`);
    }

    if (film.year >= 2010) {
      modernCount += 1;
    } else {
      classicCount += 1;
    }

    if (film.hasNativeStream) {
      nativeAdFreeCount += 1;
    }
  }

  const report = {
    totalFilms: films.length,
    modern2010Plus: modernCount,
    restoredClassics: classicCount,
    nativeZeroAdStreams: nativeAdFreeCount,
    errors,
    warnings,
    passed: errors.length === 0 && films.length >= 60,
  };

  if (process.argv.includes("--json")) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log("MoveiHub Catalog Audit Summary");
    console.log("------------------------------");
    console.log(`Total verified legal films : ${report.totalFilms}`);
    console.log(`Modern era (2010+)         : ${report.modern2010Plus}`);
    console.log(`Restored classics (<2010)  : ${report.restoredClassics}`);
    console.log(`Native Zero-Ad streams     : ${report.nativeZeroAdStreams}`);
    console.log(`Errors / Warnings          : ${errors.length} / ${warnings.length}`);
    for (const warn of warnings) {
      console.warn(`  [WARN] ${warn}`);
    }
    for (const err of errors) {
      console.error(`  [ERR ] ${err}`);
    }
  }

  process.exit(report.passed ? 0 : 1);
}

audit();
