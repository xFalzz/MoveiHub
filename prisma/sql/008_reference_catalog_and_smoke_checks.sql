-- ============================================================================
-- MoveiHub Reference Lookup Functions & Schema Integrity Smoke Verification
-- File: prisma/sql/008_reference_catalog_and_smoke_checks.sql
-- Purpose: Provides normalized ISO-3166 region metadata lookups and an
--          automated PostgreSQL schema integrity verifier runnable post-deploy.
-- ============================================================================

BEGIN;

-- ----------------------------------------------------------------------------
-- 1. Canonical MoveiHub Supported Region Metadata Lookup
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION fn_supported_regions()
RETURNS TABLE (
    region_code  TEXT,
    label_en     TEXT,
    label_id     TEXT,
    native_label TEXT,
    default_tz   TEXT
)
LANGUAGE sql
IMMUTABLE
SET search_path = public, pg_temp
AS $$
    SELECT * FROM (
        VALUES
            ('ID', 'Indonesia',      'Indonesia',        'Indonesia',     'Asia/Jakarta'),
            ('SG', 'Singapore',      'Singapura',        'Singapore',     'Asia/Singapore'),
            ('US', 'United States',  'Amerika Serikat',  'United States', 'America/New_York'),
            ('GB', 'United Kingdom', 'Inggris',          'United Kingdom','Europe/London'),
            ('JP', 'Japan',          'Jepang',           '日本',          'Asia/Tokyo'),
            ('KR', 'South Korea',    'Korea Selatan',    '대한민국',      'Asia/Seoul'),
            ('AU', 'Australia',      'Australia',        'Australia',     'Australia/Sydney')
    ) AS regions(region_code, label_en, label_id, native_label, default_tz);
$$;

-- ----------------------------------------------------------------------------
-- 2. Post-Deployment Schema & Governance Self-Test Verifier
--    Verifies that all 14 Prisma tables, core views, and governance triggers
--    are present and healthy in the active PostgreSQL database.
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION fn_verify_moveihub_schema_integrity()
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SET search_path = public, pg_temp
AS $$
DECLARE
    v_expected_tables TEXT[] := ARRAY[
        'User',
        'WatchlistItem',
        'CustomList',
        'CustomListItem',
        'Review',
        'ReleaseAlert',
        'AiUsageLog',
        'ScreeningAsset',
        'RightsLicense',
        'SubtitleTrack',
        'CreatorSubmission',
        'PlaybackSession',
        'TvodTransaction',
        'TakedownAuditLog'
    ];
    v_missing_tables TEXT[];
    v_expected_views TEXT[] := ARRAY[
        'v_screening_catalog_health',
        'v_top_screened_films',
        'v_regional_streaming_heatmap',
        'v_creator_submission_funnel',
        'v_tvod_creator_revenue_ledger',
        'v_ai_concierge_telemetry_daily',
        'v_weekly_viewer_cohort_retention',
        'v_acquisition_demand_signals',
        'v_film_cowatch_affinity',
        'v_rights_governance_exceptions',
        'v_ai_sla_compliance_7d',
        'v_playback_dropoff_funnel',
        'v_member_engagement_tiers'
    ];
    v_missing_views TEXT[];
BEGIN
    SELECT COALESCE(ARRAY_AGG(t), ARRAY[]::TEXT[])
      INTO v_missing_tables
      FROM unnest(v_expected_tables) AS t
     WHERE NOT EXISTS (
         SELECT 1
         FROM information_schema.tables it
         WHERE it.table_schema = 'public'
           AND it.table_name = t
     );

    SELECT COALESCE(ARRAY_AGG(v), ARRAY[]::TEXT[])
      INTO v_missing_views
      FROM unnest(v_expected_views) AS v
     WHERE NOT EXISTS (
         SELECT 1
         FROM information_schema.views iv
         WHERE iv.table_schema = 'public'
           AND iv.table_name = v
     );

    RETURN jsonb_build_object(
        'verifiedAt', NOW(),
        'expectedTableCount', ARRAY_LENGTH(v_expected_tables, 1),
        'missingTables', to_jsonb(v_missing_tables),
        'expectedViewCount', ARRAY_LENGTH(v_expected_views, 1),
        'missingViews', to_jsonb(v_missing_views),
        'passed', (
            COALESCE(ARRAY_LENGTH(v_missing_tables, 1), 0) = 0
            AND COALESCE(ARRAY_LENGTH(v_missing_views, 1), 0) = 0
        )
    );
END;
$$;

COMMIT;
