#!/usr/bin/env bash
# ============================================================================
# MoveiHub Neon PostgreSQL Schema & Analytics Views Deployment Script
# Usage: DATABASE_URL="postgresql://..." bash scripts/ops/db-deploy.sh [--apply-sql]
# ============================================================================

set -euo pipefail

APPLY_SQL="${1:-}"

if [[ -z "${DATABASE_URL:-}" ]]; then
  echo "[ERROR] DATABASE_URL environment variable is required." >&2
  exit 1
fi

echo "[1/4] Validating Prisma schema..."
npx prisma validate

echo "[2/4] Generating Prisma Client..."
npx prisma generate

echo "[3/4] Synchronizing relational tables with PostgreSQL..."
npx prisma db push --skip-generate

if [[ "$APPLY_SQL" == "--apply-sql" ]]; then
  if ! command -v psql >/dev/null 2>&1; then
    echo "[ERROR] psql is required when passing --apply-sql." >&2
    exit 1
  fi

  echo "[4/4] Applying analytics views, governance triggers, and maintenance functions..."
  for sql_file in prisma/sql/001_screening_analytics_views.sql \
                  prisma/sql/002_governance_triggers_and_procedures.sql \
                  prisma/sql/003_rls_and_maintenance.sql; do
    echo "  -> Executing ${sql_file}"
    psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f "$sql_file"
  done
else
  echo "[4/4] Skipped raw SQL views (pass --apply-sql with psql installed to deploy views/triggers)."
fi

echo "[DONE] MoveiHub database deployment completed cleanly."
