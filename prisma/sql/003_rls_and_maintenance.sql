-- ============================================================================
-- MoveiHub Privacy Retention, Materialized Rollups & RLS Policy Blueprint
-- File: prisma/sql/003_rls_and_maintenance.sql
-- Purpose: Implements UU PDP / GDPR data-minimization cleanup procedures,
--          fast materialized KPI rollups for the Admin Studio dashboard, and
--          tenant/user Row-Level Security (RLS) guardrails.
-- ============================================================================

BEGIN;

-- ----------------------------------------------------------------------------
-- 1. Materialized View: Executive Platform KPI Rollup
--    Refreshed via cron / scheduled job (`REFRESH MATERIALIZED VIEW CONCURRENTLY`)
--    so Admin Studio analytics render in < 5ms without full-table scans.
-- ----------------------------------------------------------------------------
CREATE MATERIALIZED VIEW IF NOT EXISTS mv_platform_kpi_snapshot AS
SELECT
    1                                                                      AS snapshot_key,
    NOW()                                                                  AS refreshed_at,
    (SELECT COUNT(*)::BIGINT FROM "User")                                  AS total_users,
    (SELECT COUNT(*)::BIGINT FROM "ScreeningAsset" WHERE "status" = 'PUBLISHED') AS published_films,
    (SELECT COUNT(*)::BIGINT FROM "ScreeningAsset" WHERE "status" = 'DRAFT')     AS draft_films,
    (SELECT COUNT(*)::BIGINT FROM "ScreeningAsset" WHERE "status" = 'TAKEDOWN')  AS takedown_films,
    (SELECT COUNT(*)::BIGINT FROM "CreatorSubmission" WHERE "reviewStatus" = 'PENDING') AS pending_submissions,
    (SELECT COALESCE(SUM("watchDurationSec"), 0)::BIGINT FROM "PlaybackSession") AS lifetime_watch_sec,
    (SELECT COUNT(*)::BIGINT FROM "AiUsageLog" WHERE "createdAt" >= NOW() - INTERVAL '24 hours') AS ai_requests_24h,
    (SELECT COALESCE(SUM("amountMinor"), 0)::BIGINT FROM "TvodTransaction" WHERE "status" = 'PAID' AND "currency" = 'IDR') AS lifetime_paid_idr_minor;

CREATE UNIQUE INDEX IF NOT EXISTS idx_mv_platform_kpi_snapshot_key
    ON mv_platform_kpi_snapshot (snapshot_key);

-- ----------------------------------------------------------------------------
-- 2. Data-Minimization & Retention Cleanup Procedure (UU PDP / GDPR)
--    - Expires unpaid PENDING TVOD orders older than 24 hours
--    - Anonymizes raw anonHash identifiers older than 90 days
--    - Prunes AI usage telemetry older than 180 days
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION fn_run_privacy_retention_sweep(
    p_anon_retention_days INT DEFAULT 90,
    p_ai_log_retention_days INT DEFAULT 180
)
RETURNS JSONB
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
DECLARE
    v_expired_tx   BIGINT := 0;
    v_scrubbed_ps  BIGINT := 0;
    v_pruned_ai    BIGINT := 0;
BEGIN
    UPDATE "TvodTransaction"
       SET "status"    = 'EXPIRED',
           "updatedAt" = NOW()
     WHERE "status" = 'PENDING'
       AND "createdAt" < NOW() - INTERVAL '24 hours';
    GET DIAGNOSTICS v_expired_tx = ROW_COUNT;

    UPDATE "PlaybackSession"
       SET "anonHash" = NULL
     WHERE "userId" IS NULL
       AND "anonHash" IS NOT NULL
       AND "updatedAt" < NOW() - MAKE_INTERVAL(days => GREATEST(7, p_anon_retention_days));
    GET DIAGNOSTICS v_scrubbed_ps = ROW_COUNT;

    DELETE FROM "AiUsageLog"
     WHERE "createdAt" < NOW() - MAKE_INTERVAL(days => GREATEST(30, p_ai_log_retention_days));
    GET DIAGNOSTICS v_pruned_ai = ROW_COUNT;

    REFRESH MATERIALIZED VIEW CONCURRENTLY mv_platform_kpi_snapshot;

    RETURN jsonb_build_object(
        'expiredPendingTransactions', v_expired_tx,
        'anonymizedPlaybackSessions', v_scrubbed_ps,
        'prunedAiTelemetryRows', v_pruned_ai,
        'completedAt', NOW()
    );
END;
$$;

-- ----------------------------------------------------------------------------
-- 3. Application Session Context Helper & RLS Policies
--    When MoveiHub enables per-request user context (`SET LOCAL app.user_id`),
--    user-owned tables enforce strict row ownership at the Postgres engine layer.
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION fn_current_app_user_id()
RETURNS TEXT
LANGUAGE sql
STABLE
SET search_path = public, pg_temp
AS $$
    SELECT NULLIF(current_setting('app.current_user_id', TRUE), '');
$$;

CREATE OR REPLACE FUNCTION fn_is_app_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SET search_path = public, pg_temp
AS $$
    SELECT COALESCE(current_setting('app.is_admin', TRUE), 'false') = 'true';
$$;

-- Enable RLS on user-scoped personal data tables (idempotent)
ALTER TABLE "WatchlistItem" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Review"        ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ReleaseAlert"  ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS pol_watchlist_owner_all ON "WatchlistItem";
CREATE POLICY pol_watchlist_owner_all
    ON "WatchlistItem"
    USING (fn_is_app_admin() OR "userId" = fn_current_app_user_id())
    WITH CHECK (fn_is_app_admin() OR "userId" = fn_current_app_user_id());

DROP POLICY IF EXISTS pol_review_public_read ON "Review";
CREATE POLICY pol_review_public_read
    ON "Review"
    FOR SELECT
    USING (TRUE);

DROP POLICY IF EXISTS pol_review_owner_write ON "Review";
CREATE POLICY pol_review_owner_write
    ON "Review"
    FOR ALL
    USING (fn_is_app_admin() OR "userId" = fn_current_app_user_id())
    WITH CHECK (fn_is_app_admin() OR "userId" = fn_current_app_user_id());

DROP POLICY IF EXISTS pol_release_alert_owner_all ON "ReleaseAlert";
CREATE POLICY pol_release_alert_owner_all
    ON "ReleaseAlert"
    USING (fn_is_app_admin() OR "userId" = fn_current_app_user_id())
    WITH CHECK (fn_is_app_admin() OR "userId" = fn_current_app_user_id());

COMMIT;
