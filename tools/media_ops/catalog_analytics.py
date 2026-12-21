#!/usr/bin/env python3
"""MoveiHub Legal Screening Catalog Analytics & Rights Compliance Engine.

Reads MoveiHub's canonical JSON Screening Room manifests (`data/catalog-modern.json`
and `data/catalog-core.json`) to audit rights governance, era distribution,
category balance, bilingual EN/ID metadata completeness, and zero-ad readiness.
"""

from __future__ import annotations

import argparse
import csv
import json
import statistics
import sys
from collections import Counter
from dataclasses import asdict, dataclass
from pathlib import Path
from typing import Any


@dataclass(frozen=True)
class FilmEntry:
    """Normalized catalog record loaded from canonical JSON manifests."""

    slug: str
    source_file: str
    tmdb_id: int
    title: str
    year: int
    runtime_min: int
    director: str
    category: str
    rating: float
    license_type: str
    commercial_allowed: bool
    playback_mode: str
    has_direct_mp4: bool
    has_hls_path: bool
    has_youtube_id: bool
    has_poster: bool
    has_backdrop: bool
    mood_tags: tuple[str, ...]
    featured: bool

    @property
    def era_bucket(self) -> str:
        if self.year >= 2020:
            return "2020s Contemporary"
        if self.year >= 2010:
            return "2010s Modern"
        if self.year >= 1980:
            return "1980s-2000s"
        if self.year >= 1950:
            return "1950s-1970s Mid-Century"
        return "1920s-1940s Restored Classics"


def parse_catalog_file(file_path: Path) -> list[FilmEntry]:
    """Load and normalize film records from a MoveiHub JSON catalog manifest."""
    raw_items: list[dict[str, Any]] = json.loads(file_path.read_text(encoding="utf-8"))
    entries: list[FilmEntry] = []

    for item in raw_items:
        direct_mp4 = str(item.get("directMp4Url") or "")
        hls_path = str(item.get("hlsPath") or "")
        youtube_id = str(item.get("youtubeId") or "")
        playback_mode = (
            "native-hls"
            if hls_path
            else ("native-mp4" if direct_mp4 else "youtube-official")
        )
        license_type = str(item.get("licenseType") or "unknown")
        commercial_allowed = bool(item.get("isCommercialAllowed", license_type != "cc_by_nc_sa"))

        entries.append(
            FilmEntry(
                slug=str(item.get("slug", "")),
                source_file=file_path.name,
                tmdb_id=int(item.get("tmdbId") or 0),
                title=str(item.get("title") or item.get("slug") or ""),
                year=int(item.get("year") or 0),
                runtime_min=int(item.get("runtimeMinutes") or 0),
                director=str(item.get("director") or ""),
                category=str(item.get("category") or "unknown"),
                rating=float(item.get("rating") or 0.0),
                license_type=license_type,
                commercial_allowed=commercial_allowed,
                playback_mode=playback_mode,
                has_direct_mp4=bool(direct_mp4),
                has_hls_path=bool(hls_path),
                has_youtube_id=bool(youtube_id),
                has_poster=bool(item.get("posterPath")),
                has_backdrop=bool(item.get("backdropPath")),
                mood_tags=tuple(str(t).lower() for t in (item.get("moodTags") or [])),
                featured=bool(item.get("featured", False)),
            )
        )

    return entries


def load_all_catalogs(repo_root: Path) -> list[FilmEntry]:
    """Load both modern and core Screening Room JSON catalogs."""
    data_dir = repo_root / "data"
    entries: list[FilmEntry] = []
    for name in ("catalog-modern.json", "catalog-core.json"):
        path = data_dir / name
        if path.exists():
            entries.extend(parse_catalog_file(path))
    return entries


def analyze_catalog(entries: list[FilmEntry]) -> dict[str, object]:
    """Compute distribution metrics and legal governance checks across all films."""
    slug_counts = Counter(e.slug for e in entries)
    duplicate_slugs = [slug for slug, count in slug_counts.items() if count > 1]

    nc_violations = [
        e.slug
        for e in entries
        if e.license_type == "cc_by_nc_sa" and e.commercial_allowed
    ]
    missing_playback = [
        e.slug
        for e in entries
        if not (e.has_direct_mp4 or e.has_hls_path or e.has_youtube_id)
    ]
    missing_artwork = [
        e.slug for e in entries if not (e.has_poster and e.has_backdrop)
    ]

    ratings = [e.rating for e in entries if e.rating > 0]
    runtimes = [e.runtime_min for e in entries if e.runtime_min > 0]
    modern_count = sum(1 for e in entries if e.year >= 2010)
    native_ad_free = sum(1 for e in entries if e.has_direct_mp4 or e.has_hls_path)

    return {
        "total_films": len(entries),
        "modern_2010_plus_count": modern_count,
        "modern_share_pct": round((modern_count / len(entries)) * 100.0, 1) if entries else 0.0,
        "native_zero_ad_count": native_ad_free,
        "featured_count": sum(1 for e in entries if e.featured),
        "avg_rating": round(statistics.fmean(ratings), 2) if ratings else 0.0,
        "median_runtime_min": round(statistics.median(runtimes), 1) if runtimes else 0.0,
        "total_catalog_hours": round(sum(runtimes) / 60.0, 1),
        "by_era": dict(Counter(e.era_bucket for e in entries).most_common()),
        "by_category": dict(Counter(e.category for e in entries).most_common()),
        "by_license": dict(Counter(e.license_type for e in entries).most_common()),
        "by_playback_mode": dict(Counter(e.playback_mode for e in entries).most_common()),
        "governance": {
            "duplicate_slugs": duplicate_slugs,
            "cc_nc_commercial_violations": nc_violations,
            "missing_playback_source": missing_playback,
            "missing_artwork": missing_artwork,
            "passed": not (duplicate_slugs or nc_violations or missing_playback),
        },
    }


def render_markdown(summary: dict[str, object]) -> str:
    """Format catalog analytics summary into a clean Markdown executive brief."""
    gov = summary["governance"]
    assert isinstance(gov, dict)
    lines = [
        "# MoveiHub Screening Catalog Audit",
        "",
        f"- **Total Verified Legal Films:** {summary['total_films']}",
        f"- **Modern Era (2010+):** {summary['modern_2010_plus_count']} ({summary['modern_share_pct']}%)",
        f"- **Native Zero-Ad Streams (MP4/HLS):** {summary['native_zero_ad_count']}",
        f"- **Total Runtime Library:** {summary['total_catalog_hours']} hours (median {summary['median_runtime_min']} min)",
        f"- **Mean Curatorial Rating:** {summary['avg_rating']} / 10",
        f"- **Governance Gate:** {'PASS' if gov['passed'] else 'FAIL'}",
        "",
        "## Era Breakdown",
    ]
    for era, count in summary["by_era"].items():  # type: ignore[union-attr]
        lines.append(f"- {era}: **{count}**")
    lines.append("")
    lines.append("## Category Distribution")
    for cat, count in summary["by_category"].items():  # type: ignore[union-attr]
        lines.append(f"- `{cat}`: **{count}**")
    lines.append("")
    lines.append("## License Distribution")
    for lic, count in summary["by_license"].items():  # type: ignore[union-attr]
        lines.append(f"- `{lic}`: **{count}**")
    return "\n".join(lines) + "\n"


def export_csv(entries: list[FilmEntry], output_path: Path) -> None:
    """Export all parsed film entries to a UTF-8 CSV file."""
    rows = [asdict(e) for e in entries]
    if not rows:
        return
    with output_path.open("w", newline="", encoding="utf-8") as handle:
        writer = csv.DictWriter(handle, fieldnames=list(rows[0].keys()))
        writer.writeheader()
        for row in rows:
            row["mood_tags"] = "|".join(row["mood_tags"])
            writer.writerow(row)


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Audit MoveiHub Screening Room JSON catalogs.")
    parser.add_argument("--root", type=Path, default=Path(__file__).resolve().parents[2])
    parser.add_argument("--format", choices=("markdown", "json"), default="markdown")
    parser.add_argument("--export-csv", type=Path)
    args = parser.parse_args(argv)

    entries = load_all_catalogs(args.root)
    if not entries:
        print("No catalog entries discovered.", file=sys.stderr)
        return 1

    summary = analyze_catalog(entries)
    if args.export_csv:
        export_csv(entries, args.export_csv)

    if args.format == "json":
        print(json.dumps(summary, indent=2))
    else:
        sys.stdout.write(render_markdown(summary))

    governance = summary["governance"]
    assert isinstance(governance, dict)
    return 0 if governance["passed"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
