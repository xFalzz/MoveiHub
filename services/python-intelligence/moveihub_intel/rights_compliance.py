"""MoveiHub OTT Rights Compliance, Geo-Fencing & License Governance Engine.

Enforces MoveiHub's 100% legal zero-ad streaming policy in Python:
  - License tier matrix (`public_domain`, `cc_zero`, `cc_by`, `cc_by_nc_sa`,
    `studio_free`, `direct_non_exclusive`, `svod_aggregator`)
  - Hard Non-Commercial guardrail (`cc_by_nc_sa` cannot be placed behind PRO/TVOD)
  - ISO-3166 territory geo-fencing and license expiration horizon alerts
  - DMCA / Copyright takedown SLA deadline calculation (24h urgent window)
"""

from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
from typing import Sequence

VALID_LICENSES = frozenset(
    {
        "public_domain",
        "cc_zero",
        "cc_by",
        "cc_by_sa",
        "cc_by_nc_sa",
        "studio_free",
        "direct_non_exclusive",
        "svod_aggregator",
    }
)

COMMERCIAL_ELIGIBLE = frozenset(
    {
        "public_domain",
        "cc_zero",
        "cc_by",
        "cc_by_sa",
        "direct_non_exclusive",
        "svod_aggregator",
    }
)


@dataclass(frozen=True)
class RightsRecord:
    """Rights metadata attached to a Screening Room asset."""

    slug: str
    license_type: str
    rights_holder: str
    access_tier: str = "FREE"  # FREE | PRO | TVOD
    price_minor: int = 0
    is_commercial_allowed: bool = True
    allowed_territories: tuple[str, ...] = ("GLOBAL",)
    blocked_territories: tuple[str, ...] = ()
    valid_from: datetime | None = None
    valid_until: datetime | None = None
    attribution_required: bool = True
    status: str = "PUBLISHED"  # DRAFT | PUBLISHED | TAKEDOWN


@dataclass(frozen=True)
class ComplianceDecision:
    """Result of evaluating playback or publication legality."""

    slug: str
    allowed: bool
    reasons: tuple[str, ...]
    warnings: tuple[str, ...]
    requires_attribution: bool


class LicensePolicyEngine:
    """Deterministic rights evaluator for publish-time and playback-time gates."""

    def evaluate_publication(self, record: RightsRecord, now: datetime | None = None) -> ComplianceDecision:
        """Audit whether a film record satisfies legal publication invariants."""
        ref_now = now or datetime.now(timezone.utc)
        errors: list[str] = []
        warnings: list[str] = []

        if record.status == "TAKEDOWN":
            errors.append("Asset is under active copyright TAKEDOWN lock.")

        if record.license_type not in VALID_LICENSES:
            errors.append(f"Unsupported license category: {record.license_type!r}.")

        if not record.rights_holder.strip():
            errors.append("Rights holder attribution name is required.")

        if record.license_type == "cc_by_nc_sa":
            if record.is_commercial_allowed:
                errors.append("CC BY-NC-SA assets must set is_commercial_allowed=False.")
            if record.access_tier.upper() != "FREE" or record.price_minor > 0:
                errors.append("CC BY-NC-SA assets cannot be gated behind PRO/TVOD paywalls.")

        if record.access_tier.upper() in ("PRO", "TVOD") and record.license_type not in COMMERCIAL_ELIGIBLE:
            errors.append(f"License '{record.license_type}' is not cleared for commercial {record.access_tier} tier.")

        if record.valid_from and ref_now < record.valid_from:
            errors.append(f"License window has not opened yet (starts {record.valid_from.isoformat()}).")

        if record.valid_until:
            if ref_now >= record.valid_until:
                errors.append(f"License expired on {record.valid_until.isoformat()}.")
            elif record.valid_until - ref_now <= timedelta(days=30):
                warnings.append(f"License expires within 30 days ({record.valid_until.date().isoformat()}).")

        if not record.allowed_territories:
            errors.append("At least one allowed territory (or 'GLOBAL') must be declared.")

        requires_attr = record.license_type in ("cc_by", "cc_by_sa", "cc_by_nc_sa", "studio_free", "direct_non_exclusive")
        return ComplianceDecision(
            slug=record.slug,
            allowed=len(errors) == 0,
            reasons=tuple(errors),
            warnings=tuple(warnings),
            requires_attribution=requires_attr,
        )

    def evaluate_territory_playback(
        self,
        record: RightsRecord,
        country_code: str,
        now: datetime | None = None,
    ) -> ComplianceDecision:
        """Check publication legality plus ISO-3166 country geo-fence rules."""
        pub = self.evaluate_publication(record, now=now)
        if not pub.allowed:
            return pub

        iso = country_code.strip().upper()
        if len(iso) != 2 or not iso.isalpha():
            return ComplianceDecision(
                slug=record.slug,
                allowed=False,
                reasons=("Invalid ISO-3166 country code.",),
                warnings=pub.warnings,
                requires_attribution=pub.requires_attribution,
            )

        blocked = {c.upper() for c in record.blocked_territories}
        allowed = {c.upper() for c in record.allowed_territories}

        if iso in blocked:
            return ComplianceDecision(
                slug=record.slug,
                allowed=False,
                reasons=(f"Playback restricted in territory '{iso}' by rights agreement.",),
                warnings=pub.warnings,
                requires_attribution=pub.requires_attribution,
            )

        if "GLOBAL" not in allowed and iso not in allowed:
            return ComplianceDecision(
                slug=record.slug,
                allowed=False,
                reasons=(f"Territory '{iso}' is outside licensed distribution regions.",),
                warnings=pub.warnings,
                requires_attribution=pub.requires_attribution,
            )

        return pub

    def forecast_expirations(
        self,
        records: Sequence[RightsRecord],
        horizon_days: int = 60,
        now: datetime | None = None,
    ) -> list[dict[str, object]]:
        """Return licenses expiring within `horizon_days` ordered by urgency."""
        ref_now = now or datetime.now(timezone.utc)
        cutoff = ref_now + timedelta(days=horizon_days)
        upcoming: list[dict[str, object]] = []

        for rec in records:
            if rec.valid_until is None:
                continue
            if rec.valid_until <= cutoff:
                days_left = (rec.valid_until - ref_now).days
                upcoming.append(
                    {
                        "slug": rec.slug,
                        "rights_holder": rec.rights_holder,
                        "valid_until": rec.valid_until.isoformat(),
                        "days_remaining": days_left,
                        "expired": days_left < 0,
                    }
                )
        upcoming.sort(key=lambda item: int(item["days_remaining"]))  # type: ignore[arg-type]
        return upcoming

    @staticmethod
    def compute_takedown_sla_deadline(received_at: datetime, sla_hours: int = 24) -> datetime:
        """Compute mandatory copyright takedown SLA resolution deadline in UTC."""
        utc_ts = received_at.astimezone(timezone.utc) if received_at.tzinfo else received_at.replace(tzinfo=timezone.utc)
        return utc_ts + timedelta(hours=max(1, sla_hours))
