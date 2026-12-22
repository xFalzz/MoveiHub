-- ============================================================================
-- MoveiHub Creator Royalty Settlement, License Expiry & Submission Audit Ledger
-- File: prisma/sql/006_creator_settlement_and_audit_ledger.sql
-- Purpose: Production financial settlement procedures (exact integer minor
--          units), refund clawback reconciliation, license expiry alerting,
--          and creator submission workflow state-machine validation triggers.
-- ============================================================================

BEGIN;

-- ----------------------------------------------------------------------------
-- 1. Creator Submission State-Machine Validation Trigger
--    Guarantees every APPROVED submission has verified rights declaration
--    and prevents illegal direct jumps from REJECTED back to APPROVED without review.
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION fn_validate_creator_submission_transition()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
BEGIN
    IF NEW."reviewStatus" = 'APPROVED' AND NEW."rightsDeclarationAccepted" <> TRUE THEN
        RAISE EXCEPTION
            'Creator submission "%" cannot be APPROVED without rightsDeclarationAccepted = TRUE.',
            NEW."id"
            USING ERRCODE = 'check_violation';
    END IF;

    IF TG_OP = 'UPDATE' AND OLD."reviewStatus" = 'REJECTED' AND NEW."reviewStatus" = 'APPROVED' THEN
        RAISE EXCEPTION
            'Creator submission "%" must move through UNDER_REVIEW before re-approval.',
            NEW."id"
            USING ERRCODE = 'check_violation';
    END IF;

    IF NEW."runtimeMinutes" <= 0 OR NEW."runtimeMinutes" > 600 THEN
        RAISE EXCEPTION
            'Creator submission runtimeMinutes (%) out of valid cinema bounds (1..600).',
            NEW."runtimeMinutes"
            USING ERRCODE = 'check_violation';
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_validate_creator_submission_transition ON "CreatorSubmission";
CREATE TRIGGER trg_validate_creator_submission_transition
    BEFORE INSERT OR UPDATE ON "CreatorSubmission"
    FOR EACH ROW
    EXECUTE FUNCTION fn_validate_creator_submission_transition();

-- ----------------------------------------------------------------------------
-- 2. Upcoming License Expiration Alert Function
--    Lists published Screening Room titles whose distribution contract expires
--    within `p_horizon_days` (default 60 days), ordered by urgency.
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION fn_list_expiring_licenses(p_horizon_days INT DEFAULT 60)
RETURNS TABLE (
    asset_id         TEXT,
    slug             TEXT,
    title            TEXT,
    rights_holder    TEXT,
    license_type     TEXT,
    valid_until      TIMESTAMPTZ,
    days_remaining   INT,
    is_expired       BOOLEAN
)
LANGUAGE sql
STABLE
SET search_path = public, pg_temp
AS $$
    SELECT
        sa."id"                                                              AS asset_id,
        sa."slug",
        sa."title",
        rl."rightsHolderName"                                                AS rights_holder,
        rl."licenseType"::TEXT                                               AS license_type,
        rl."validUntil"                                                      AS valid_until,
        FLOOR(EXTRACT(EPOCH FROM (rl."validUntil" - NOW())) / 86400.0)::INT  AS days_remaining,
        (rl."validUntil" < NOW())                                            AS is_expired
    FROM "ScreeningAsset" sa
    INNER JOIN "RightsLicense" rl ON rl."assetId" = sa."id"
    WHERE sa."status" = 'PUBLISHED'
      AND rl."validUntil" IS NOT NULL
      AND rl."validUntil" <= NOW() + MAKE_INTERVAL(days => GREATEST(1, p_horizon_days))
    ORDER BY rl."validUntil" ASC;
$$;

-- ----------------------------------------------------------------------------
-- 3. Monthly Creator Settlement Statement with Refund Clawback Accounting
--    Computes gross PAID revenue minus REFUNDED clawbacks, returning exact
--    70% creator share and 30% platform share with zero floating-point error.
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION fn_generate_monthly_settlement_report(
    p_year     INT,
    p_month    INT,
    p_currency TEXT DEFAULT 'IDR'
)
RETURNS TABLE (
    rights_holder        TEXT,
    currency             TEXT,
    paid_orders          BIGINT,
    refunded_orders      BIGINT,
    gross_paid_minor     BIGINT,
    refund_clawback_minor BIGINT,
    net_revenue_minor    BIGINT,
    creator_payout_minor BIGINT,
    platform_fee_minor   BIGINT
)
LANGUAGE plpgsql
STABLE
SET search_path = public, pg_temp
AS $$
DECLARE
    v_start TIMESTAMPTZ;
    v_end   TIMESTAMPTZ;
BEGIN
    IF p_month < 1 OR p_month > 12 THEN
        RAISE EXCEPTION 'Invalid settlement month: % (expected 1..12)', p_month
            USING ERRCODE = 'invalid_parameter_value';
    END IF;

    v_start := make_timestamptz(p_year, p_month, 1, 0, 0, 0, 'UTC');
    v_end   := v_start + INTERVAL '1 month';

    RETURN QUERY
    WITH scoped AS (
        SELECT
            COALESCE(rl."rightsHolderName", 'MoveiHub Platform') AS holder,
            tx."status",
            tx."amountMinor"
        FROM "TvodTransaction" tx
        LEFT JOIN "ScreeningAsset" sa ON sa."id" = tx."assetId"
        LEFT JOIN "RightsLicense" rl  ON rl."assetId" = sa."id"
        WHERE UPPER(tx."currency") = UPPER(p_currency)
          AND tx."createdAt" >= v_start
          AND tx."createdAt" < v_end
          AND tx."status" IN ('PAID', 'REFUNDED')
    ),
    rolled AS (
        SELECT
            holder,
            COUNT(*) FILTER (WHERE "status" = 'PAID')::BIGINT     AS paid_cnt,
            COUNT(*) FILTER (WHERE "status" = 'REFUNDED')::BIGINT AS refund_cnt,
            COALESCE(SUM("amountMinor") FILTER (WHERE "status" = 'PAID'), 0)::BIGINT     AS gross_paid,
            COALESCE(SUM("amountMinor") FILTER (WHERE "status" = 'REFUNDED'), 0)::BIGINT AS gross_refund
        FROM scoped
        GROUP BY holder
    )
    SELECT
        r.holder                                                     AS rights_holder,
        UPPER(p_currency)                                            AS currency,
        r.paid_cnt                                                   AS paid_orders,
        r.refund_cnt                                                 AS refunded_orders,
        r.gross_paid                                                 AS gross_paid_minor,
        r.gross_refund                                               AS refund_clawback_minor,
        GREATEST(0::BIGINT, r.gross_paid - r.gross_refund)           AS net_revenue_minor,
        ((GREATEST(0::BIGINT, r.gross_paid - r.gross_refund) * 70) / 100)::BIGINT AS creator_payout_minor,
        (
            GREATEST(0::BIGINT, r.gross_paid - r.gross_refund)
            - ((GREATEST(0::BIGINT, r.gross_paid - r.gross_refund) * 70) / 100)
        )::BIGINT                                                    AS platform_fee_minor
    FROM rolled r
    ORDER BY net_revenue_minor DESC;
END;
$$;

-- ----------------------------------------------------------------------------
-- 4. Duplicate Idempotency & Orphan Rights Integrity View
--    Flags any ScreeningAsset missing a RightsLicense or stuck in DRAFT > 30d.
-- ----------------------------------------------------------------------------
CREATE OR REPLACE VIEW v_rights_governance_exceptions AS
SELECT
    sa."id"          AS asset_id,
    sa."slug",
    sa."title",
    sa."status"::TEXT AS status,
    CASE
        WHEN rl."id" IS NULL THEN 'MISSING_RIGHTS_LICENSE'
        WHEN rl."licenseType" = 'CC_BY_NC_SA' AND (rl."isCommercialAllowed" = TRUE OR sa."accessTier" <> 'FREE')
            THEN 'CC_NC_COMMERCIAL_VIOLATION'
        WHEN rl."validUntil" IS NOT NULL AND rl."validUntil" < NOW() AND sa."status" = 'PUBLISHED'
            THEN 'EXPIRED_PUBLISHED_LICENSE'
        WHEN sa."status" = 'DRAFT' AND sa."updatedAt" < NOW() - INTERVAL '30 days'
            THEN 'STALE_DRAFT_OVER_30D'
        ELSE 'OK'
    END              AS exception_code,
    sa."updatedAt"   AS last_updated_at
FROM "ScreeningAsset" sa
LEFT JOIN "RightsLicense" rl ON rl."assetId" = sa."id"
WHERE rl."id" IS NULL
   OR (rl."licenseType" = 'CC_BY_NC_SA' AND (rl."isCommercialAllowed" = TRUE OR sa."accessTier" <> 'FREE'))
   OR (rl."validUntil" IS NOT NULL AND rl."validUntil" < NOW() AND sa."status" = 'PUBLISHED')
   OR (sa."status" = 'DRAFT' AND sa."updatedAt" < NOW() - INTERVAL '30 days');

COMMENT ON VIEW v_rights_governance_exceptions IS
'Zero-tolerance exception queue highlighting missing licenses, expired published rights, or CC BY-NC-SA violations.';

COMMIT;
