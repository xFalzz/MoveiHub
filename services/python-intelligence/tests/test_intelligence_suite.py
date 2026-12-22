#!/usr/bin/env python3
"""Comprehensive unittest suite for MoveiHub Python Intelligence Services."""

from __future__ import annotations

import json
import unittest
from datetime import datetime, timedelta, timezone
from pathlib import Path

from moveihub_intel import (
    AbrLadderPlanner,
    CreatorSettlementLedger,
    LicensePolicyEngine,
    RightsRecord,
    SeoGeoAuditor,
    SubtitleStudio,
    TasteDnaEngine,
    TvodOrder,
    ViewerTasteVector,
)

REPO_ROOT = Path(__file__).resolve().parents[3]


class TestTasteDnaEngine(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.engine = TasteDnaEngine.from_json_files(
            [
                REPO_ROOT / "data" / "catalog-modern.json",
                REPO_ROOT / "data" / "catalog-core.json",
            ]
        )

    def test_loads_full_catalog_and_generates_diverse_picks(self) -> None:
        self.assertGreaterEqual(self.engine.catalog_size, 65)
        profile = ViewerTasteVector(
            viewer_id="viewer-01",
            liked_moods=("scifi", "suspense"),
            liked_categories=("scifi", "animation"),
            completed_slugs=("sintel-2010",),
            prefer_modern=True,
        )
        picks = self.engine.recommend(profile, top_k=6)
        self.assertEqual(len(picks), 6)
        self.assertNotIn("sintel-2010", [p.slug for p in picks])
        self.assertEqual(len({p.slug for p in picks}), 6)

    def test_nearest_neighbors_and_summary(self) -> None:
        neighbors = self.engine.find_similar_films("sintel-2010", limit=4)
        self.assertEqual(len(neighbors), 4)
        self.assertTrue(all(sim >= 0.0 for _, sim in neighbors))
        summary = self.engine.summarize_taste_dna(
            ViewerTasteVector(viewer_id="viewer-02", completed_slugs=("sintel-2010", "charade-1963"))
        )
        self.assertEqual(summary["titles_analyzed"], 2)


class TestSubtitleStudio(unittest.TestCase):
    def test_srt_ass_vtt_and_retiming(self) -> None:
        srt = (
            "1\n00:00:01,000 --> 00:00:04,000\nWelcome to MoveiHub Screening Room.\n\n"
            "2\n00:00:05,000 --> 00:00:08,000\nZero ads, verified legal cinema.\n"
        )
        cues = SubtitleStudio.parse_srt(srt)
        self.assertEqual(len(cues), 2)

        shifted = SubtitleStudio.shift_and_scale(cues, offset_ms=500, source_fps=24.0, target_fps=24.0)
        self.assertEqual(shifted[0].start_ms, 1500)

        rendered = SubtitleStudio.render_webvtt(shifted, rewrap=True)
        reparsed = SubtitleStudio.parse_vtt(rendered)
        self.assertEqual(len(reparsed), 2)

        qc = SubtitleStudio.audit_quality(reparsed)
        self.assertTrue(qc.passed)
        self.assertEqual(qc.overlap_count, 0)

        sync = SubtitleStudio.compare_bilingual_sync(cues, cues)
        self.assertTrue(sync["aligned"])

        ass = "Dialogue: 0,0:00:02.50,0:00:05.00,Default,,0,0,0,,{\\i1}Noir Celluloid{\\i0}"
        ass_cues = SubtitleStudio.parse_ass(ass)
        self.assertEqual(len(ass_cues), 1)
        self.assertEqual(ass_cues[0].plain_text, "Noir Celluloid")


class TestRightsCompliance(unittest.TestCase):
    def test_enforces_cc_by_nc_sa_and_geo_fencing(self) -> None:
        engine = LicensePolicyEngine()
        bad_nc = RightsRecord(
            slug="nc-film",
            license_type="cc_by_nc_sa",
            rights_holder="Indie Lab",
            access_tier="PRO",
            price_minor=49000,
            is_commercial_allowed=True,
        )
        res = engine.evaluate_publication(bad_nc)
        self.assertFalse(res.allowed)
        self.assertGreaterEqual(len(res.reasons), 2)

        regional = RightsRecord(
            slug="sea-exclusive",
            license_type="direct_non_exclusive",
            rights_holder="Studio Nusantara",
            allowed_territories=("ID", "SG"),
            valid_until=datetime.now(timezone.utc) + timedelta(days=20),
        )
        self.assertTrue(engine.evaluate_territory_playback(regional, "ID").allowed)
        self.assertFalse(engine.evaluate_territory_playback(regional, "US").allowed)
        self.assertEqual(len(engine.forecast_expirations([regional], horizon_days=30)), 1)


class TestAbrPlannerSeoAndLedger(unittest.TestCase):
    def test_abr_ladder_gop_and_cost_model(self) -> None:
        planner = AbrLadderPlanner()
        ladder = planner.select_ladder(1080)
        self.assertEqual(ladder[-1].label, "1080p")
        playlist = planner.build_hls_master_playlist(ladder, subtitle_tracks=[("en", "English", "subs/en.m3u8")])
        self.assertIn("#EXTM3U", playlist)
        self.assertIn('LANGUAGE="en"', playlist)
        gop = planner.validate_gop_alignment(fps=24.0, keyframe_interval_frames=48, segment_duration_sec=4.0)
        self.assertTrue(gop["aligned"])
        cost = planner.estimate_monthly_cdn_cost(catalog_hours=80.0, monthly_stream_hours=1500.0)
        self.assertGreater(cost.total_monthly_usd, 0.0)

    def test_seo_geo_auditor_over_live_catalog(self) -> None:
        films = json.loads((REPO_ROOT / "data" / "catalog-modern.json").read_text(encoding="utf-8"))
        auditor = SeoGeoAuditor()
        report = auditor.audit_catalog_pages(films)
        self.assertEqual(report.score, 100.0, msg=f"SEO issues: {report.issues}")
        ld = auditor.build_movie_json_ld(films[0], locale="id")
        self.assertEqual(ld["@type"], "Movie")
        self.assertEqual(ld["inLanguage"], "id")

    def test_revenue_ledger_70_30_exact_integer_reconciliation(self) -> None:
        ledger = CreatorSettlementLedger(creator_share_bps=7000)
        orders = [
            TvodOrder("tx-1", "Ravacana Films", "tilik-2018", 29000, "IDR", "midtrans", "PAID", gateway_fee_minor=1000),
            TvodOrder("tx-1", "Ravacana Films", "tilik-2018", 29000, "IDR", "midtrans", "PAID", gateway_fee_minor=1000),
            TvodOrder("tx-2", "Ravacana Films", "anak-lanang-2017", 19000, "IDR", "midtrans", "PAID", gateway_fee_minor=500),
        ]
        splits = ledger.compute_settlements(orders)
        self.assertEqual(len(splits), 1)
        self.assertEqual(splits[0].paid_count, 2)  # duplicate tx-1 deduplicated
        self.assertEqual(splits[0].net_distributable_minor, 46500)
        self.assertEqual(splits[0].creator_payout_minor, 32550)
        self.assertEqual(splits[0].platform_share_minor, 13950)
        self.assertTrue(ledger.verify_zero_rounding_leak(splits))


if __name__ == "__main__":
    unittest.main()
