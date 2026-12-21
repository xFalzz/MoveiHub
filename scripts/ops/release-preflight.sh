#!/usr/bin/env bash
# ============================================================================
# MoveiHub Release Preflight Verification Script
# Runs the complete quality gate prior to tagging a GitHub Release:
#   1. Prisma schema validation
#   2. TypeScript strict typecheck
#   3. ESLint static analysis
#   4. Screening Catalog rights & metadata audit
#   5. Progressive Web App (PWA) icons & Service Worker audit
#   6. Python Media-Ops unittest suite (when python3 is present)
#   7. Go Stream-Signer unit tests (when go is present)
#   8. Production Next.js build
# ============================================================================

set -euo pipefail

echo "================================================================"
echo "MoveiHub Release Preflight Gate"
echo "================================================================"

echo "[1/8] Prisma schema validation..."
DATABASE_URL="${DATABASE_URL:-postgresql://placeholder:placeholder@localhost:5432/moveihub}" npx prisma validate

echo "[2/8] TypeScript strict check..."
npm run typecheck

echo "[3/8] ESLint static analysis..."
npm run lint

echo "[4/8] Screening Catalog legal & metadata audit..."
node scripts/catalog-audit.mjs

echo "[5/8] PWA icons, manifest & Service Worker verification..."
node scripts/pwa-verify.mjs
node scripts/bunny-hls-sync.mjs --self-test

if command -v python3 >/dev/null 2>&1; then
  echo "[6/8] Python Media-Ops unit test suite..."
  PYTHONPATH=tools/media_ops python3 -m unittest discover -s tools/media_ops -p "test_*.py" -v
else
  echo "[6/8] Python3 not installed locally; skipping local Python unittest (enforced in CI)."
fi

if command -v go >/dev/null 2>&1 && [[ -f "tools/stream-signer/go.mod" ]]; then
  echo "[7/8] Go Bunny Stream Token Signer unit tests..."
  (cd tools/stream-signer && go test -v ./...)
else
  echo "[7/8] Go toolchain not installed locally; skipping local Go tests (enforced in CI)."
fi

echo "[8/8] Next.js production build..."
npm run build

echo "================================================================"
echo "ALL PREFLIGHT CHECKS PASSED — READY FOR RELEASE"
echo "================================================================"
