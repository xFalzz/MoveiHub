-- ============================================================================
-- MoveiHub Observability SLA Views, Playback Drop-Off & Platform Diagnostics
-- File: prisma/sql/007_observability_sla_and_ops.sql
-- Purpose: Operational intelligence views for MoveiBot SLA latency targets,
--          Screening Room quartile drop-off funnels, Vault engagement tiers,
--          and single-call JSONB health snapshots for Admin Studio.
-- ============================================================================

BEGIN;

-- ----------------------------------------------------------------------------
-- 1. MoveiBot Concierge 7-Day SLA Compliance View
--    Monitors latency SLA (< 2500ms target) and token efficiency per agent type.
-- ----------------------------------------------------------------------------
CREATE OR REPLACE VIEW v_ai_sla_compliance_7d AS
SELECT
    al."agentType"                                                                  AS agent_type,
    COUNT(*)::BIGINT                                                                AS requests_7d,
    COUNT(*) FILTER (WHERE al."latencyMs" <= 2500)::BIGINT                          AS within_sla_2500ms,
    ROUND(
        100.0 * COUNT(*) FILTER (WHERE al."latencyMs" <= 2500)
        / NULLIF(COUNT(*), 0),
        2
    )                                                                               AS sla_compliance_pct,
    ROUND(PERCENTILE_CONT(0.50) WITHIN GROUP (ORDER BY al."latencyMs")::NUMERIC, 1) AS p50_ms,
    ROUND(PERCENTILE_CONT(0.95) WITHIN GROUP (ORDER BY al."latencyMs")::NUMERIC, 1) AS p95_ms,
    ROUND(PERCENTILE_CONT(0.99) WITHIN GROUP (ORDER BY al."latencyMs")::NUMERIC, 1) AS p99_ms,
    ROUND(AVG(al."tokensIn" + al."tokensOut")::NUMERIC, 1)                          AS avg_total_tokens
FROM "AiUsageLog" al
WHERE al."createdAt" >= NOW() - INTERVAL '7 days'
GROUP BY al."agentType"
ORDER BY requests_7d DESC;

COMMENT ON VIEW v_ai_sla_compliance_7d IS
'Rolling 7-day MoveiBot latency SLA compliance (2500ms target), P50/P95/P99 latency, and token consumption.';

-- ----------------------------------------------------------------------------
-- 2. Screening Room Playback Quartile Drop-Off Funnel
--    Measures viewer retention at 25%, 50%, 75%, and 100% completion marks.
-- ----------------------------------------------------------------------------
CREATE OR REPLACE VIEW v_playback_dropoff_funnel AS
SELECT
    sa."slug",
    sa."title",
    sa."strand",
    COUNT(ps."id")::BIGINT AS started_sessions,
    COUNT(*) FILTER (
        WHERE sa."runtimeSec" > 0 AND ps."lastPositionSec"::NUMERIC / sa."runtimeSec" >= 0.25
    )::BIGINT              AS reached_q1_25pct,
    COUNT(*) FILTER (
        WHERE sa."runtimeSec" > 0 AND ps."lastPositionSec"::NUMERIC / sa."runtimeSec" >= 0.50
    )::BIGINT              AS reached_q2_50pct,
    COUNT(*) FILTER (
        WHERE sa."runtimeSec" > 0 AND ps."lastPositionSec"::NUMERIC / sa."runtimeSec" >= 0.75
    )::BIGINT              AS reached_q3_75pct,
    COUNT(*) FILTER (WHERE ps."completed" = TRUE)::BIGINT AS completed_100pct
FROM "ScreeningAsset" sa
LEFT JOIN "PlaybackSession" ps ON ps."assetId" = sa."id"
WHERE sa."status" = 'PUBLISHED'
GROUP BY sa."slug", sa."title", sa."strand"
ORDER BY started_sessions DESC;

COMMENT ON VIEW v_playback_dropoff_funnel IS
'Quartile playback retention funnel (Q1 25%, Q2 50%, Q3 75%, Completed 100%) per published Screening Room title.';

-- ----------------------------------------------------------------------------
-- 3. Member Vault & Editorial Engagement Tier Classification
--    Segments registered members into Observer, Curator, and Archivist tiers.
-- ----------------------------------------------------------------------------
CREATE OR REPLACE VIEW v_member_engagement_tiers AS
WITH metrics AS (
    SELECT
        u."id" AS user_id,
        u."username",
        u."preferredRegion" AS region,
        u."planTier"::TEXT  AS plan_tier,
        COUNT(DISTINCT wi."id")::INT AS vault_count,
        COUNT(DISTINCT rev."id")::INT AS review_count,
        COUNT(DISTINCT cl."id")::INT  AS custom_list_count,
        COUNT(DISTINCT ps."id")::INT  AS screening_sessions
    FROM "User" u
    LEFT JOIN "WatchlistItem" wi ON wi."userId" = u."id"
    LEFT JOIN "Review" rev       ON rev."userId" = u."id"
    LEFT JOIN "CustomList" cl    ON cl."userId" = u."id"
    LEFT JOIN "PlaybackSession" ps ON ps."userId" = u."id"
    GROUP BY u."id", u."username", u."preferredRegion", u."planTier"
)
SELECT
    user_id,
    username,
    region,
    plan_tier,
    vault_count,
    review_count,
    custom_list_count,
    screening_sessions,
    CASE
        WHEN (vault_count + review_count * 3 + custom_list_count * 5 + screening_sessions * 2) >= 40 THEN 'ARCHIVIST'
        WHEN (vault_count + review_count * 3 + custom_list_count * 5 + screening_sessions * 2) >= 12 THEN 'CURATOR'
        ELSE 'OBSERVER'
    END AS engagement_tier
FROM metrics;

-- ----------------------------------------------------------------------------
-- 4. Single-Call Admin Studio Platform Health Snapshot Function
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION fn_platform_health_snapshot()
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SET search_path = public, pg_temp
AS $$
DECLARE
    v_published      BIGINT;
    v_pending_sub    BIGINT;
    v_open_takedowns BIGINT;
    v_exceptions     BIGINT;
    v_ai_24h         BIGINT;
BEGIN
    SELECT COUNT(*) INTO v_published FROM "ScreeningAsset" WHERE "status" = 'PUBLISHED';
    SELECT COUNT(*) INTO v_pending_sub FROM "CreatorSubmission" WHERE "reviewStatus" = 'PENDING';
    SELECT COUNT(*) INTO v_open_takedowns FROM "TakedownAuditLog" WHERE "resolvedAt" IS NULL;
    SELECT COUNT(*) INTO v_exceptions FROM v_rights_governance_exceptions;
    SELECT COUNT(*) INTO v_ai_24h FROM "AiUsageLog" WHERE "createdAt" >= NOW() - INTERVAL '24 hours';

    RETURN jsonb_build_object(
        'checkedAt', NOW(),
        'publishedScreeningAssets', v_published,
        'pendingCreatorSubmissions', v_pending_sub,
        'unresolvedTakedowns', v_open_takedowns,
        'rightsGovernanceExceptions', v_exceptions,
        'aiConciergeRequests24h', v_ai_24h,
        'healthy', (v_open_takedowns = 0 AND v_exceptions = 0)
    );
END;
$$;

COMMIT;
