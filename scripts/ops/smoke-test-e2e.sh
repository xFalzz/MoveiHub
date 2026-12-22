#!/usr/bin/env bash
# ============================================================================
# MoveiHub End-to-End Live Production & PWA Smoke Verifier
# Tests SSR pages, PWA manifest/SW/icons, API routes, and developer portals.
# ============================================================================

set -euo pipefail

BASE_URL="${1:-https://moveihub.vercel.app}"
BASE_URL="${BASE_URL%/}"
FAILURES=0

assert_status() {
  local route="$1"
  local expected="${2:-200}"
  local code
  code="$(curl -sS -o /dev/null -w "%{http_code}" --max-time 15 "${BASE_URL}${route}" || echo "000")"
  if [[ "$code" == "$expected" ]]; then
    printf "  [PASS] %-44s HTTP %s\n" "$route" "$code"
  else
    printf "  [FAIL] %-44s HTTP %s (expected %s)\n" "$route" "$code" "$expected" >&2
    FAILURES=$((FAILURES + 1))
  fi
}

assert_body_contains() {
  local route="$1"
  local needle="$2"
  local body
  body="$(curl -sS --max-time 15 "${BASE_URL}${route}" || true)"
  if echo "$body" | grep -q "$needle"; then
    printf "  [PASS] %-44s contains '%s'\n" "$route" "$needle"
  else
    printf "  [FAIL] %-44s missing '%s'\n" "$route" "$needle" >&2
    FAILURES=$((FAILURES + 1))
  fi
}

echo "MoveiHub Live E2E Smoke Test -> ${BASE_URL}"
echo "----------------------------------------------------------------"
assert_status "/" 200
assert_status "/watch" 200
assert_status "/discover" 200
assert_status "/compare" 200
assert_status "/creators" 200
assert_status "/offline" 200
assert_status "/sw.js" 200
assert_status "/icons/icon-192.png" 200
assert_status "/icons/icon-512.png" 200
assert_status "/api-docs/index.html" 200
assert_status "/design-system/index.html" 200
assert_status "/api/ai/status" 200
assert_status "/api/stream/authorize?slug=sintel-2010" 200

assert_body_contains "/manifest.webmanifest" "standalone"
assert_body_contains "/manifest.webmanifest" "icon-512.png"
assert_body_contains "/sw.js" "/offline"

echo "----------------------------------------------------------------"
if [[ "$FAILURES" -gt 0 ]]; then
  echo "E2E smoke suite FAILED (${FAILURES} failure(s))." >&2
  exit 1
fi
echo "All MoveiHub E2E production smoke checks PASSED."
