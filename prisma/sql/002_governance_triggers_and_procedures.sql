-- ============================================================================
-- MoveiHub Rights Governance Triggers, Stored Procedures & Performance Indexes
-- File: prisma/sql/002_governance_triggers_and_procedures.sql
-- Purpose: Enforces Creative Commons Non-Commercial (CC BY-NC-SA) invariants
--          at the database layer, provides an atomic DMCA/Rights takedown
--          procedure with immutable audit logging, and adds partial/GIN indexes.
-- ============================================================================

BEGIN;

-- ----------------------------------------------------------------------------
-- 1. Performance & Discovery Partial / GIN Indexes
--    Accelerates published Screening Room reads, mood-tag vector lookups,
--    and pending Creator Portal / Release Alert queues without bloating writes.
-- ----------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_screening_asset_published_featured
    ON "ScreeningAsset" ("featured" DESC, "rating" DESC, "releaseYear" DESC)
    WHERE "status" = 'PUBLISHED';

CREATE INDEX IF NOT EXISTS idx_screening_asset_mood_tags_gin
    ON "ScreeningAsset" USING GIN ("moodTags");

CREATE INDEX IF NOT EXISTS idx_screening_asset_genres_en_gin
    ON "ScreeningAsset" USING GIN ("genresEn");

CREATE INDEX IF NOT EXISTS idx_rights_license_territories_gin
    ON "RightsLicense" USING GIN ("allowedTerritories");

CREATE INDEX IF NOT EXISTS idx_creator_submission_pending_queue
    ON "CreatorSubmission" ("createdAt" ASC)
    WHERE "reviewStatus" IN ('PENDING', 'UNDER_REVIEW');

CREATE INDEX IF NOT EXISTS idx_release_alert_unsent_region
    ON "ReleaseAlert" ("region", "tmdbId", "mediaType")
    WHERE "notifiedAt" IS NULL;

CREATE INDEX IF NOT EXISTS idx_takedown_audit_unresolved
    ON "TakedownAuditLog" ("receivedAt" ASC)
    WHERE "resolvedAt" IS NULL;

-- ----------------------------------------------------------------------------
-- 2. Database-Level Guardrail: Creative Commons Non-Commercial (CC_BY_NC_SA)
--    Prevents accidental monetization of CC BY-NC-SA films via PRO/TVOD
--    tiers or non-zero pricing, regardless of application-layer code paths.
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION fn_enforce_cc_nc_rights_license()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
DECLARE
    v_access_tier "AccessTier";
    v_price_minor INT;
BEGIN
    IF NEW."licenseType" = 'CC_BY_NC_SA' THEN
        IF NEW."isCommercialAllowed" = TRUE THEN
            RAISE EXCEPTION
                'Rights governance violation: CC_BY_NC_SA license requires isCommercialAllowed = FALSE (assetId=%).',
                NEW."assetId"
                USING ERRCODE = 'check_violation';
        END IF;

        SELECT "accessTier", "priceMinor"
          INTO v_access_tier, v_price_minor
          FROM "ScreeningAsset"
         WHERE "id" = NEW."assetId";

        IF FOUND AND (v_access_tier <> 'FREE' OR COALESCE(v_price_minor, 0) > 0) THEN
            RAISE EXCEPTION
                'Rights governance violation: CC_BY_NC_SA asset (%) cannot use accessTier=% or priceMinor=%.',
                NEW."assetId", v_access_tier, v_price_minor
                USING ERRCODE = 'check_violation';
        END IF;
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_enforce_cc_nc_rights_license ON "RightsLicense";
CREATE TRIGGER trg_enforce_cc_nc_rights_license
    BEFORE INSERT OR UPDATE OF "licenseType", "isCommercialAllowed"
    ON "RightsLicense"
    FOR EACH ROW
    EXECUTE FUNCTION fn_enforce_cc_nc_rights_license();

CREATE OR REPLACE FUNCTION fn_enforce_cc_nc_screening_asset()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
DECLARE
    v_license_type "LicenseCategory";
BEGIN
    SELECT "licenseType"
      INTO v_license_type
      FROM "RightsLicense"
     WHERE "assetId" = NEW."id";

    IF FOUND AND v_license_type = 'CC_BY_NC_SA' THEN
        IF NEW."accessTier" <> 'FREE' OR COALESCE(NEW."priceMinor", 0) > 0 THEN
            RAISE EXCEPTION
                'Rights governance violation: ScreeningAsset "%" is licensed under CC_BY_NC_SA and must remain FREE with priceMinor = 0.',
                NEW."slug"
                USING ERRCODE = 'check_violation';
        END IF;
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_enforce_cc_nc_screening_asset ON "ScreeningAsset";
CREATE TRIGGER trg_enforce_cc_nc_screening_asset
    BEFORE UPDATE OF "accessTier", "priceMinor"
    ON "ScreeningAsset"
    FOR EACH ROW
    EXECUTE FUNCTION fn_enforce_cc_nc_screening_asset();

-- ----------------------------------------------------------------------------
-- 3. Atomic DMCA / Copyright Takedown Procedure
--    Immediately transitions an asset to TAKEDOWN status and appends an
--    immutable audit record in a single transaction, returning JSONB metadata.
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION fn_execute_rights_takedown(
    p_asset_slug TEXT,
    p_claimant   TEXT,
    p_reason     TEXT,
    p_action     TEXT DEFAULT 'IMMEDIATE_TAKEDOWN_EXECUTED'
)
RETURNS JSONB
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
DECLARE
    v_asset_id   TEXT;
    v_prev_state "ScreeningStatus";
    v_log_id     TEXT;
BEGIN
    IF p_asset_slug IS NULL OR BTRIM(p_asset_slug) = '' THEN
        RAISE EXCEPTION 'p_asset_slug is required' USING ERRCODE = 'invalid_parameter_value';
    END IF;

    IF p_claimant IS NULL OR BTRIM(p_claimant) = '' THEN
        RAISE EXCEPTION 'p_claimant is required' USING ERRCODE = 'invalid_parameter_value';
    END IF;

    IF p_reason IS NULL OR BTRIM(p_reason) = '' THEN
        RAISE EXCEPTION 'p_reason is required' USING ERRCODE = 'invalid_parameter_value';
    END IF;

    SELECT "id", "status"
      INTO v_asset_id, v_prev_state
      FROM "ScreeningAsset"
     WHERE "slug" = BTRIM(p_asset_slug)
       FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'ScreeningAsset not found for slug "%"', p_asset_slug
            USING ERRCODE = 'no_data_found';
    END IF;

    UPDATE "ScreeningAsset"
       SET "status"    = 'TAKEDOWN',
           "featured"  = FALSE,
           "updatedAt" = NOW()
     WHERE "id" = v_asset_id;

    v_log_id := 'tkd_' || SUBSTRING(MD5(v_asset_id || clock_timestamp()::TEXT || random()::TEXT) FROM 1 FOR 20);

    INSERT INTO "TakedownAuditLog" (
        "id",
        "assetId",
        "claimant",
        "reason",
        "receivedAt",
        "resolvedAt",
        "actionTaken"
    )
    VALUES (
        v_log_id,
        v_asset_id,
        BTRIM(p_claimant),
        BTRIM(p_reason),
        NOW(),
        NOW(),
        BTRIM(p_action)
    );

    RETURN jsonb_build_object(
        'auditLogId', v_log_id,
        'assetId', v_asset_id,
        'slug', BTRIM(p_asset_slug),
        'previousStatus', v_prev_state::TEXT,
        'newStatus', 'TAKEDOWN',
        'executedAt', NOW()
    );
END;
$$;

-- ----------------------------------------------------------------------------
-- 4. Parameterized Creator Payout Calculator (70/30 Exact Integer Split)
--    Computes settlement lines for any closed billing window and currency.
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION fn_calculate_creator_payouts(
    p_period_start TIMESTAMPTZ,
    p_period_end   TIMESTAMPTZ,
    p_currency     TEXT DEFAULT 'IDR'
)
RETURNS TABLE (
    rights_holder_name    TEXT,
    paid_transaction_cnt  BIGINT,
    gross_amount_minor    BIGINT,
    creator_payout_minor  BIGINT,
    platform_fee_minor    BIGINT,
    currency              TEXT
)
LANGUAGE plpgsql
STABLE
SET search_path = public, pg_temp
AS $$
BEGIN
    IF p_period_end <= p_period_start THEN
        RAISE EXCEPTION 'p_period_end must be greater than p_period_start'
            USING ERRCODE = 'invalid_parameter_value';
    END IF;

    RETURN QUERY
    SELECT
        COALESCE(rl."rightsHolderName", 'MoveiHub Platform')                     AS rights_holder_name,
        COUNT(tx."id")::BIGINT                                                   AS paid_transaction_cnt,
        COALESCE(SUM(tx."amountMinor"), 0)::BIGINT                               AS gross_amount_minor,
        ((COALESCE(SUM(tx."amountMinor"), 0) * 70) / 100)::BIGINT                AS creator_payout_minor,
        (
            COALESCE(SUM(tx."amountMinor"), 0)
            - ((COALESCE(SUM(tx."amountMinor"), 0) * 70) / 100)
        )::BIGINT                                                                AS platform_fee_minor,
        UPPER(p_currency)                                                        AS currency
    FROM "TvodTransaction" tx
    LEFT JOIN "ScreeningAsset" sa ON sa."id" = tx."assetId"
    LEFT JOIN "RightsLicense" rl  ON rl."assetId" = sa."id"
    WHERE tx."status" = 'PAID'
      AND UPPER(tx."currency") = UPPER(p_currency)
      AND tx."createdAt" >= p_period_start
      AND tx."createdAt" < p_period_end
    GROUP BY COALESCE(rl."rightsHolderName", 'MoveiHub Platform')
    ORDER BY gross_amount_minor DESC;
END;
$$;

COMMIT;
