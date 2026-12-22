"""MoveiHub Cinema Intelligence & Media Operations Package (Python 3.10+).

Zero-dependency production services powering offline Taste DNA modeling,
subtitle engineering, OTT rights compliance, adaptive HLS bitrate planning,
SEO/GEO structured-data auditing, and exact minor-unit creator royalty ledgers.
"""

from .hls_transcode_planner import AbrLadderPlanner, BitrateRung, CdnCostEstimate
from .revenue_ledger import CreatorSettlementLedger, CurrencySplit, TvodOrder
from .rights_compliance import ComplianceDecision, LicensePolicyEngine, RightsRecord
from .seo_geo_auditor import SeoGeoAuditor, SeoAuditReport
from .subtitle_studio import SubtitleCue, SubtitleQualityReport, SubtitleStudio
from .taste_dna_engine import FilmProfile, RecommendationResult, TasteDnaEngine, ViewerTasteVector

__all__ = [
    "AbrLadderPlanner",
    "BitrateRung",
    "CdnCostEstimate",
    "ComplianceDecision",
    "CreatorSettlementLedger",
    "CurrencySplit",
    "FilmProfile",
    "LicensePolicyEngine",
    "RecommendationResult",
    "RightsRecord",
    "SeoAuditReport",
    "SeoGeoAuditor",
    "SubtitleCue",
    "SubtitleQualityReport",
    "SubtitleStudio",
    "TasteDnaEngine",
    "TvodOrder",
    "ViewerTasteVector",
]
__version__ = "1.0.0"
