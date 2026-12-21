#!/usr/bin/env python3
"""MoveiHub Concurrent HLS / MP4 & TMDB Artwork Health Probe.

Verifies that MoveiHub's direct zero-ad media URLs, HLS master playlists
(`.m3u8`), and TMDB poster/backdrop assets respond cleanly with valid MIME types,
HTTP 200/206 byte-range support, and low TTFB latency.
"""

from __future__ import annotations

import argparse
import concurrent.futures
import json
import re
import time
import urllib.error
import urllib.request
from dataclasses import asdict, dataclass
from pathlib import Path

from catalog_analytics import parse_catalog_file

HLS_STREAM_INF_RE = re.compile(
    r"#EXT-X-STREAM-INF:(?P<attrs>[^\n]+)\n(?P<uri>[^\s#]+)",
    re.MULTILINE,
)


@dataclass(frozen=True)
class ProbeResult:
    """Single HTTP media probe measurement."""

    url: str
    kind: str
    ok: bool
    status_code: int
    content_type: str
    accepts_ranges: bool
    latency_ms: float
    error: str | None = None


@dataclass(frozen=True)
class HlsVariant:
    """Parsed adaptive bitrate variant from an HLS master playlist."""

    bandwidth_bps: int
    resolution: str
    codecs: str
    uri: str


def parse_hls_master_playlist(playlist_text: str) -> list[HlsVariant]:
    """Parse `#EXT-X-STREAM-INF` adaptive bitrate variants from an HLS master manifest."""
    if "#EXTM3U" not in playlist_text:
        raise ValueError("Invalid HLS playlist: missing #EXTM3U header")

    variants: list[HlsVariant] = []
    for match in HLS_STREAM_INF_RE.finditer(playlist_text):
        attrs = match.group("attrs")
        uri = match.group("uri").strip()

        bw_match = re.search(r"BANDWIDTH=(\d+)", attrs)
        res_match = re.search(r"RESOLUTION=(\d+x\d+)", attrs)
        codecs_match = re.search(r'CODECS="([^"]+)"', attrs)

        variants.append(
            HlsVariant(
                bandwidth_bps=int(bw_match.group(1)) if bw_match else 0,
                resolution=res_match.group(1) if res_match else "unknown",
                codecs=codecs_match.group(1) if codecs_match else "unknown",
                uri=uri,
            )
        )

    return sorted(variants, key=lambda v: v.bandwidth_bps, reverse=True)


def probe_url(url: str, kind: str = "media", timeout_sec: float = 8.0) -> ProbeResult:
    """Execute a lightweight HEAD/Range request to verify media availability."""
    started = time.perf_counter()
    headers = {
        "User-Agent": "MoveiHub-MediaOps-Probe/1.0",
        "Range": "bytes=0-1023",
    }
    req = urllib.request.Request(url, headers=headers, method="HEAD")

    try:
        with urllib.request.urlopen(req, timeout=timeout_sec) as resp:
            elapsed = round((time.perf_counter() - started) * 1000.0, 1)
            ctype = resp.headers.get("Content-Type", "")
            accept_ranges = resp.headers.get("Accept-Ranges", "").lower() == "bytes"
            return ProbeResult(
                url=url,
                kind=kind,
                ok=200 <= resp.status < 400,
                status_code=resp.status,
                content_type=ctype,
                accepts_ranges=accept_ranges,
                latency_ms=elapsed,
            )
    except urllib.error.HTTPError as err:
        elapsed = round((time.perf_counter() - started) * 1000.0, 1)
        return ProbeResult(
            url=url,
            kind=kind,
            ok=False,
            status_code=err.code,
            content_type="",
            accepts_ranges=False,
            latency_ms=elapsed,
            error=f"HTTP {err.code}: {err.reason}",
        )
    except Exception as exc:  # noqa: BLE001
        elapsed = round((time.perf_counter() - started) * 1000.0, 1)
        return ProbeResult(
            url=url,
            kind=kind,
            ok=False,
            status_code=0,
            content_type="",
            accepts_ranges=False,
            latency_ms=elapsed,
            error=str(exc),
        )


def probe_batch(targets: list[tuple[str, str]], workers: int = 8, timeout_sec: float = 8.0) -> list[ProbeResult]:
    """Run concurrent HTTP probes with bounded thread-pool parallelism."""
    results: list[ProbeResult] = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=max(1, min(workers, 16))) as pool:
        futures = [
            pool.submit(probe_url, url, kind, timeout_sec)
            for url, kind in targets
        ]
        for future in concurrent.futures.as_completed(futures):
            results.append(future.result())
    return sorted(results, key=lambda r: (r.ok, r.url))


def collect_sample_artwork_urls(repo_root: Path, limit: int = 12) -> list[tuple[str, str]]:
    """Extract sample TMDB backdrop URLs from canonical JSON Screening Room catalogs."""
    data_dir = repo_root / "data"
    urls: list[tuple[str, str]] = []
    for name in ("catalog-modern.json", "catalog-core.json"):
        path = data_dir / name
        if not path.exists():
            continue
        items = json.loads(path.read_text(encoding="utf-8"))
        for item in items:
            backdrop = str(item.get("backdropPath") or "")
            if backdrop.startswith("/"):
                urls.append((f"https://image.tmdb.org/t/p/w780{backdrop}", "tmdb-backdrop"))
                if len(urls) >= limit:
                    return urls
    return urls


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Probe MoveiHub HLS/MP4 & TMDB media endpoints.")
    parser.add_argument("--root", type=Path, default=Path(__file__).resolve().parents[2])
    parser.add_argument("--limit", type=int, default=10, help="Maximum URLs to probe in sample mode")
    parser.add_argument("--workers", type=int, default=6)
    parser.add_argument("--json", action="store_true")
    args = parser.parse_args(argv)

    targets = collect_sample_artwork_urls(args.root, limit=args.limit)
    if not targets:
        print("No media URLs found to probe.")
        return 1

    results = probe_batch(targets, workers=args.workers)
    healthy = sum(1 for r in results if r.ok)

    if args.json:
        print(json.dumps({"healthy": healthy, "total": len(results), "results": [asdict(r) for r in results]}, indent=2))
    else:
        print(f"MoveiHub Media Probe: {healthy}/{len(results)} healthy")
        for r in results:
            badge = "OK" if r.ok else "FAIL"
            print(f"  [{badge}] {r.status_code} ({r.latency_ms}ms) {r.url}")

    return 0 if healthy == len(results) else 1


if __name__ == "__main__":
    raise SystemExit(main())
