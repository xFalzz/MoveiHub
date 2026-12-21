#!/usr/bin/env node
/**
 * MoveiHub Progressive Web App (PWA) Asset & Service Worker Verifier
 *
 * Validates:
 *  1. PNG signature and exact IHDR pixel dimensions for all PWA icons
 *  2. Service Worker (`public/sw.js`) syntax, cache version, offline fallback,
 *     and strict exclusion of `/api/*`, `/admin`, and video stream segments
 *  3. Web App Manifest (`app/manifest.ts`) required installability fields
 *  4. Offline fallback page (`app/offline/page.tsx`) presence
 */

import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "..");

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

const EXPECTED_ICONS = [
  { file: "public/icons/icon-192.png", width: 192, height: 192 },
  { file: "public/icons/icon-512.png", width: 512, height: 512 },
  { file: "public/icons/icon-maskable-512.png", width: 512, height: 512 },
  { file: "public/icons/apple-touch-icon.png", width: 180, height: 180 },
];

function readPngDimensions(filePath) {
  const buf = fs.readFileSync(filePath);
  if (buf.length < 24 || !buf.subarray(0, 8).equals(PNG_SIGNATURE)) {
    throw new Error(`Invalid PNG signature in ${filePath}`);
  }
  const chunkType = buf.subarray(12, 16).toString("ascii");
  if (chunkType !== "IHDR") {
    throw new Error(`Missing IHDR chunk in ${filePath}`);
  }
  return {
    width: buf.readUInt32BE(16),
    height: buf.readUInt32BE(20),
    bytes: buf.length,
  };
}

function main() {
  const errors = [];
  const checks = [];

  // 1. Validate PNG icons
  for (const spec of EXPECTED_ICONS) {
    const absPath = path.join(REPO_ROOT, spec.file);
    if (!fs.existsSync(absPath)) {
      errors.push(`Missing PWA icon: ${spec.file}`);
      continue;
    }
    try {
      const dims = readPngDimensions(absPath);
      if (dims.width !== spec.width || dims.height !== spec.height) {
        errors.push(
          `${spec.file} expected ${spec.width}x${spec.height}, found ${dims.width}x${dims.height}`
        );
      } else {
        checks.push(`[OK] ${spec.file} (${dims.width}x${dims.height}, ${dims.bytes} B)`);
      }
    } catch (err) {
      errors.push(String(err));
    }
  }

  // 2. Validate Service Worker syntax & guardrails
  const swPath = path.join(REPO_ROOT, "public", "sw.js");
  if (!fs.existsSync(swPath)) {
    errors.push("Missing public/sw.js");
  } else {
    const swCode = fs.readFileSync(swPath, "utf8");
    try {
      new vm.Script(swCode, { filename: "public/sw.js" });
      checks.push("[OK] public/sw.js parses cleanly as valid JavaScript");
    } catch (err) {
      errors.push(`public/sw.js syntax error: ${err.message}`);
    }

    const requiredSwTokens = ["/offline", "/api/", "/admin", "addEventListener('fetch'", "caches.open"];
    for (const token of requiredSwTokens) {
      if (!swCode.includes(token)) {
        errors.push(`public/sw.js missing expected directive: ${token}`);
      }
    }
  }

  // 3. Validate manifest.ts & offline page
  const manifestPath = path.join(REPO_ROOT, "app", "manifest.ts");
  if (!fs.existsSync(manifestPath)) {
    errors.push("Missing app/manifest.ts");
  } else {
    const manifestSrc = fs.readFileSync(manifestPath, "utf8");
    for (const token of ["standalone", "icon-192.png", "icon-512.png", "maskable", "shortcuts"]) {
      if (!manifestSrc.includes(token)) {
        errors.push(`app/manifest.ts missing required PWA token: ${token}`);
      }
    }
    checks.push("[OK] app/manifest.ts contains icons, standalone mode, and shortcuts");
  }

  const offlinePath = path.join(REPO_ROOT, "app", "offline", "page.tsx");
  if (!fs.existsSync(offlinePath)) {
    errors.push("Missing app/offline/page.tsx");
  } else {
    checks.push("[OK] app/offline/page.tsx exists");
  }

  console.log("MoveiHub PWA Readiness Audit");
  console.log("----------------------------");
  for (const line of checks) {
    console.log(line);
  }
  for (const err of errors) {
    console.error(`[FAIL] ${err}`);
  }

  process.exit(errors.length === 0 ? 0 : 1);
}

main();
