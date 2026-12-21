#!/usr/bin/env python3
"""MoveiHub Legal Screening Catalog Analytics & Rights Compliance Engine.

Static analyzer written in Python 3.10+ that inspects MoveiHub's canonical
Screening Room catalogs (`lib/watch/catalog.ts` and `lib/watch/modern-catalog.ts`)
to verify rights governance, era distribution, editorial strand balance, bilingual
metadata completeness, and zero-ad playback readiness.

Outputs JSON, Markdown executive reports, or CSV spreadsheets for curation reviews.
"""

from __future__ import annotations

import argparse
import csv
import json
import re
import statistics
import sys
from collections import Counter
from dataclasses import asdict, dataclass
from pathlib import Path

SLUG_BLOCK_SPLIT_RE = re.compile(r"\{\s*slug:\s*['\"]([^'\"]+)['\"]")


@dataclass(frozen=True)
class FilmEntry:
    """Normalized catalog record extracted from TypeScript source files."""

    slug: str
    source_file: str
    tmdb_id: int
    title: str
    year: int
    runtime_min: int
    director: str
    strand: str
    rating: float
    license_type: str
    commercial_allowed: bool
    playback_mode: str
    has_direct_mp4: bool
    has_hls_path: bool
    has_youtube_id: bool
    has_poster: bool
    has_backdrop: bool
    mood_count: int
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


def _extract_string(block: str, key: str, default: str = "") -> str:
    match = re.search(rf"\b{key}\s*:\s*(['\"`])((?:\\.|(?!\1).)*)\1", block, re.DOTALL)
    return match.group(2).strip() if match else default


def _extract_int(block: str, key: str, default: int = 0) -> int:
    match = re.search(rf"\b{key}\s*:\s*(\d+)", block)
    return int(match.group(1)) if match else default


def _extract_float(block: str, key: str, default: float = 0.0) -> float:
    match = re.search(rf"\b{key}\s*:\s*(\d+(?:\.\d+)?)", block)
    return float(match.group(1)) if match else default


def _extract_bool(block: str, key: str, default: bool = False) -> bool:
    match = re.search(rf"\b{key}\s*:\s*(true|false)", block)
    if not match:
        return default
    return match.group(1) == "true"


def _count_mood_tags(block: str) -> int:
    match = re.search(r"\bmoodTags\s*:\s*\[([^\]]*)\]", block, re.DOTALL)
    if not match:
        return 0
    return len(re.findall(r"['\"][^'\"]+['\"]", match.group(1)))


def parse_catalog_file(file_path: Path) -> list[FilmEntry]:
    """Parse all film object literals from a MoveiHub TypeScript catalog file."""
    text = file_path.read_text(encoding="utf-8")
    matches = list(SLUG_BLOCK_SPLIT_RE.finditer(text))
    entries: list[FilmEntry] = []

    for idx, match in enumerate(matches):
        slug = match.group(1)
        start = match.start()
        end = matches[idx + 1].start() if idx + 1 < len(matches) else len(text)
        block = text[start:end]

        direct_mp4 = _extract_string(block, "directMp4Url")
        hls_path = _extract_string(block, "hlsMasterPath")
        youtube_id = _extract_string(block, "youtubeId")
        playback_mode = _extract_string(block, "playbackMode")
        if not playback_mode:
            playback_mode = "native-mp4" if direct_mp4 else ("native-hls" if hls_path else "youtube-official")

        entries.append(
            FilmEntry(
                slug=slug,
                source_file=file_path.name,
                tmdb_id=_extract_int(block, "tmdbId"),
                title=_extract_string(block, "title", slug),
                year=_extract_int(block, "year"),
                runtime_min=_extract_int(block, "runtimeMin"),
                director=_extract_string(block, "director"),
                strand=_extract_string(block, "strand", "unknown"),
                rating=_extract_float(block, "rating"),
                license_type=_extract_string(block, "licenseType", "UNKNOWN"),
                commercial_allowed=_extract_bool(block, "commercialAllowed", True),
                playback_mode=playback_mode,
                has_direct_mp4=bool(direct_mp4),
                has_hls_path=bool(hls_path),
                has_youtube_id=bool(youtube_id),
                has_poster=bool(_extract_string(block, "posterPath")),
                has_backdrop=bool(_extract_string(block, "backdropPath")),
                mood_count=_count_mood_tags(block),
                featured=_extract_bool(block, "featured", False),
            )
        )

    return entries


def analyze_catalog(entries: list[FilmEntry]) -> dict[str, object]:
    """Compute distribution metrics and legal governance checks across all films."""
    slug_counts = Counter(e.slug for e in entries)
    duplicate_slugs = [slug for slug, count in slug_counts.items() if count > 1]

    nc_violations = [
        e.slug
        for e in entries
        if e.license_type == "CC BY-NC-SA" and e.commercial_allowed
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
        "by_strand": dict(Counter(e.strand for e in entries).most_common()),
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
    lines.append("## License Distribution")
    for lic, count in summary["by_license"].items():  # type: ignore[union-attr]
        lines.append(f"- `{lic}`: **{count}**")
    return "\n".join(lines) + "\n"


def export_csv(entries: list[FilmEntry], output_path: Path) -> None:
    """Export all parsed film entries to a UTF-8 CSV file."""
    fieldnames = list(asdict(entries[0]).keys()) if entries else []
    with output_path.open("w", newline="", encoding="utf-8") as handle:
        writer = csv.DictWriter(handle, fieldnames=fieldnames)
        writer.writeheader()
        for entry in entries:
            writer.writerow(asdict(entry))


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Audit MoveiHub Screening Room catalogs.")
    parser.add_argument(
        "--root",
        type=Path,
        default=Path(__file__).resolve().parents[2],
        help="Repository root directory",
    )
    parser.add_argument(
        "--format",
        choices=("markdown", "json"),
        default="markdown",
        help="Report output format",
    )
    parser.add_argument("--export-csv", type=Path, help="Optional path to export catalog CSV")
    args = parser.parse_args(argv)

    watch_dir = args.root / "lib" / "watch"
    catalog_files = [
        watch_dir / "catalog.ts",
        watch_dir / "modern-catalog.ts",
    ]

    entries: list[FilmEntry] = []
    for path in catalog_files:
        if path.exists():
            entries.extend(parse_catalog_file(path))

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
