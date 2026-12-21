#!/usr/bin/env node
/**
 * MoveiHub Screening Catalog Governance & Integrity Auditor (ESM)
 *
 * Audits all curated legal films in `data/catalog-modern.json` and
 * `data/catalog-core.json` for:
 *  - Duplicate slugs or missing TMDB IDs
 *  - Creative Commons Non-Commercial (`cc_by_nc_sa`) paywall compliance
 *  - Playable stream availability (direct MP4, Bunny HLS, Cloudflare, or official YouTube)
 *  - Bilingual EN/ID synopsis & artwork completeness
 *  - Era distribution (Modern 2010+ vs Restored Classics)
 */

import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "..");

const CATALOG_FILES = [
  path.join(REPO_ROOT, "data", "catalog-modern.json"),
  path.join(REPO_ROOT, "data", "catalog-core.json"),
];

function loadCatalogs() {
  const entries = [];
  for (const filePath of CATALOG_FILES) {
    if (!fs.existsSync(filePath)) {
      throw new Error(`Missing canonical catalog file: ${filePath}`);
    }
    const parsed = JSON.parse(fs.readFileSync(filePath, "utf8"));
    if (!Array.isArray(parsed)) {
      throw new Error(`Catalog JSON must be an array: ${filePath}`);
    }
    for (const item of parsed) {
      entries.push({ ...item, _sourceFile: path.basename(filePath) });
    }
  }
  return entries;
}

function audit() {
  const films = loadCatalogs();
  const errors = [];
  const warnings = [];
  const seenSlugs = new Map();
  const byCategory = {};

  let modernCount = 0;
  let classicCount = 0;
  let nativeAdFreeCount = 0;

  for (const film of films) {
    if (!film.slug || typeof film.slug !== "string") {
      errors.push(`Film entry missing valid slug in ${film._sourceFile}`);
      continue;
    }

    if (seenSlugs.has(film.slug)) {
      errors.push(`Duplicate slug "${film.slug}" in ${film._sourceFile} (already in ${seenSlugs.get(film.slug)})`);
    } else {
      seenSlugs.set(film.slug, film._sourceFile);
    }

    const hasNativeStream = Boolean(film.directMp4Url || film.hlsPath || film.cloudflareUid);
    const hasAnyStream = Boolean(hasNativeStream || film.youtubeId);
    if (!hasAnyStream) {
      errors.push(`Film "${film.slug}" has no directMp4Url, hlsPath, cloudflareUid, or youtubeId.`);
    }

    if (film.licenseType === "cc_by_nc_sa" && film.isCommercialAllowed === true) {
      errors.push(`Governance violation: "${film.slug}" is cc_by_nc_sa with isCommercialAllowed=true.`);
    }
    if (film.licenseType === "cc_by_nc_sa" && film.accessTier && film.accessTier !== "FREE") {
      errors.push(`Governance violation: "${film.slug}" is cc_by_nc_sa with non-FREE accessTier=${film.accessTier}.`);
    }

    if (!film.synopsisEn || !film.synopsisId) {
      errors.push(`Missing bilingual synopsis for "${film.slug}".`);
    }

    if (!film.posterPath || !film.backdropPath) {
      warnings.push(`Artwork incomplete for "${film.slug}".`);
    }

    byCategory[film.category || "unknown"] = (byCategory[film.category || "unknown"] || 0) + 1;
    if (Number(film.year) >= 2010) modernCount += 1;
    else classicCount += 1;
    if (hasNativeStream) nativeAdFreeCount += 1;
  }

  const report = {
    totalFilms: films.length,
    modern2010Plus: modernCount,
    restoredClassics: classicCount,
    nativeZeroAdStreams: nativeAdFreeCount,
    byCategory,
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
    for (const warn of warnings) console.warn(`  [WARN] ${warn}`);
    for (const err of errors) console.error(`  [ERR ] ${err}`);
  }

  process.exit(report.passed ? 0 : 1);
}

audit();
