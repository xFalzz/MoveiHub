#!/usr/bin/env bash
# ============================================================================
# MoveiHub Production Route, PWA & Security Header Healthcheck
# Usage: bash scripts/ops/healthcheck.sh [BASE_URL]
# Example: bash scripts/ops/healthcheck.sh https://moveihub.vercel.app
# ============================================================================

set -euo pipefail

BASE_URL="${1:-https://moveihub.vercel.app}"
BASE_URL="${BASE_URL%/}"
FAILURES=0

check_route() {
  local route="$1"
  local expected_status="${2:-200}"
  local url="${BASE_URL}${route}"
  local status

  status="$(curl -sS -o /dev/null -w "%{http_code}" --max-time 15 "$url" || echo "000")"
  if [[ "$status" == "$expected_status" ]]; then
    printf "  [OK  ] %-28s -> HTTP %s\n" "$route" "$status"
  else
    printf "  [FAIL] %-28s -> HTTP %s (expected %s)\n" "$route" "$status" "$expected_status" >&2
    FAILURES=$((FAILURES + 1))
  fi
}

check_header_absent() {
  local route="$1"
  local forbidden_header="$2"
  local headers

  headers="$(curl -sSI --max-time 15 "${BASE_URL}${route}" | tr -d '\r')"
  if echo "$headers" | grep -iq "^${forbidden_header}:"; then
    printf "  [FAIL] %-28s leaks forbidden header '%s'\n" "$route" "$forbidden_header" >&2
    FAILURES=$((FAILURES + 1))
  else
    printf "  [OK  ] %-28s does not expose '%s'\n" "$route" "$forbidden_header"
  fi
}

echo "================================================================"
echo "MoveiHub Production Healthcheck -> ${BASE_URL}"
echo "================================================================"

echo "1. Core SSR & Screening Room Routes"
check_route "/" 200
check_route "/movies" 200
check_route "/series" 200
check_route "/discover" 200
check_route "/compare" 200
check_route "/watch" 200
check_route "/creators" 200
check_route "/legal/copyright" 200

echo ""
echo "2. Progressive Web App (PWA) Endpoints"
check_route "/manifest.webmanifest" 200
check_route "/sw.js" 200
check_route "/offline" 200
check_route "/icons/icon-192.png" 200
check_route "/icons/icon-512.png" 200

echo ""
echo "3. API & Zero-Disclosure Security Checks"
check_route "/api/ai/status" 200
check_header_absent "/" "x-powered-by"

echo "================================================================"
if [[ "$FAILURES" -gt 0 ]]; then
  echo "Healthcheck FAILED with ${FAILURES} issue(s)." >&2
  exit 1
fi

echo "All MoveiHub production healthchecks PASSED."
