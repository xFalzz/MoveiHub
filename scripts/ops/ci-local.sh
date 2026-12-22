#!/usr/bin/env bash
# ============================================================================
# MoveiHub Local Polyglot CI Runner
# Mirrors `.github/workflows/ci.yml` across TypeScript, JS, Python, and Go.
# ============================================================================

set -euo pipefail

echo "[1/5] Prisma & TypeScript checks..."
DATABASE_URL="${DATABASE_URL:-postgresql://placeholder:placeholder@localhost:5432/moveihub}" npx prisma validate
npm run typecheck
npm run lint

echo "[2/5] JavaScript audits, SDK & CLI test suites..."
node scripts/catalog-audit.mjs
node scripts/pwa-verify.mjs
node scripts/bunny-hls-sync.mjs --self-test
node --test packages/moveihub-sdk/test.mjs
node --test packages/moveihub-cli/test.mjs

if command -v python3 >/dev/null 2>&1; then
  echo "[3/5] Python Media-Ops & Cinema Intelligence tests..."
  PYTHONPATH=tools/media_ops python3 -m unittest discover -s tools/media_ops -p "test_*.py" -v
  PYTHONPATH=services/python-intelligence python3 -m unittest discover -s services/python-intelligence/tests -p "test_*.py" -v
else
  echo "[3/5] python3 not found locally (executed in GitHub Actions CI)."
fi

if command -v go >/dev/null 2>&1; then
  echo "[4/5] Go Stream Signer & Edge Gateway tests..."
  (cd tools/stream-signer && go test -race -v ./...)
  (cd services/go-edge-gateway && go test -race -v ./...)
else
  echo "[4/5] go toolchain not found locally (executed in GitHub Actions CI)."
fi

echo "[5/5] Shell script syntax validation..."
for script in scripts/ops/*.sh; do
  bash -n "$script"
done

echo "[DONE] Local polyglot CI completed cleanly."
