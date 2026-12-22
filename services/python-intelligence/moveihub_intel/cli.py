#!/usr/bin/env python3
"""Command-line entry point for the MoveiHub Python Intelligence Service."""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

from .hls_transcode_planner import AbrLadderPlanner
from .seo_geo_auditor import SeoGeoAuditor
from .taste_dna_engine import TasteDnaEngine, ViewerTasteVector


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        prog="moveihub-intel",
        description="MoveiHub Cinema Intelligence CLI (Taste DNA, SEO/GEO audit, ABR CDN forecast).",
    )
    sub = parser.add_subparsers(dest="command", required=True)

    rec = sub.add_parser("recommend", help="Generate Taste DNA recommendations from live JSON catalogs")
    rec.add_argument("--moods", default="scifi,suspense", help="Comma-separated mood tags")
    rec.add_argument("--categories", default="scifi,animation", help="Comma-separated categories")
    rec.add_argument("--top-k", type=int, default=6)
    rec.add_argument("--root", type=Path, default=Path(__file__).resolve().parents[3])

    seo = sub.add_parser("seo-audit", help="Run SEO/GEO audit over all Screening Room films")
    seo.add_argument("--root", type=Path, default=Path(__file__).resolve().parents[3])

    cdn = sub.add_parser("cdn-budget", help="Forecast Bunny Stream monthly storage & egress budget")
    cdn.add_argument("--catalog-hours", type=float, default=65.0)
    cdn.add_argument("--stream-hours", type=float, default=2000.0)
    cdn.add_argument("--asia-share", type=float, default=0.7)

    return parser


def main(argv: list[str] | None = None) -> int:
    args = build_parser().parse_args(argv)

    if args.command == "recommend":
        engine = TasteDnaEngine.from_json_files(
            [args.root / "data" / "catalog-modern.json", args.root / "data" / "catalog-core.json"]
        )
        profile = ViewerTasteVector(
            viewer_id="cli-preview",
            liked_moods=tuple(m.strip() for m in args.moods.split(",") if m.strip()),
            liked_categories=tuple(c.strip() for c in args.categories.split(",") if c.strip()),
        )
        picks = engine.recommend(profile, top_k=args.top_k)
        print(json.dumps([p.__dict__ for p in picks], indent=2))
        return 0

    if args.command == "seo-audit":
        films = []
        for name in ("catalog-modern.json", "catalog-core.json"):
            path = args.root / "data" / name
            if path.exists():
                films.extend(json.loads(path.read_text(encoding="utf-8")))
        report = SeoGeoAuditor().audit_catalog_pages(films)
        print(json.dumps(report.__dict__, indent=2))
        return 0 if report.score == 100.0 else 1

    if args.command == "cdn-budget":
        est = AbrLadderPlanner().estimate_monthly_cdn_cost(
            catalog_hours=args.catalog_hours,
            monthly_stream_hours=args.stream_hours,
            asia_traffic_share=args.asia_share,
        )
        print(json.dumps(est.__dict__, indent=2))
        return 0

    return 2


if __name__ == "__main__":
    raise SystemExit(main())
