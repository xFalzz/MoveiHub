-- ============================================================================
-- MoveiHub In-Database Taste DNA & Collaborative Co-Watch Recommendation Engine
-- File: prisma/sql/005_recommendation_and_affinity_engine.sql
-- Purpose: Executes sub-10ms Taste DNA profiling, Jaccard mood similarity,
--          co-watch collaborative filtering, and editorial fallback ranking
--          directly inside Neon PostgreSQL 16.
-- ============================================================================

BEGIN;

-- ----------------------------------------------------------------------------
-- 1. Collaborative Co-Watch Affinity Matrix View
--    Computes film pairs watched by the same viewers with Jaccard lift score.
-- ----------------------------------------------------------------------------
CREATE OR REPLACE VIEW v_film_cowatch_affinity AS
WITH viewer_plays AS (
    SELECT DISTINCT
        COALESCE(ps."userId", ps."anonHash") AS viewer_key,
        ps."assetId"                         AS asset_id
    FROM "PlaybackSession" ps
    WHERE COALESCE(ps."userId", ps."anonHash") IS NOT NULL
      AND ps."watchDurationSec" >= 120
),
asset_totals AS (
    SELECT asset_id, COUNT(*)::NUMERIC AS viewer_count
    FROM viewer_plays
    GROUP BY asset_id
),
pairs AS (
    SELECT
        a.asset_id AS source_asset_id,
        b.asset_id AS target_asset_id,
        COUNT(*)::BIGINT AS shared_viewers
    FROM viewer_plays a
    INNER JOIN viewer_plays b
            ON a.viewer_key = b.viewer_key
           AND a.asset_id <> b.asset_id
    GROUP BY a.asset_id, b.asset_id
)
SELECT
    sa1."slug"                                                AS source_slug,
    sa2."slug"                                                AS target_slug,
    sa2."title"                                               AS target_title,
    sa2."strand"                                              AS target_strand,
    p.shared_viewers,
    ROUND(
        p.shared_viewers::NUMERIC /
        NULLIF(t1.viewer_count + t2.viewer_count - p.shared_viewers::NUMERIC, 0),
        4
    )                                                         AS jaccard_affinity
FROM pairs p
INNER JOIN asset_totals t1 ON t1.asset_id = p.source_asset_id
INNER JOIN asset_totals t2 ON t2.asset_id = p.target_asset_id
INNER JOIN "ScreeningAsset" sa1 ON sa1."id" = p.source_asset_id
INNER JOIN "ScreeningAsset" sa2 ON sa2."id" = p.target_asset_id
WHERE sa1."status" = 'PUBLISHED'
  AND sa2."status" = 'PUBLISHED'
ORDER BY source_slug, jaccard_affinity DESC, p.shared_viewers DESC;

COMMENT ON VIEW v_film_cowatch_affinity IS
'Viewer co-watch Jaccard similarity graph across published Screening Room titles (minimum 2-minute watch threshold).';

-- ----------------------------------------------------------------------------
-- 2. User Taste DNA Profile Aggregator Function
--    Summarizes a registered user's dominant editorial strands, top mood tags,
--    average completed runtime, and preferred release era as structured JSONB.
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION fn_compute_user_taste_profile(p_user_id TEXT)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SET search_path = public, pg_temp
AS $$
DECLARE
    v_top_moods      TEXT[];
    v_top_strands    TEXT[];
    v_total_watched  INT := 0;
    v_completed_cnt  INT := 0;
    v_avg_year       NUMERIC := 2015;
    v_avg_runtime    NUMERIC := 60;
BEGIN
    SELECT
        COUNT(*)::INT,
        COUNT(*) FILTER (WHERE ps."completed" = TRUE)::INT,
        COALESCE(ROUND(AVG(sa."releaseYear")::NUMERIC, 1), 2015),
        COALESCE(ROUND(AVG(sa."runtimeSec" / 60.0)::NUMERIC, 1), 60)
      INTO v_total_watched, v_completed_cnt, v_avg_year, v_avg_runtime
      FROM "PlaybackSession" ps
      INNER JOIN "ScreeningAsset" sa ON sa."id" = ps."assetId"
     WHERE ps."userId" = p_user_id;

    SELECT COALESCE(ARRAY_AGG(mood ORDER BY freq DESC), ARRAY[]::TEXT[])
      INTO v_top_moods
      FROM (
          SELECT unnest(sa."moodTags") AS mood, COUNT(*) AS freq
          FROM "PlaybackSession" ps
          INNER JOIN "ScreeningAsset" sa ON sa."id" = ps."assetId"
          WHERE ps."userId" = p_user_id
          GROUP BY mood
          ORDER BY freq DESC
          LIMIT 6
      ) m;

    SELECT COALESCE(ARRAY_AGG(strand ORDER BY freq DESC), ARRAY[]::TEXT[])
      INTO v_top_strands
      FROM (
          SELECT sa."strand" AS strand, COUNT(*) AS freq
          FROM "PlaybackSession" ps
          INNER JOIN "ScreeningAsset" sa ON sa."id" = ps."assetId"
          WHERE ps."userId" = p_user_id
          GROUP BY sa."strand"
          ORDER BY freq DESC
          LIMIT 3
      ) s;

    RETURN jsonb_build_object(
        'userId', p_user_id,
        'titlesStarted', v_total_watched,
        'titlesCompleted', v_completed_cnt,
        'avgReleaseYear', v_avg_year,
        'avgRuntimeMinutes', v_avg_runtime,
        'topMoods', to_jsonb(v_top_moods),
        'topStrands', to_jsonb(v_top_strands),
        'preferModern', (v_avg_year >= 2005)
    );
END;
$$;

-- ----------------------------------------------------------------------------
-- 3. Similar Films by Mood & Genre Overlap Function
--    Fast database-level content similarity for "Continue the Screening" rails.
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION fn_similar_films_by_mood(
    p_anchor_slug TEXT,
    p_limit       INT DEFAULT 6
)
RETURNS TABLE (
    slug          TEXT,
    title         TEXT,
    release_year  INT,
    strand        TEXT,
    rating        DOUBLE PRECISION,
    shared_moods  INT,
    match_score   NUMERIC
)
LANGUAGE sql
STABLE
SET search_path = public, pg_temp
AS $$
    WITH anchor AS (
        SELECT "id", "strand", "moodTags", "genresEn", "releaseYear"
        FROM "ScreeningAsset"
        WHERE "slug" = BTRIM(p_anchor_slug)
        LIMIT 1
    )
    SELECT
        sa."slug",
        sa."title",
        sa."releaseYear" AS release_year,
        sa."strand",
        sa."rating",
        COALESCE(
            ARRAY_LENGTH(
                ARRAY(
                    SELECT unnest(sa."moodTags")
                    INTERSECT
                    SELECT unnest(a."moodTags")
                ),
                1
            ),
            0
        )::INT AS shared_moods,
        ROUND(
            (
                COALESCE(
                    ARRAY_LENGTH(
                        ARRAY(SELECT unnest(sa."moodTags") INTERSECT SELECT unnest(a."moodTags")),
                        1
                    ),
                    0
                )::NUMERIC * 0.45
                + CASE WHEN sa."strand" = a."strand" THEN 0.35 ELSE 0.0 END
                + (LEAST(10.0, GREATEST(0.0, sa."rating"))::NUMERIC / 10.0) * 0.20
                + CASE WHEN ABS(sa."releaseYear" - a."releaseYear") <= 15 THEN 0.10 ELSE 0.0 END
            ),
            4
        ) AS match_score
    FROM "ScreeningAsset" sa
    CROSS JOIN anchor a
    WHERE sa."status" = 'PUBLISHED'
      AND sa."id" <> a."id"
    ORDER BY match_score DESC, sa."rating" DESC
    LIMIT LEAST(GREATEST(p_limit, 1), 30);
$$;

-- ----------------------------------------------------------------------------
-- 4. Personalized Screening Room Recommender for Authenticated Users
--    Excludes watched titles and blends mood overlap + strand continuity + rating.
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION fn_recommend_screening_assets(
    p_user_id TEXT,
    p_limit   INT DEFAULT 8
)
RETURNS TABLE (
    asset_id      TEXT,
    slug          TEXT,
    title         TEXT,
    release_year  INT,
    strand        TEXT,
    rating        DOUBLE PRECISION,
    score         NUMERIC
)
LANGUAGE plpgsql
STABLE
SET search_path = public, pg_temp
AS $$
DECLARE
    v_moods   TEXT[];
    v_strands TEXT[];
BEGIN
    SELECT COALESCE(ARRAY_AGG(DISTINCT mood), ARRAY[]::TEXT[])
      INTO v_moods
      FROM (
          SELECT unnest(sa."moodTags") AS mood
          FROM "PlaybackSession" ps
          INNER JOIN "ScreeningAsset" sa ON sa."id" = ps."assetId"
          WHERE ps."userId" = p_user_id
          LIMIT 25
      ) m;

    SELECT COALESCE(ARRAY_AGG(DISTINCT sa."strand"), ARRAY[]::TEXT[])
      INTO v_strands
      FROM "PlaybackSession" ps
      INNER JOIN "ScreeningAsset" sa ON sa."id" = ps."assetId"
      WHERE ps."userId" = p_user_id;

    RETURN QUERY
    SELECT
        sa."id"          AS asset_id,
        sa."slug",
        sa."title",
        sa."releaseYear" AS release_year,
        sa."strand",
        sa."rating",
        ROUND(
            (
                CASE WHEN sa."moodTags" && v_moods THEN 0.45 ELSE 0.05 END
                + CASE WHEN sa."strand" = ANY(v_strands) THEN 0.25 ELSE 0.05 END
                + (LEAST(10.0, GREATEST(0.0, sa."rating"))::NUMERIC / 10.0) * 0.20
                + CASE WHEN sa."featured" THEN 0.06 ELSE 0.0 END
                + CASE WHEN sa."directMp4Url" IS NOT NULL OR sa."hlsMasterPath" IS NOT NULL THEN 0.04 ELSE 0.0 END
            ),
            4
        ) AS score
    FROM "ScreeningAsset" sa
    WHERE sa."status" = 'PUBLISHED'
      AND NOT EXISTS (
          SELECT 1
          FROM "PlaybackSession" ps
          WHERE ps."userId" = p_user_id
            AND ps."assetId" = sa."id"
      )
    ORDER BY score DESC, sa."releaseYear" DESC, sa."rating" DESC
    LIMIT LEAST(GREATEST(p_limit, 1), 40);
END;
$$;

COMMIT;
