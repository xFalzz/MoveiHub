#!/usr/bin/env bash
# ============================================================================
# MoveiHub Neon PostgreSQL Automated Backup & Integrity Verification Script
# Usage: DATABASE_URL="postgresql://..." bash scripts/ops/backup-neon.sh [OUT_DIR]
# ============================================================================

set -euo pipefail

OUT_DIR="${1:-./backups}"
RETENTION_DAYS="${BACKUP_RETENTION_DAYS:-14}"
TIMESTAMP="$(date -u +%Y%m%dT%H%M%SZ)"
DUMP_FILE="${OUT_DIR}/moveihub_${TIMESTAMP}.dump"
SHA_FILE="${DUMP_FILE}.sha256"

if [[ -z "${DATABASE_URL:-}" ]]; then
  echo "[ERROR] DATABASE_URL environment variable must be set." >&2
  exit 1
fi

if ! command -v pg_dump >/dev/null 2>&1; then
  echo "[ERROR] pg_dump client is required to run PostgreSQL backups." >&2
  exit 1
fi

mkdir -p "$OUT_DIR"

echo "[1/3] Creating compressed custom-format dump -> ${DUMP_FILE}"
pg_dump \
  --format=custom \
  --compress=9 \
  --no-owner \
  --no-privileges \
  --file="$DUMP_FILE" \
  "$DATABASE_URL"

echo "[2/3] Generating SHA-256 integrity checksum -> ${SHA_FILE}"
if command -v sha256sum >/dev/null 2>&1; then
  sha256sum "$DUMP_FILE" > "$SHA_FILE"
else
  shasum -a 256 "$DUMP_FILE" > "$SHA_FILE"
fi

echo "[3/3] Pruning backups older than ${RETENTION_DAYS} days in ${OUT_DIR}"
find "$OUT_DIR" -maxdepth 1 -type f \( -name "moveihub_*.dump" -o -name "moveihub_*.dump.sha256" \) -mtime "+${RETENTION_DAYS}" -delete

echo "[OK] Backup complete: $(basename "$DUMP_FILE")"
