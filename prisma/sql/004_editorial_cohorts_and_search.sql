-- ============================================================================
-- MoveiHub Full-Text Discovery Search & Editorial Cohort Queries (PostgreSQL)
-- File: prisma/sql/004_editorial_cohorts_and_search.sql
-- Purpose: Adds multilingual full-text search indexing over ScreeningAsset
--          (title, director, EN/ID synopses), plus editorial cohort retention
--          and weekly engagement reporting functions.
-- ============================================================================

BEGIN;

-- ----------------------------------------------------------------------------
-- 1. Functional GIN Full-Text Search Index over Published Screening Assets
--    Enables sub-millisecond ranked search across English & Indonesian copy
--    without requiring an external Elasticsearch cluster.
-- ----------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_screening_asset_fts_gin
    ON "ScreeningAsset"
    USING GIN (
        (
            setweight(to_tsvector('simple', COALESCE("title", '')), 'A') ||
            setweight(to_tsvector('simple', COALESCE("director", '')), 'B') ||
            setweight(to_tsvector('simple', COALESCE("synopsisEn", '')), 'C') ||
            setweight(to_tsvector('simple', COALESCE("synopsisId", '')), 'C')
        )
    )
    WHERE "status" = 'PUBLISHED';

-- ----------------------------------------------------------------------------
-- 2. Ranked Bilingual Screening Room Full-Text Search Function
--    Returns published films ordered by ts_rank_cd relevance + curatorial rating.
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION fn_search_screening_catalog(
    p_query  TEXT,
    p_strand TEXT DEFAULT NULL,
    p_limit  INT  DEFAULT 20
)
RETURNS TABLE (
    asset_id     TEXT,
    slug         TEXT,
    title        TEXT,
    release_year INT,
    director     TEXT,
    strand       TEXT,
    rating       DOUBLE PRECISION,
    relevance    REAL
)
LANGUAGE sql
STABLE
SET search_path = public, pg_temp
AS $$
    WITH q AS (
        SELECT websearch_to_tsquery('simple', BTRIM(COALESCE(p_query, ''))) AS tsq
    )
    SELECT
        sa."id"          AS asset_id,
        sa."slug"        AS slug,
        sa."title"       AS title,
        sa."releaseYear" AS release_year,
        sa."director"    AS director,
        sa."strand"      AS strand,
        sa."rating"      AS rating,
        ts_rank_cd(
            setweight(to_tsvector('simple', COALESCE(sa."title", '')), 'A') ||
            setweight(to_tsvector('simple', COALESCE(sa."director", '')), 'B') ||
            setweight(to_tsvector('simple', COALESCE(sa."synopsisEn", '')), 'C') ||
            setweight(to_tsvector('simple', COALESCE(sa."synopsisId", '')), 'C'),
            q.tsq
        )                AS relevance
    FROM "ScreeningAsset" sa
    CROSS JOIN q
    WHERE sa."status" = 'PUBLISHED'
      AND (p_strand IS NULL OR BTRIM(p_strand) = '' OR sa."strand" = p_strand)
      AND (
          setweight(to_tsvector('simple', COALESCE(sa."title", '')), 'A') ||
          setweight(to_tsvector('simple', COALESCE(sa."director", '')), 'B') ||
          setweight(to_tsvector('simple', COALESCE(sa."synopsisEn", '')), 'C') ||
          setweight(to_tsvector('simple', COALESCE(sa."synopsisId", '')), 'C')
      ) @@ q.tsq
    ORDER BY relevance DESC, sa."rating" DESC
    LIMIT LEAST(GREATEST(p_limit, 1), 100);
$$;

-- ----------------------------------------------------------------------------
-- 3. Weekly Viewer Cohort Retention View
--    Measures Week-0 to Week-4 return playback behavior for registered users.
-- ----------------------------------------------------------------------------
CREATE OR REPLACE VIEW v_weekly_viewer_cohort_retention AS
WITH first_watch AS (
    SELECT
        ps."userId"                                            AS user_id,
        DATE_TRUNC('week', MIN(ps."createdAt"))::DATE          AS cohort_week
    FROM "PlaybackSession" ps
    WHERE ps."userId" IS NOT NULL
    GROUP BY ps."userId"
),
activity AS (
    SELECT
        fw.cohort_week,
        fw.user_id,
        FLOOR(
            EXTRACT(EPOCH FROM (DATE_TRUNC('week', ps."updatedAt") - fw.cohort_week)) / 604800.0
        )::INT                                                 AS week_offset
    FROM first_watch fw
    INNER JOIN "PlaybackSession" ps
            ON ps."userId" = fw.user_id
)
SELECT
    cohort_week,
    COUNT(DISTINCT user_id) FILTER (WHERE week_offset = 0)::BIGINT AS cohort_size,
    COUNT(DISTINCT user_id) FILTER (WHERE week_offset = 1)::BIGINT AS retained_w1,
    COUNT(DISTINCT user_id) FILTER (WHERE week_offset = 2)::BIGINT AS retained_w2,
    COUNT(DISTINCT user_id) FILTER (WHERE week_offset = 4)::BIGINT AS retained_w4,
    ROUND(
        100.0 * COUNT(DISTINCT user_id) FILTER (WHERE week_offset = 1)
        / NULLIF(COUNT(DISTINCT user_id) FILTER (WHERE week_offset = 0), 0),
        1
    )                                                          AS w1_retention_pct
FROM activity
GROUP BY cohort_week
ORDER BY cohort_week DESC;

COMMENT ON VIEW v_weekly_viewer_cohort_retention IS
'Weekly registered viewer cohort retention across Week 0, Week 1, Week 2, and Week 4 Screening Room sessions.';

-- ----------------------------------------------------------------------------
-- 4. Watchlist-to-Screening Conversion Opportunity View
--    Identifies high-demand TMDB titles saved in user Vaults that are not yet
--    licensed in the MoveiHub Screening Room — guides direct indie acquisition.
-- ----------------------------------------------------------------------------
CREATE OR REPLACE VIEW v_acquisition_demand_signals AS
SELECT
    wi."tmdbId"                                                AS tmdb_id,
    wi."mediaType"                                             AS media_type,
    MAX(wi."title")                                            AS title,
    MAX(wi."releaseYear")                                      AS release_year,
    COUNT(DISTINCT wi."userId")::BIGINT                        AS vault_saves,
    COUNT(*) FILTER (WHERE wi."isFavorite" = TRUE)::BIGINT     AS favorite_marks,
    ROUND(AVG(wi."personalRating")::NUMERIC, 2)                AS avg_member_rating,
    EXISTS (
        SELECT 1
        FROM "ScreeningAsset" sa
        WHERE sa."tmdbId" = wi."tmdbId"
          AND sa."status" = 'PUBLISHED'
    )                                                          AS is_currently_playable
FROM "WatchlistItem" wi
GROUP BY wi."tmdbId", wi."mediaType"
HAVING COUNT(DISTINCT wi."userId") >= 1
ORDER BY is_currently_playable ASC, vault_saves DESC, favorite_marks DESC;

COMMENT ON VIEW v_acquisition_demand_signals IS
'Ranks high-demand Vault titles not yet available in MoveiHub Screening Room to prioritize legal creator licensing.';

COMMIT;
