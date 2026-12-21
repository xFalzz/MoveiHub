#!/usr/bin/env python3
"""MoveiHub Offline 5-Layer Taste DNA & Recommendation Evaluator.

Simulates and benchmarks MoveiHub's Screening Room recommendation engine
against the live curated catalog:
  Layer 1: Editorial Mood Tag cosine/Jaccard affinity
  Layer 2: Strand & Director continuity scoring
  Layer 3: Era balance boost (prevents classic-only or modern-only echo chambers)
  Layer 4: Curatorial quality prior (Bayesian-damped rating score)
  Layer 5: Maximal Marginal Relevance (MMR) diversity reranking
"""

from __future__ import annotations

import argparse
import json
import math
import re
from dataclasses import dataclass
from pathlib import Path

from catalog_analytics import FilmEntry, parse_catalog_file


@dataclass(frozen=True)
class ViewerProfile:
    """Synthetic or exported viewer Taste DNA profile for offline evaluation."""

    name: str
    preferred_moods: tuple[str, ...]
    preferred_strands: tuple[str, ...]
    prefer_modern: bool = True
    watched_slugs: tuple[str, ...] = ()


@dataclass(frozen=True)
class ScoredCandidate:
    """Ranked recommendation candidate with transparent per-layer breakdown."""

    slug: str
    title: str
    year: int
    strand: str
    rating: float
    total_score: float
    mood_score: float
    strand_score: float
    era_score: float
    quality_score: float


def extract_mood_map(repo_root: Path) -> dict[str, set[str]]:
    """Extract per-slug mood tags directly from MoveiHub catalog files."""
    mood_map: dict[str, set[str]] = {}
    watch_dir = repo_root / "lib" / "watch"
    for name in ("catalog.ts", "modern-catalog.ts"):
        path = watch_dir / name
        if not path.exists():
            continue
        text = path.read_text(encoding="utf-8")
        matches = list(re.finditer(r"\{\s*slug:\s*['\"]([^'\"]+)['\"]", text))
        for idx, match in enumerate(matches):
            slug = match.group(1)
            start = match.start()
            end = matches[idx + 1].start() if idx + 1 < len(matches) else len(text)
            block = text[start:end]
            tags_match = re.search(r"\bmoodTags\s*:\s*\[([^\]]*)\]", block, re.DOTALL)
            if tags_match:
                tags = {t.lower() for t in re.findall(r"['\"]([^'\"]+)['\"]", tags_match.group(1))}
            else:
                tags = set()
            mood_map[slug] = tags
    return mood_map


def jaccard_similarity(left: set[str], right: set[str]) -> float:
    """Compute Jaccard similarity in [0.0, 1.0]."""
    if not left or not right:
        return 0.0
    union = left | right
    return len(left & right) / len(union) if union else 0.0


def bayesian_quality_prior(rating: float, global_mean: float = 7.4, damping: float = 0.35) -> float:
    """Normalize a 0-10 curatorial rating into a damped [0.0, 1.0] quality score."""
    clamped = max(0.0, min(10.0, rating))
    blended = (clamped * (1.0 - damping)) + (global_mean * damping)
    return round(blended / 10.0, 4)


def score_candidates(
    entries: list[FilmEntry],
    mood_map: dict[str, set[str]],
    profile: ViewerProfile,
    top_k: int = 8,
    diversity_lambda: float = 0.78,
) -> list[ScoredCandidate]:
    """Score and MMR-rerank catalog candidates for a Taste DNA viewer profile."""
    watched = set(profile.watched_slugs)
    pref_moods = {m.lower() for m in profile.preferred_moods}
    pref_strands = {s.lower() for s in profile.preferred_strands}

    raw_scored: list[ScoredCandidate] = []
    for film in entries:
        if film.slug in watched:
            continue

        film_moods = mood_map.get(film.slug, set())
        mood_s = jaccard_similarity(pref_moods, film_moods)
        strand_s = 1.0 if film.strand.lower() in pref_strands else 0.15

        if profile.prefer_modern:
            era_s = 1.0 if film.year >= 2012 else (0.55 if film.year >= 1980 else 0.25)
        else:
            era_s = 1.0 if film.year < 1980 else 0.45

        quality_s = bayesian_quality_prior(film.rating)
        native_bonus = 0.06 if (film.has_direct_mp4 or film.has_hls_path) else 0.0

        total = (
            (0.42 * mood_s)
            + (0.24 * strand_s)
            + (0.14 * era_s)
            + (0.20 * quality_s)
            + native_bonus
        )

        raw_scored.append(
            ScoredCandidate(
                slug=film.slug,
                title=film.title,
                year=film.year,
                strand=film.strand,
                rating=film.rating,
                total_score=round(total, 4),
                mood_score=round(mood_s, 4),
                strand_score=round(strand_s, 4),
                era_score=round(era_s, 4),
                quality_score=round(quality_s, 4),
            )
        )

    # MMR reranking to prevent repeating the exact same strand back-to-back
    selected: list[ScoredCandidate] = []
    remaining = sorted(raw_scored, key=lambda c: c.total_score, reverse=True)

    while remaining and len(selected) < top_k:
        best_idx = 0
        best_mmr = -math.inf

        for idx, cand in enumerate(remaining):
            if not selected:
                mmr_val = cand.total_score
            else:
                max_sim = max(
                    (
                        0.65 * jaccard_similarity(mood_map.get(cand.slug, set()), mood_map.get(prev.slug, set()))
                        + (0.35 if cand.strand == prev.strand else 0.0)
                    )
                    for prev in selected
                )
                mmr_val = (diversity_lambda * cand.total_score) - ((1.0 - diversity_lambda) * max_sim)

            if mmr_val > best_mmr:
                best_mmr = mmr_val
                best_idx = idx

        selected.append(remaining.pop(best_idx))

    return selected


def catalog_coverage_metric(recommendations: list[list[ScoredCandidate]], catalog_size: int) -> float:
    """Measure unique-item catalog coverage across a suite of viewer personas."""
    unique_slugs = {item.slug for batch in recommendations for item in batch}
    return round((len(unique_slugs) / max(1, catalog_size)) * 100.0, 2)


DEFAULT_PERSONAS: tuple[ViewerProfile, ...] = (
    ViewerProfile(
        name="Modern Sci-Fi & Animation Explorer",
        preferred_moods=("sci-fi", "visionary", "animated", "dystopian", "cyberpunk"),
        preferred_strands=("open-cinema", "modern-indie"),
        prefer_modern=True,
    ),
    ViewerProfile(
        name="Noir & Restored Classics Archivist",
        preferred_moods=("noir", "atmospheric", "suspense", "classic", "expressionist"),
        preferred_strands=("restored-classic", "noir-vault"),
        prefer_modern=False,
    ),
    ViewerProfile(
        name="Documentary & Real-World Cinema",
        preferred_moods=("documentary", "investigative", "inspiring", "thought-provoking"),
        preferred_strands=("documentary", "studio-showcase"),
        prefer_modern=True,
    ),
)


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Benchmark MoveiHub Taste DNA recommender offline.")
    parser.add_argument("--root", type=Path, default=Path(__file__).resolve().parents[2])
    parser.add_argument("--top-k", type=int, default=6)
    parser.add_argument("--json", action="store_true")
    args = parser.parse_args(argv)

    entries: list[FilmEntry] = []
    for name in ("catalog.ts", "modern-catalog.ts"):
        path = args.root / "lib" / "watch" / name
        if path.exists():
            entries.extend(parse_catalog_file(path))

    mood_map = extract_mood_map(args.root)
    batches = [
        score_candidates(entries, mood_map, persona, top_k=args.top_k)
        for persona in DEFAULT_PERSONAS
    ]
    coverage = catalog_coverage_metric(batches, len(entries))

    payload = {
        "catalog_size": len(entries),
        "personas_evaluated": len(DEFAULT_PERSONAS),
        "unique_coverage_pct": coverage,
        "results": [
            {
                "persona": persona.name,
                "picks": [c.__dict__ for c in batch],
            }
            for persona, batch in zip(DEFAULT_PERSONAS, batches)
        ],
    }

    if args.json:
        print(json.dumps(payload, indent=2))
    else:
        print(f"MoveiHub Taste DNA Offline Benchmark (Coverage: {coverage}% of {len(entries)} films)")
        for persona, batch in zip(DEFAULT_PERSONAS, batches):
            print(f"\n[{persona.name}]")
            for rank, item in enumerate(batch, start=1):
                print(
                    f"  {rank}. {item.title} ({item.year}) [{item.strand}] "
                    f"score={item.total_score:.3f} (mood={item.mood_score:.2f}, qual={item.quality_score:.2f})"
                )

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
