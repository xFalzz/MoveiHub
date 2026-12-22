"""MoveiHub 5-Layer Taste DNA & Editorial Vector Recommendation Engine.

Implements deterministic, explainable cinema recommendations using:
  1. Inverse-Document-Frequency (IDF) weighted mood & genre cosine similarity
  2. Category and director continuity affinity
  3. Era preference & temporal freshness balancing
  4. Bayesian-damped curatorial quality prior (shrinks low-sample outliers)
  5. Maximal Marginal Relevance (MMR) diversity reranking with explainable reasons
"""

from __future__ import annotations

import json
import math
from collections import Counter
from dataclasses import dataclass, field
from pathlib import Path
from typing import Iterable, Sequence


@dataclass(frozen=True)
class FilmProfile:
    """Canonical cinema profile for Taste DNA vector indexing."""

    slug: str
    tmdb_id: int
    title: str
    year: int
    runtime_minutes: int
    director: str
    category: str
    country: str
    license_type: str
    rating: float
    genres: tuple[str, ...]
    mood_tags: tuple[str, ...]
    native_zero_ad: bool = False
    featured: bool = False
    companion_slug: str | None = None

    @property
    def era(self) -> str:
        if self.year >= 2020:
            return "contemporary"
        if self.year >= 2010:
            return "modern"
        if self.year >= 1980:
            return "late-century"
        if self.year >= 1950:
            return "mid-century"
        return "classic"

    def token_bag(self) -> list[str]:
        tokens: list[str] = []
        tokens.extend(f"mood:{m.lower().strip()}" for m in self.mood_tags if m.strip())
        tokens.extend(f"genre:{g.lower().strip()}" for g in self.genres if g.strip())
        if self.category:
            tokens.append(f"cat:{self.category.lower().strip()}")
        if self.director:
            tokens.append(f"dir:{self.director.lower().strip()}")
        if self.country:
            tokens.append(f"country:{self.country.lower().strip()}")
        tokens.append(f"era:{self.era}")
        return tokens


@dataclass(frozen=True)
class ViewerTasteVector:
    """Aggregated Taste DNA vector derived from a viewer's Vault & playback history."""

    viewer_id: str
    liked_moods: tuple[str, ...] = ()
    liked_genres: tuple[str, ...] = ()
    liked_categories: tuple[str, ...] = ()
    favorite_directors: tuple[str, ...] = ()
    watched_slugs: tuple[str, ...] = ()
    completed_slugs: tuple[str, ...] = ()
    prefer_modern: bool = True
    prefer_short_runtime: bool = False
    preferred_countries: tuple[str, ...] = ()


@dataclass(frozen=True)
class RecommendationResult:
    """Single ranked cinema pick with transparent layer scores and human explanation."""

    rank: int
    slug: str
    title: str
    year: int
    category: str
    rating: float
    total_score: float
    vector_similarity: float
    continuity_score: float
    era_score: float
    quality_prior: float
    diversity_penalty: float
    reasons: tuple[str, ...] = field(default_factory=tuple)


class TasteDnaEngine:
    """TF-IDF + MMR hybrid recommender tuned for MoveiHub's legal Screening Room."""

    def __init__(self, catalog: Sequence[FilmProfile]) -> None:
        self._catalog: tuple[FilmProfile, ...] = tuple(catalog)
        self._by_slug: dict[str, FilmProfile] = {film.slug: film for film in self._catalog}
        self._idf: dict[str, float] = self._compute_idf(self._catalog)
        self._film_vectors: dict[str, dict[str, float]] = {
            film.slug: self._vectorize_tokens(film.token_bag()) for film in self._catalog
        }
        ratings = [f.rating for f in self._catalog if f.rating > 0]
        self._global_mean_rating = sum(ratings) / len(ratings) if ratings else 7.2

    @classmethod
    def from_json_files(cls, paths: Iterable[Path]) -> "TasteDnaEngine":
        profiles: list[FilmProfile] = []
        for path in paths:
            if not path.exists():
                continue
            raw_items = json.loads(path.read_text(encoding="utf-8"))
            for item in raw_items:
                profiles.append(
                    FilmProfile(
                        slug=str(item.get("slug", "")),
                        tmdb_id=int(item.get("tmdbId") or 0),
                        title=str(item.get("title", "")),
                        year=int(item.get("year") or 0),
                        runtime_minutes=int(item.get("runtimeMinutes") or 0),
                        director=str(item.get("director", "")),
                        category=str(item.get("category", "")),
                        country=str(item.get("countryEn", "")),
                        license_type=str(item.get("licenseType", "")),
                        rating=float(item.get("rating") or 0.0),
                        genres=tuple(str(g) for g in (item.get("genresEn") or [])),
                        mood_tags=tuple(str(m) for m in (item.get("moodTags") or [])),
                        native_zero_ad=bool(
                            item.get("directMp4Url") or item.get("hlsPath") or item.get("cloudflareUid")
                        ),
                        featured=bool(item.get("featured", False)),
                        companion_slug=item.get("companionSlug"),
                    )
                )
        return cls(profiles)

    @property
    def catalog_size(self) -> int:
        return len(self._catalog)

    @staticmethod
    def _compute_idf(catalog: Sequence[FilmProfile]) -> dict[str, float]:
        doc_count = max(1, len(catalog))
        df: Counter[str] = Counter()
        for film in catalog:
            for token in set(film.token_bag()):
                df[token] += 1
        return {
            token: math.log((doc_count + 1.0) / (freq + 1.0)) + 1.0
            for token, freq in df.items()
        }

    def _vectorize_tokens(self, tokens: Iterable[str]) -> dict[str, float]:
        tf = Counter(tokens)
        vec: dict[str, float] = {}
        for token, count in tf.items():
            weight = (1.0 + math.log(count)) * self._idf.get(token, 1.0)
            if token.startswith("mood:"):
                weight *= 1.45
            elif token.startswith("genre:"):
                weight *= 1.25
            elif token.startswith("dir:"):
                weight *= 1.35
            vec[token] = weight
        return self._l2_normalize(vec)

    @staticmethod
    def _l2_normalize(vec: dict[str, float]) -> dict[str, float]:
        norm = math.sqrt(sum(val * val for val in vec.values()))
        if norm <= 1e-12:
            return {}
        return {k: v / norm for k, v in vec.items()}

    @staticmethod
    def cosine_similarity(left: dict[str, float], right: dict[str, float]) -> float:
        if not left or not right:
            return 0.0
        if len(left) > len(right):
            left, right = right, left
        return sum(val * right.get(key, 0.0) for key, val in left.items())

    def build_viewer_vector(self, profile: ViewerTasteVector) -> dict[str, float]:
        """Build a unified L2-normalized Taste DNA vector from explicit prefs + watch history."""
        tokens: list[str] = []
        tokens.extend(f"mood:{m.lower().strip()}" for m in profile.liked_moods if m.strip())
        tokens.extend(f"genre:{g.lower().strip()}" for g in profile.liked_genres if g.strip())
        tokens.extend(f"cat:{c.lower().strip()}" for c in profile.liked_categories if c.strip())
        tokens.extend(f"dir:{d.lower().strip()}" for d in profile.favorite_directors if d.strip())
        tokens.extend(f"country:{c.lower().strip()}" for c in profile.preferred_countries if c.strip())

        # Fold completed films with 2x weight and started films with 1x weight
        for slug in profile.watched_slugs:
            film = self._by_slug.get(slug)
            if film:
                tokens.extend(film.token_bag())
        for slug in profile.completed_slugs:
            film = self._by_slug.get(slug)
            if film:
                tokens.extend(film.token_bag())
                tokens.extend(film.token_bag())

        return self._vectorize_tokens(tokens)

    def bayesian_quality(self, rating: float, prior_weight: float = 0.32) -> float:
        clamped = max(0.0, min(10.0, rating))
        blended = clamped * (1.0 - prior_weight) + self._global_mean_rating * prior_weight
        return round(blended / 10.0, 4)

    def recommend(
        self,
        profile: ViewerTasteVector,
        top_k: int = 8,
        mmr_lambda: float = 0.76,
    ) -> list[RecommendationResult]:
        """Generate top-K diverse, explainable recommendations for a viewer."""
        viewer_vec = self.build_viewer_vector(profile)
        excluded = set(profile.watched_slugs) | set(profile.completed_slugs)
        fav_directors = {d.lower().strip() for d in profile.favorite_directors}
        fav_cats = {c.lower().strip() for c in profile.liked_categories}
        companion_boosts = {
            self._by_slug[s].companion_slug
            for s in profile.completed_slugs
            if s in self._by_slug and self._by_slug[s].companion_slug
        }

        scored: list[tuple[FilmProfile, float, float, float, float, float, list[str]]] = []

        for film in self._catalog:
            if film.slug in excluded:
                continue

            film_vec = self._film_vectors.get(film.slug, {})
            vec_sim = self.cosine_similarity(viewer_vec, film_vec)

            continuity = 0.1
            reasons: list[str] = []
            if film.director.lower() in fav_directors:
                continuity += 0.55
                reasons.append(f"Director continuity: {film.director}")
            if film.category.lower() in fav_cats:
                continuity += 0.35
                reasons.append(f"Matches editorial strand '{film.category}'")
            if film.slug in companion_boosts:
                continuity = min(1.0, continuity + 0.45)
                reasons.append("Curated double-feature companion to a completed film")
            continuity = min(1.0, continuity)

            if profile.prefer_modern:
                era_score = 1.0 if film.year >= 2012 else (0.55 if film.year >= 1980 else 0.25)
            else:
                era_score = 1.0 if film.year < 1980 else 0.45

            runtime_bonus = 0.0
            if profile.prefer_short_runtime and 0 < film.runtime_minutes <= 35:
                runtime_bonus = 0.06
                reasons.append(f"Crisp {film.runtime_minutes}-min runtime")

            quality = self.bayesian_quality(film.rating)
            native_bonus = 0.05 if film.native_zero_ad else 0.0
            if film.native_zero_ad:
                reasons.append("Native zero-ad direct stream")
            if vec_sim >= 0.25:
                reasons.insert(0, f"Strong Taste DNA vector match ({vec_sim:.2f})")

            base_score = (
                0.44 * vec_sim
                + 0.22 * continuity
                + 0.14 * era_score
                + 0.20 * quality
                + native_bonus
                + runtime_bonus
            )
            scored.append((film, base_score, vec_sim, continuity, era_score, quality, reasons))

        scored.sort(key=lambda item: item[1], reverse=True)
        selected: list[RecommendationResult] = []
        selected_films: list[FilmProfile] = []

        while scored and len(selected) < top_k:
            best_idx = 0
            best_mmr = -math.inf
            best_penalty = 0.0

            for idx, entry in enumerate(scored):
                film, base_score, *_ = entry
                if not selected_films:
                    penalty = 0.0
                    mmr_score = base_score
                else:
                    max_sim = max(
                        self.cosine_similarity(
                            self._film_vectors.get(film.slug, {}),
                            self._film_vectors.get(prev.slug, {}),
                        )
                        + (0.20 if film.category == prev.category else 0.0)
                        for prev in selected_films
                    )
                    penalty = min(1.0, max_sim)
                    mmr_score = (mmr_lambda * base_score) - ((1.0 - mmr_lambda) * penalty)

                if mmr_score > best_mmr:
                    best_mmr = mmr_score
                    best_idx = idx
                    best_penalty = penalty

            film, base_score, vec_sim, continuity, era_score, quality, reasons = scored.pop(best_idx)
            selected_films.append(film)
            selected.append(
                RecommendationResult(
                    rank=len(selected) + 1,
                    slug=film.slug,
                    title=film.title,
                    year=film.year,
                    category=film.category,
                    rating=film.rating,
                    total_score=round(base_score, 4),
                    vector_similarity=round(vec_sim, 4),
                    continuity_score=round(continuity, 4),
                    era_score=round(era_score, 4),
                    quality_prior=round(quality, 4),
                    diversity_penalty=round(best_penalty, 4),
                    reasons=tuple(reasons[:3]),
                )
            )

        return selected

    def find_similar_films(self, slug: str, limit: int = 5) -> list[tuple[str, float]]:
        """Compute nearest neighbors for a given Screening Room slug."""
        anchor = self._film_vectors.get(slug)
        if not anchor:
            return []
        scored = [
            (other.slug, round(self.cosine_similarity(anchor, self._film_vectors[other.slug]), 4))
            for other in self._catalog
            if other.slug != slug
        ]
        scored.sort(key=lambda pair: pair[1], reverse=True)
        return scored[:limit]

    def summarize_taste_dna(self, profile: ViewerTasteVector) -> dict[str, object]:
        """Generate an executive Taste DNA breakdown (top categories, eras, average runtime)."""
        history = [
            self._by_slug[s]
            for s in (*profile.watched_slugs, *profile.completed_slugs)
            if s in self._by_slug
        ]
        cat_counts = Counter(f.category for f in history)
        era_counts = Counter(f.era for f in history)
        mood_counts = Counter(m for f in history for m in f.mood_tags)
        avg_runtime = (
            round(sum(f.runtime_minutes for f in history) / len(history), 1) if history else 0.0
        )
        return {
            "viewer_id": profile.viewer_id,
            "titles_analyzed": len(history),
            "avg_runtime_minutes": avg_runtime,
            "dominant_categories": cat_counts.most_common(3),
            "dominant_eras": era_counts.most_common(3),
            "top_moods": mood_counts.most_common(5),
        }
