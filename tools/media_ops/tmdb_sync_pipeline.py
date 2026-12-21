#!/usr/bin/env python3
"""MoveiHub TMDB Metadata & Regional Watch-Provider Enrichment CLI.

Fetches structured film metadata and regional JustWatch/TMDB streaming availability
(`ID`, `SG`, `US`, `GB`, `JP`, `KR`) with bounded retries, exponential backoff,
and deterministic JSON normalization for MoveiHub's Neon PostgreSQL ingestion.
"""

from __future__ import annotations

import argparse
import json
import os
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from dataclasses import asdict, dataclass
from typing import Any

TMDB_API_BASE = "https://api.themoviedb.org/3"


@dataclass(frozen=True)
class NormalizedTmdbFilm:
    """Normalized TMDB metadata record ready for ScreeningAsset or Admin Studio."""

    tmdb_id: int
    title: str
    original_title: str
    release_year: int
    runtime_min: int
    vote_average: float
    poster_path: str
    backdrop_path: str
    overview: str
    genres: list[str]
    director: str
    watch_providers: dict[str, list[str]]


class TmdbSyncClient:
    """Resilient stdlib HTTP client for TMDB v3 with exponential retry on 429/5xx."""

    def __init__(self, api_key: str, timeout_sec: float = 10.0, max_retries: int = 3) -> None:
        if not api_key.strip():
            raise ValueError("TMDB_API_KEY must be non-empty")
        self._api_key = api_key.strip()
        self._timeout = timeout_sec
        self._max_retries = max_retries

    def get_json(self, endpoint: str, params: dict[str, str] | None = None) -> dict[str, Any]:
        query = {"api_key": self._api_key}
        if params:
            query.update(params)
        url = f"{TMDB_API_BASE}{endpoint}?{urllib.parse.urlencode(query)}"

        last_err: Exception | None = None
        for attempt in range(self._max_retries):
            req = urllib.request.Request(
                url,
                headers={"Accept": "application/json", "User-Agent": "MoveiHub-Sync/1.0"},
            )
            try:
                with urllib.request.urlopen(req, timeout=self._timeout) as resp:
                    return json.loads(resp.read().decode("utf-8"))
            except urllib.error.HTTPError as err:
                last_err = err
                if err.code in (429, 500, 502, 503, 504) and attempt + 1 < self._max_retries:
                    retry_after = float(err.headers.get("Retry-After", 0) or (0.6 * (2**attempt)))
                    time.sleep(min(retry_after, 5.0))
                    continue
                raise
            except urllib.error.URLError as err:
                last_err = err
                if attempt + 1 < self._max_retries:
                    time.sleep(0.5 * (2**attempt))
                    continue
                raise

        raise RuntimeError(f"TMDB request failed after {self._max_retries} attempts: {last_err}")

    def fetch_movie_bundle(self, tmdb_id: int, regions: tuple[str, ...] = ("ID", "SG", "US")) -> NormalizedTmdbFilm:
        payload = self.get_json(
            f"/movie/{tmdb_id}",
            params={"append_to_response": "credits,watch/providers", "language": "en-US"},
        )
        return normalize_tmdb_payload(payload, regions=regions)


def normalize_tmdb_payload(
    payload: dict[str, Any],
    regions: tuple[str, ...] = ("ID", "SG", "US"),
) -> NormalizedTmdbFilm:
    """Convert raw TMDB `/movie/{id}?append_to_response=credits,watch/providers` JSON."""
    release_date = str(payload.get("release_date") or "")
    release_year = int(release_date[:4]) if len(release_date) >= 4 and release_date[:4].isdigit() else 0

    crew = payload.get("credits", {}).get("crew", []) or []
    director = next(
        (str(member.get("name", "")) for member in crew if member.get("job") == "Director"),
        "Unknown Director",
    )

    genres = [str(g.get("name", "")) for g in (payload.get("genres") or []) if g.get("name")]

    providers_root = payload.get("watch/providers", {}).get("results", {}) or {}
    watch_providers: dict[str, list[str]] = {}
    for region in regions:
        reg_data = providers_root.get(region.upper(), {}) or {}
        names: list[str] = []
        for bucket in ("flatrate", "free", "ads", "rent", "buy"):
            for item in reg_data.get(bucket, []) or []:
                provider_name = str(item.get("provider_name", "")).strip()
                if provider_name and provider_name not in names:
                    names.append(provider_name)
        watch_providers[region.upper()] = names

    return NormalizedTmdbFilm(
        tmdb_id=int(payload.get("id", 0)),
        title=str(payload.get("title") or payload.get("original_title") or ""),
        original_title=str(payload.get("original_title") or ""),
        release_year=release_year,
        runtime_min=int(payload.get("runtime") or 0),
        vote_average=round(float(payload.get("vote_average") or 0.0), 1),
        poster_path=str(payload.get("poster_path") or ""),
        backdrop_path=str(payload.get("backdrop_path") or ""),
        overview=str(payload.get("overview") or "").strip(),
        genres=genres,
        director=director,
        watch_providers=watch_providers,
    )


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Fetch normalized TMDB film metadata for MoveiHub.")
    parser.add_argument("tmdb_ids", nargs="*", type=int, help="One or more TMDB movie IDs")
    parser.add_argument("--regions", default="ID,SG,US", help="Comma-separated ISO-3166 region codes")
    args = parser.parse_args(argv)

    api_key = os.environ.get("TMDB_API_KEY", "").strip()
    if not api_key:
        print("TMDB_API_KEY environment variable is required for live lookups.", file=sys.stderr)
        return 2

    if not args.tmdb_ids:
        parser.print_help()
        return 2

    regions = tuple(r.strip().upper() for r in args.regions.split(",") if r.strip())
    client = TmdbSyncClient(api_key=api_key)
    records = [asdict(client.fetch_movie_bundle(mid, regions=regions)) for mid in args.tmdb_ids]
    print(json.dumps(records, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
