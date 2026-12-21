#!/usr/bin/env python3
"""Unit test suite for MoveiHub Python Media Operations Toolkit."""

from __future__ import annotations

import unittest
from pathlib import Path

from catalog_analytics import analyze_catalog, parse_catalog_file
from hls_media_probe import parse_hls_master_playlist
from recommendation_eval import DEFAULT_PERSONAS, extract_mood_map, score_candidates
from tmdb_sync_pipeline import normalize_tmdb_payload
from vtt_validator import (
    convert_srt_to_webvtt,
    format_vtt_timestamp,
    parse_vtt_timestamp,
    validate_webvtt,
)


class TestVttValidator(unittest.TestCase):
    def test_timestamp_roundtrip(self) -> None:
        ms = parse_vtt_timestamp("01:12:34.567")
        self.assertEqual(ms, 4_354_567)
        self.assertEqual(format_vtt_timestamp(ms), "01:12:34.567")

    def test_valid_webvtt_passes(self) -> None:
        sample = (
            "WEBVTT\n\n"
            "00:00:01.000 --> 00:00:04.200\n"
            "Welcome to the MoveiHub Screening Room.\n\n"
            "00:00:05.000 --> 00:00:08.500\n"
            "Zero ads. Curated legal cinema.\n"
        )
        report = validate_webvtt(sample, source="sample.vtt")
        self.assertTrue(report.is_valid)
        self.assertEqual(report.cue_count, 2)
        self.assertEqual(len(report.errors), 0)

    def test_detects_missing_header_and_overlap(self) -> None:
        bad_header = validate_webvtt("00:00:01.000 --> 00:00:02.000\nHi\n")
        self.assertFalse(bad_header.is_valid)
        self.assertEqual(bad_header.errors[0].code, "MISSING_WEBVTT_HEADER")

        overlapping = (
            "WEBVTT\n\n"
            "00:00:01.000 --> 00:00:04.000\nLine one\n\n"
            "00:00:03.500 --> 00:00:06.000\nLine two\n"
        )
        overlap_report = validate_webvtt(overlapping)
        self.assertTrue(overlap_report.is_valid)
        self.assertTrue(any(w.code == "OVERLAPPING_CUES" for w in overlap_report.warnings))

    def test_srt_to_webvtt_conversion(self) -> None:
        srt = (
            "1\n"
            "00:00:02,250 --> 00:00:05,750\n"
            "MoveiHub Cinema Intelligence.\n\n"
            "2\n"
            "00:00:06,000 --> 00:00:09,100\n"
            "Available globally.\n"
        )
        vtt = convert_srt_to_webvtt(srt)
        self.assertTrue(vtt.startswith("WEBVTT\n"))
        report = validate_webvtt(vtt)
        self.assertTrue(report.is_valid)
        self.assertEqual(report.cue_count, 2)


class TestHlsMasterParser(unittest.TestCase):
    def test_parses_adaptive_variants_sorted_by_bitrate(self) -> None:
        manifest = (
            "#EXTM3U\n"
            "#EXT-X-VERSION:3\n"
            '#EXT-X-STREAM-INF:BANDWIDTH=1200000,RESOLUTION=854x480,CODECS="avc1.4d401f,mp4a.40.2"\n'
            "480p/video.m3u8\n"
            '#EXT-X-STREAM-INF:BANDWIDTH=5200000,RESOLUTION=1920x1080,CODECS="avc1.640028,mp4a.40.2"\n'
            "1080p/video.m3u8\n"
        )
        variants = parse_hls_master_playlist(manifest)
        self.assertEqual(len(variants), 2)
        self.assertEqual(variants[0].resolution, "1920x1080")
        self.assertEqual(variants[1].resolution, "854x480")


class TestCatalogAnalytics(unittest.TestCase):
    def test_live_repository_catalog_passes_governance(self) -> None:
        repo_root = Path(__file__).resolve().parents[2]
        entries = []
        for name in ("catalog.ts", "modern-catalog.ts"):
            path = repo_root / "lib" / "watch" / name
            if path.exists():
                entries.extend(parse_catalog_file(path))
        self.assertGreaterEqual(len(entries), 60)
        summary = analyze_catalog(entries)
        governance = summary["governance"]
        assert isinstance(governance, dict)
        self.assertTrue(governance["passed"], msg=f"Governance failure: {governance}")


class TestRecommendationAndTmdbSync(unittest.TestCase):
    def test_taste_dna_recommender_returns_diverse_ranked_picks(self) -> None:
        repo_root = Path(__file__).resolve().parents[2]
        entries = []
        for name in ("catalog.ts", "modern-catalog.ts"):
            path = repo_root / "lib" / "watch" / name
            if path.exists():
                entries.extend(parse_catalog_file(path))
        mood_map = extract_mood_map(repo_root)
        picks = score_candidates(entries, mood_map, DEFAULT_PERSONAS[0], top_k=5)
        self.assertEqual(len(picks), 5)
        self.assertEqual(len({p.slug for p in picks}), 5)

    def test_normalize_tmdb_payload_extracts_director_and_providers(self) -> None:
        raw = {
            "id": 603,
            "title": "The Matrix",
            "original_title": "The Matrix",
            "release_date": "1999-03-30",
            "runtime": 136,
            "vote_average": 8.21,
            "poster_path": "/poster.jpg",
            "backdrop_path": "/backdrop.jpg",
            "overview": "A computer hacker learns about the nature of reality.",
            "genres": [{"id": 28, "name": "Action"}, {"id": 878, "name": "Science Fiction"}],
            "credits": {"crew": [{"job": "Director", "name": "Lana Wachowski"}]},
            "watch/providers": {
                "results": {
                    "ID": {"flatrate": [{"provider_name": "Netflix"}]},
                    "SG": {"flatrate": [{"provider_name": "Max"}]},
                }
            },
        }
        film = normalize_tmdb_payload(raw, regions=("ID", "SG"))
        self.assertEqual(film.release_year, 1999)
        self.assertEqual(film.director, "Lana Wachowski")
        self.assertEqual(film.watch_providers["ID"], ["Netflix"])
        self.assertEqual(film.watch_providers["SG"], ["Max"])


if __name__ == "__main__":
    unittest.main()
