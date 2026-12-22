"""MoveiHub TVOD 70/30 Creator Revenue Settlement Ledger (Exact Integer Minor Units).

Implements double-entry monetary settlement arithmetic strictly in integer
minor units (e.g., IDR rupiah or USD cents) with zero floating-point drift,
idempotency deduplication, gateway fee accounting, and refund clawbacks.
"""

from __future__ import annotations

from collections import defaultdict
from dataclasses import dataclass
from typing import Sequence


@dataclass(frozen=True)
class TvodOrder:
    """Single immutable TVOD or Pro transaction event."""

    idempotency_key: str
    rights_holder: str
    asset_slug: str
    amount_minor: int
    currency: str
    gateway: str
    status: str  # PAID | REFUNDED | PENDING | EXPIRED
    gateway_fee_minor: int = 0


@dataclass(frozen=True)
class CurrencySplit:
    """Reconciled settlement line for one rights holder in one currency."""

    rights_holder: str
    currency: str
    paid_count: int
    refunded_count: int
    gross_minor: int
    gateway_fees_minor: int
    net_distributable_minor: int
    creator_payout_minor: int
    platform_share_minor: int


class CreatorSettlementLedger:
    """Exact integer 70/30 net revenue split calculator with idempotency protection."""

    def __init__(self, creator_share_bps: int = 7000) -> None:
        if not (0 <= creator_share_bps <= 10_000):
            raise ValueError("creator_share_bps must be between 0 and 10000 (basis points)")
        self.creator_share_bps = creator_share_bps

    def compute_settlements(self, orders: Sequence[TvodOrder]) -> list[CurrencySplit]:
        """Deduplicate by idempotency key and calculate exact integer minor-unit splits."""
        seen_keys: set[str] = set()
        buckets: dict[tuple[str, str], dict[str, int]] = defaultdict(
            lambda: {"paid": 0, "refunded": 0, "gross": 0, "fees": 0}
        )

        for order in orders:
            if not order.idempotency_key.strip():
                raise ValueError("Every TVOD order must include a non-empty idempotency_key")
            if order.idempotency_key in seen_keys:
                continue
            seen_keys.add(order.idempotency_key)

            if order.amount_minor < 0 or order.gateway_fee_minor < 0:
                raise ValueError(f"Negative monetary amount in order {order.idempotency_key}")

            key = (order.rights_holder.strip() or "MoveiHub Platform", order.currency.strip().upper())
            status = order.status.upper()

            if status == "PAID":
                buckets[key]["paid"] += 1
                buckets[key]["gross"] += order.amount_minor
                buckets[key]["fees"] += order.gateway_fee_minor
            elif status == "REFUNDED":
                buckets[key]["refunded"] += 1
                buckets[key]["gross"] -= order.amount_minor

        results: list[CurrencySplit] = []
        for (holder, currency), totals in sorted(buckets.items()):
            net = max(0, totals["gross"] - totals["fees"])
            creator_payout = (net * self.creator_share_bps) // 10_000
            platform_share = net - creator_payout
            results.append(
                CurrencySplit(
                    rights_holder=holder,
                    currency=currency,
                    paid_count=totals["paid"],
                    refunded_count=totals["refunded"],
                    gross_minor=totals["gross"],
                    gateway_fees_minor=totals["fees"],
                    net_distributable_minor=net,
                    creator_payout_minor=creator_payout,
                    platform_share_minor=platform_share,
                )
            )
        return results

    @staticmethod
    def verify_zero_rounding_leak(splits: Sequence[CurrencySplit]) -> bool:
        """Assert that creator_payout + platform_share == net_distributable for every line."""
        return all(
            (s.creator_payout_minor + s.platform_share_minor) == s.net_distributable_minor
            for s in splits
        )
