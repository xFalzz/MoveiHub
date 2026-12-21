-- ============================================================================
-- MoveiHub Analytics & Rights Governance Views (PostgreSQL 16 / Neon)
-- File: prisma/sql/001_screening_analytics_views.sql
-- Purpose: Production SQL reporting views aligned 1:1 with Prisma schema
--          for Screening Room performance, regional playback heatmaps,
--          Creator Portal pipeline, 70/30 TVOD revenue settlement, and
--          MoveiBot AI Concierge latency/token telemetry.
-- ============================================================================

BEGIN;

-- ----------------------------------------------------------------------------
-- 1. Screening Catalog Health & Rights Audit View
--    Exposes published & draft screening assets alongside rights compliance
--    flags, subtitle track availability, and delivery pipeline readiness.
-- ----------------------------------------------------------------------------
CREATE OR REPLACE VIEW v_screening_catalog_health AS
SELECT
    sa."id"                                                  AS asset_id,
    sa."slug"                                                AS slug,
    sa."tmdbId"                                              AS tmdb_id,
    sa."title"                                               AS title,
    sa."releaseYear"                                         AS release_year,
    ROUND(sa."runtimeSec"::NUMERIC / 60.0, 1)                AS runtime_minutes,
    sa."director"                                            AS director,
    sa."strand"                                              AS strand,
    sa."rating"                                              AS rating,
    sa."featured"                                            AS is_featured,
    sa."status"                                              AS screening_status,
    sa."accessTier"                                          AS access_tier,
    sa."priceMinor"                                          AS price_minor,
    sa."currency"                                            AS currency,
    CASE
        WHEN sa."hlsMasterPath" IS NOT NULL AND sa."hlsMasterPath" <> '' THEN 'BUNNY_HLS'
        WHEN sa."directMp4Url"  IS NOT NULL AND sa."directMp4Url"  <> '' THEN 'DIRECT_MP4'
        WHEN sa."youtubeId"     IS NOT NULL AND sa."youtubeId"     <> '' THEN 'YOUTUBE_OFFICIAL'
        ELSE 'UNCONFIGURED'
    END                                                      AS delivery_mode,
    rl."licenseType"                                         AS license_type,
    COALESCE(rl."isCommercialAllowed", FALSE)                AS is_commercial_allowed,
    rl."rightsHolderName"                                    AS rights_holder_name,
    COALESCE(rl."allowedTerritories", ARRAY['GLOBAL']::TEXT[]) AS allowed_territories,
    rl."validUntil"                                          AS license_valid_until,
    CASE
        WHEN rl."licenseType" = 'CC_BY_NC_SA'
             AND (sa."accessTier" <> 'FREE' OR sa."priceMinor" > 0 OR rl."isCommercialAllowed" = TRUE)
            THEN 'VIOLATION_NC_COMMERCIAL'
        WHEN rl."validUntil" IS NOT NULL AND rl."validUntil" < NOW()
            THEN 'EXPIRED_LICENSE'
        WHEN rl."id" IS NULL
            THEN 'MISSING_RIGHTS_RECORD'
        ELSE 'COMPLIANT'
    END                                                      AS compliance_state,
    COALESCE(st.subtitle_count, 0)                           AS subtitle_track_count,
    COALESCE(st.subtitle_langs, ARRAY[]::TEXT[])             AS subtitle_languages,
    sa."createdAt"                                           AS created_at,
    sa."updatedAt"                                           AS updated_at
FROM "ScreeningAsset" sa
LEFT JOIN "RightsLicense" rl
       ON rl."assetId" = sa."id"
LEFT JOIN (
    SELECT
        "assetId",
        COUNT(*)::INT                                        AS subtitle_count,
        ARRAY_AGG("langCode" ORDER BY "isDefault" DESC, "langCode" ASC) AS subtitle_langs
    FROM "SubtitleTrack"
    GROUP BY "assetId"
) st
       ON st."assetId" = sa."id";

COMMENT ON VIEW v_screening_catalog_health IS
'Audit view combining ScreeningAsset, RightsLicense, and SubtitleTrack to flag license expirations or CC BY-NC-SA paywall violations.';

-- ----------------------------------------------------------------------------
-- 2. Top Screened Films & Completion Rate Leaderboard
--    Aggregates viewer sessions per film with completion percentage and
--    total hours streamed across both authenticated and anonymous hashes.
-- ----------------------------------------------------------------------------
CREATE OR REPLACE VIEW v_top_screened_films AS
SELECT
    sa."id"                                                  AS asset_id,
    sa."slug"                                                AS slug,
    sa."title"                                               AS title,
    sa."releaseYear"                                         AS release_year,
    sa."strand"                                              AS strand,
    sa."status"                                              AS status,
    COUNT(ps."id")::BIGINT                                   AS total_sessions,
    COUNT(DISTINCT COALESCE(ps."userId", ps."anonHash"))::BIGINT AS unique_viewers,
    COUNT(*) FILTER (WHERE ps."completed" = TRUE)::BIGINT    AS completed_sessions,
    ROUND(
        100.0 * COUNT(*) FILTER (WHERE ps."completed" = TRUE)
        / NULLIF(COUNT(ps."id"), 0),
        2
    )                                                        AS completion_rate_pct,
    ROUND(
        COALESCE(SUM(ps."watchDurationSec"), 0)::NUMERIC / 3600.0,
        2
    )                                                        AS total_watch_hours,
    ROUND(
        AVG(
            LEAST(
                100.0,
                (ps."lastPositionSec"::NUMERIC / NULLIF(sa."runtimeSec", 0)) * 100.0
            )
        ),
        1
    )                                                        AS avg_progress_pct,
    MAX(ps."updatedAt")                                      AS last_watched_at
FROM "ScreeningAsset" sa
LEFT JOIN "PlaybackSession" ps
       ON ps."assetId" = sa."id"
WHERE sa."status" = 'PUBLISHED'
GROUP BY
    sa."id",
    sa."slug",
    sa."title",
    sa."releaseYear",
    sa."strand",
    sa."status"
ORDER BY
    total_watch_hours DESC,
    total_sessions DESC;

COMMENT ON VIEW v_top_screened_films IS
'Published Screening Room engagement leaderboard ranked by total watch hours and completion rate.';

-- ----------------------------------------------------------------------------
-- 3. Regional Streaming Heatmap (Last 30 Days)
--    Measures geographic demand per ISO-3166 country code and editorial strand
--    to guide Bunny CDN PoP allocation and regional subtitle prioritization.
-- ----------------------------------------------------------------------------
CREATE OR REPLACE VIEW v_regional_streaming_heatmap AS
SELECT
    UPPER(COALESCE(ps."countryCode", 'UN'))                  AS country_code,
    sa."strand"                                              AS strand,
    COUNT(ps."id")::BIGINT                                   AS sessions_30d,
    COUNT(DISTINCT COALESCE(ps."userId", ps."anonHash"))::BIGINT AS unique_viewers_30d,
    ROUND(SUM(ps."watchDurationSec")::NUMERIC / 3600.0, 2)   AS watch_hours_30d,
    ROUND(
        100.0 * COUNT(*) FILTER (WHERE ps."completed" = TRUE)
        / NULLIF(COUNT(ps."id"), 0),
        2
    )                                                        AS completion_rate_pct
FROM "PlaybackSession" ps
INNER JOIN "ScreeningAsset" sa
        ON sa."id" = ps."assetId"
WHERE ps."updatedAt" >= NOW() - INTERVAL '30 days'
GROUP BY
    UPPER(COALESCE(ps."countryCode", 'UN')),
    sa."strand"
ORDER BY
    watch_hours_30d DESC;

COMMENT ON VIEW v_regional_streaming_heatmap IS
'Rolling 30-day playback density grouped by ISO country code and editorial strand.';

-- ----------------------------------------------------------------------------
-- 4. Creator Portal Submission Funnel
--    Tracks indie filmmaker intake velocity, review SLA age, and approval rate.
-- ----------------------------------------------------------------------------
CREATE OR REPLACE VIEW v_creator_submission_funnel AS
SELECT
    cs."reviewStatus"                                        AS review_status,
    cs."licensePreference"                                   AS license_preference,
    COUNT(*)::BIGINT                                         AS submission_count,
    COUNT(*) FILTER (WHERE cs."rightsDeclarationAccepted" = TRUE)::BIGINT AS declarations_verified,
    ROUND(AVG(cs."runtimeMinutes")::NUMERIC, 1)              AS avg_runtime_minutes,
    ROUND(
        AVG(EXTRACT(EPOCH FROM (NOW() - cs."createdAt")) / 3600.0)::NUMERIC,
        1
    )                                                        AS avg_age_hours,
    MIN(cs."createdAt")                                      AS oldest_submission_at,
    MAX(cs."createdAt")                                      AS newest_submission_at
FROM "CreatorSubmission" cs
GROUP BY
    cs."reviewStatus",
    cs."licensePreference"
ORDER BY
    cs."reviewStatus",
    submission_count DESC;

COMMENT ON VIEW v_creator_submission_funnel IS
'Operational funnel for Creator Portal film submissions segmented by review state and license tier.';

-- ----------------------------------------------------------------------------
-- 5. TVOD 70/30 Creator Revenue Settlement Ledger (Exact Integer Minor Units)
--    Never uses floating-point arithmetic for monetary totals; computes
--    exact 70% creator share and 30% MoveiHub platform share per rights holder.
-- ----------------------------------------------------------------------------
CREATE OR REPLACE VIEW v_tvod_creator_revenue_ledger AS
SELECT
    DATE_TRUNC('month', tx."createdAt")::DATE                AS settlement_month,
    COALESCE(rl."rightsHolderName", 'MoveiHub Platform')     AS rights_holder,
    tx."currency"                                            AS currency,
    tx."gateway"                                             AS payment_gateway,
    COUNT(*) FILTER (WHERE tx."status" = 'PAID')::BIGINT     AS paid_orders,
    COUNT(*) FILTER (WHERE tx."status" = 'REFUNDED')::BIGINT AS refunded_orders,
    COALESCE(SUM(tx."amountMinor") FILTER (WHERE tx."status" = 'PAID'), 0)::BIGINT AS gross_minor,
    ((COALESCE(SUM(tx."amountMinor") FILTER (WHERE tx."status" = 'PAID'), 0) * 70) / 100)::BIGINT AS creator_share_minor,
    (
        COALESCE(SUM(tx."amountMinor") FILTER (WHERE tx."status" = 'PAID'), 0)
        - ((COALESCE(SUM(tx."amountMinor") FILTER (WHERE tx."status" = 'PAID'), 0) * 70) / 100)
    )::BIGINT                                                AS platform_share_minor
FROM "TvodTransaction" tx
LEFT JOIN "ScreeningAsset" sa
       ON sa."id" = tx."assetId"
LEFT JOIN "RightsLicense" rl
       ON rl."assetId" = sa."id"
GROUP BY
    DATE_TRUNC('month', tx."createdAt")::DATE,
    COALESCE(rl."rightsHolderName", 'MoveiHub Platform'),
    tx."currency",
    tx."gateway"
ORDER BY
    settlement_month DESC,
    gross_minor DESC;

COMMENT ON VIEW v_tvod_creator_revenue_ledger IS
'Monthly 70/30 TVOD revenue settlement ledger in exact integer minor units (e.g., IDR or USD cents).';

-- ----------------------------------------------------------------------------
-- 6. MoveiBot AI Concierge Daily Latency & Token Telemetry
--    Tracks P50 / P95 response latency and token burn per internal model tier.
-- ----------------------------------------------------------------------------
CREATE OR REPLACE VIEW v_ai_concierge_telemetry_daily AS
SELECT
    DATE_TRUNC('day', al."createdAt")::DATE                  AS telemetry_date,
    al."agentType"                                           AS agent_type,
    al."modelId"                                             AS model_id,
    COUNT(*)::BIGINT                                         AS request_count,
    COALESCE(SUM(al."tokensIn"), 0)::BIGINT                  AS total_tokens_in,
    COALESCE(SUM(al."tokensOut"), 0)::BIGINT                 AS total_tokens_out,
    ROUND(AVG(al."latencyMs")::NUMERIC, 1)                   AS avg_latency_ms,
    ROUND(
        PERCENTILE_CONT(0.50) WITHIN GROUP (ORDER BY al."latencyMs")::NUMERIC,
        1
    )                                                        AS p50_latency_ms,
    ROUND(
        PERCENTILE_CONT(0.95) WITHIN GROUP (ORDER BY al."latencyMs")::NUMERIC,
        1
    )                                                        AS p95_latency_ms
FROM "AiUsageLog" al
GROUP BY
    DATE_TRUNC('day', al."createdAt")::DATE,
    al."agentType",
    al."modelId"
ORDER BY
    telemetry_date DESC,
    request_count DESC;

COMMENT ON VIEW v_ai_concierge_telemetry_daily IS
'Daily MoveiBot operational telemetry: request volume, token consumption, and P50/P95 latency percentiles.';

COMMIT;
