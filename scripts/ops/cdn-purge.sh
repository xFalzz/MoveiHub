#!/usr/bin/env bash
# ============================================================================
# MoveiHub Bunny CDN Edge Cache Purge Utility
# Usage: BUNNY_API_KEY="..." bash scripts/ops/cdn-purge.sh [--dry-run] <URL>...
# ============================================================================

set -euo pipefail

DRY_RUN="false"
if [[ "${1:-}" == "--dry-run" ]]; then
  DRY_RUN="true"
  shift
fi

if [[ "$#" -lt 1 ]]; then
  echo "Usage: BUNNY_API_KEY=... bash scripts/ops/cdn-purge.sh [--dry-run] <https://cdn-url>..." >&2
  exit 2
fi

if [[ "$DRY_RUN" != "true" && -z "${BUNNY_API_KEY:-}" ]]; then
  echo "[ERROR] BUNNY_API_KEY is required unless --dry-run is specified." >&2
  exit 1
fi

for target_url in "$@"; do
  if [[ ! "$target_url" =~ ^https:// ]]; then
    echo "[ERROR] Refusing non-HTTPS purge URL: ${target_url}" >&2
    exit 1
  fi

  if [[ "$DRY_RUN" == "true" ]]; then
    echo "[DRY-RUN] Would purge Bunny CDN edge cache for: ${target_url}"
    continue
  fi

  encoded="$(python3 -c 'import sys, urllib.parse; print(urllib.parse.quote(sys.argv[1], safe=""))' "$target_url" 2>/dev/null || echo "$target_url")"
  http_code="$(curl -sS -o /dev/null -w "%{http_code}" \
    -X POST \
    -H "AccessKey: ${BUNNY_API_KEY}" \
    "https://api.bunny.net/purge?url=${encoded}")"

  if [[ "$http_code" -ge 200 && "$http_code" -lt 300 ]]; then
    echo "[OK] Purged (${http_code}): ${target_url}"
  else
    echo "[FAIL] Purge failed (${http_code}): ${target_url}" >&2
    exit 1
  fi
done
