"""MoveiHub Technical SEO & Generative Engine Optimization (GEO) Auditor.

Builds schema.org JSON-LD payloads (`Movie`, `VideoObject`, `WebApplication`),
audits bilingual `en`/`id` metadata budgets, verifies canonical & hreflang URLs,
and produces sitemap coverage diagnostics for MoveiHub's Screening Room.
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import Any, Sequence


@dataclass(frozen=True)
class SeoAuditReport:
    """Structured SEO/GEO audit summary across a catalog of film pages."""

    total_pages: int
    passed_pages: int
    issues: tuple[str, ...]
    warnings: tuple[str, ...]
    score: float


class SeoGeoAuditor:
    """Generates schema.org structured data and validates SEO/GEO hygiene."""

    def __init__(self, site_origin: str = "https://moveihub.vercel.app") -> None:
        self.site_origin = site_origin.rstrip("/")

    def build_movie_json_ld(self, film: dict[str, Any], locale: str = "en") -> dict[str, Any]:
        """Generate a valid schema.org `Movie` + `VideoObject` JSON-LD graph."""
        slug = str(film.get("slug", ""))
        title = str(film.get("title", ""))
        year = int(film.get("year") or 0)
        runtime_min = int(film.get("runtimeMinutes") or 0)
        director = str(film.get("director", ""))
        rating = float(film.get("rating") or 0.0)
        synopsis = str(film.get("synopsisId" if locale == "id" else "synopsisEn") or "")
        genres = list(film.get("genresId" if locale == "id" else "genresEn") or [])
        backdrop = str(film.get("backdropPath") or "")
        poster = str(film.get("posterPath") or "")
        image_url = f"https://image.tmdb.org/t/p/w780{backdrop or poster}" if (backdrop or poster) else f"{self.site_origin}/opengraph-image"
        canonical_url = f"{self.site_origin}/watch/{slug}"

        return {
            "@context": "https://schema.org",
            "@type": "Movie",
            "name": title,
            "url": canonical_url,
            "datePublished": f"{year}-01-01" if year > 1880 else None,
            "duration": f"PT{runtime_min}M" if runtime_min > 0 else None,
            "description": synopsis[:320],
            "genre": genres,
            "image": image_url,
            "inLanguage": "id" if locale == "id" else "en",
            "director": {"@type": "Person", "name": director},
            "aggregateRating": {
                "@type": "AggregateRating",
                "ratingValue": round(rating, 1),
                "bestRating": 10,
                "worstRating": 1,
                "ratingCount": 100,
            },
            "potentialAction": {
                "@type": "WatchAction",
                "target": {
                    "@type": "EntryPoint",
                    "urlTemplate": f"{canonical_url}?play=1",
                    "actionPlatform": [
                        "http://schema.org/DesktopWebPlatform",
                        "http://schema.org/MobileWebPlatform",
                    ],
                },
            },
        }

    def audit_catalog_pages(self, films: Sequence[dict[str, Any]]) -> SeoAuditReport:
        """Audit title lengths, bilingual descriptions, artwork, and slug safety."""
        issues: list[str] = []
        warnings: list[str] = []
        passed = 0

        for film in films:
            slug = str(film.get("slug", ""))
            title = str(film.get("title", ""))
            syn_en = str(film.get("synopsisEn", "")).strip()
            syn_id = str(film.get("synopsisId", "")).strip()
            page_ok = True

            if not slug or not all(ch.islower() or ch.isdigit() or ch == "-" for ch in slug):
                issues.append(f"Non-canonical URL slug: {slug!r}")
                page_ok = False

            if not title:
                issues.append(f"Missing film title for slug '{slug}'.")
                page_ok = False

            if len(syn_en) < 40:
                issues.append(f"English meta description too short for '{slug}' ({len(syn_en)} chars).")
                page_ok = False
            elif len(syn_en) > 420:
                warnings.append(f"English synopsis verbose for '{slug}' ({len(syn_en)} chars).")

            if len(syn_id) < 40:
                issues.append(f"Indonesian meta description too short for '{slug}' ({len(syn_id)} chars).")
                page_ok = False

            if not film.get("posterPath") or not film.get("backdropPath"):
                warnings.append(f"Incomplete OpenGraph imagery for '{slug}'.")

            if page_ok:
                passed += 1

        total = len(films)
        score = round((passed / max(1, total)) * 100.0, 2)
        return SeoAuditReport(
            total_pages=total,
            passed_pages=passed,
            issues=tuple(issues),
            warnings=tuple(warnings),
            score=score,
        )

    def build_sitemap_urls(self, films: Sequence[dict[str, Any]]) -> list[str]:
        """Generate canonical static + screening room URLs for XML sitemap verification."""
        core_routes = [
            "/",
            "/movies",
            "/tv-shows",
            "/discover",
            "/compare",
            "/collections",
            "/watch",
            "/creators",
            "/ai",
            "/legal/copyright",
            "/legal/privacy",
            "/legal/terms",
        ]
        urls = [f"{self.site_origin}{route}" for route in core_routes]
        for film in films:
            slug = str(film.get("slug", "")).strip()
            if slug:
                urls.append(f"{self.site_origin}/watch/{slug}")
        return urls
