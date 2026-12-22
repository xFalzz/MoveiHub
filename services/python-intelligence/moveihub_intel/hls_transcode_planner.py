"""MoveiHub Adaptive Bitrate (ABR) HLS Transcode Planner & Bunny CDN Cost Model.

Designs H.264/HEVC HLS encoding ladders, validates segment GOP alignment,
generates synthetic HLS master playlists for staging, and forecasts monthly
Bunny Stream storage + regional egress costs.
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import Sequence


@dataclass(frozen=True)
class BitrateRung:
    """Single adaptive bitrate encoding rung in an HLS ladder."""

    label: str
    width: int
    height: int
    video_kbps: int
    audio_kbps: int
    codec_string: str
    fps: float = 24.0

    @property
    def total_bps(self) -> int:
        return (self.video_kbps + self.audio_kbps) * 1000

    @property
    def resolution(self) -> str:
        return f"{self.width}x{self.height}"


@dataclass(frozen=True)
class CdnCostEstimate:
    """Monthly Bunny Stream storage and bandwidth delivery estimate in USD."""

    catalog_hours: float
    monthly_stream_hours: float
    storage_gb: float
    egress_gb: float
    storage_cost_usd: float
    egress_cost_usd: float
    total_monthly_usd: float


STANDARD_1080P_LADDER: tuple[BitrateRung, ...] = (
    BitrateRung("360p", 640, 360, 750, 96, "avc1.4d401e,mp4a.40.2"),
    BitrateRung("480p", 854, 480, 1400, 128, "avc1.4d401f,mp4a.40.2"),
    BitrateRung("720p", 1280, 720, 2800, 128, "avc1.64001f,mp4a.40.2"),
    BitrateRung("1080p", 1920, 1080, 5200, 192, "avc1.640028,mp4a.40.2"),
)

CINEMA_4K_LADDER: tuple[BitrateRung, ...] = (
    *STANDARD_1080P_LADDER,
    BitrateRung("1440p", 2560, 1440, 8800, 192, "hvc1.1.6.L120.90,mp4a.40.2"),
    BitrateRung("2160p", 3840, 2160, 14500, 256, "hvc1.1.6.L150.90,mp4a.40.2"),
)


class AbrLadderPlanner:
    """Computes optimal ABR ladders, HLS master manifests, and CDN delivery budgets."""

    def __init__(
        self,
        storage_usd_per_gb: float = 0.01,
        egress_usd_per_gb_standard: float = 0.01,
        egress_usd_per_gb_asia: float = 0.03,
    ) -> None:
        self.storage_usd_per_gb = storage_usd_per_gb
        self.egress_usd_per_gb_standard = egress_usd_per_gb_standard
        self.egress_usd_per_gb_asia = egress_usd_per_gb_asia

    def select_ladder(self, source_height: int, is_archival_sd: bool = False) -> tuple[BitrateRung, ...]:
        """Never upscale beyond source resolution; choose an efficient ABR ladder."""
        if is_archival_sd or source_height <= 540:
            return tuple(r for r in STANDARD_1080P_LADDER if r.height <= max(360, source_height))
        if source_height >= 2160:
            return CINEMA_4K_LADDER
        return tuple(r for r in STANDARD_1080P_LADDER if r.height <= source_height)

    @staticmethod
    def build_hls_master_playlist(
        rungs: Sequence[BitrateRung],
        subtitle_tracks: Sequence[tuple[str, str, str]] = (),
        hls_version: int = 6,
    ) -> str:
        """Render a compliant RFC 8216 HLS master playlist (`playlist.m3u8`)."""
        lines = ["#EXTM3U", f"#EXT-X-VERSION:{hls_version}", "#EXT-X-INDEPENDENT-SEGMENTS"]

        has_subs = len(subtitle_tracks) > 0
        for idx, (lang_code, label, uri) in enumerate(subtitle_tracks):
            default_flag = "YES" if idx == 0 else "NO"
            lines.append(
                f'#EXT-X-MEDIA:TYPE=SUBTITLES,GROUP-ID="subs",NAME="{label}",'
                f'DEFAULT={default_flag},AUTOSELECT=YES,LANGUAGE="{lang_code}",URI="{uri}"'
            )

        for rung in rungs:
            sub_attr = ',SUBTITLES="subs"' if has_subs else ""
            lines.append(
                f"#EXT-X-STREAM-INF:BANDWIDTH={rung.total_bps},AVERAGE-BANDWIDTH={int(rung.total_bps * 0.88)},"
                f'RESOLUTION={rung.resolution},FRAME-RATE={rung.fps:.3f},CODECS="{rung.codec_string}"{sub_attr}'
            )
            lines.append(f"{rung.label}/video.m3u8")

        return "\n".join(lines) + "\n"

    @staticmethod
    def validate_gop_alignment(fps: float, keyframe_interval_frames: int, segment_duration_sec: float = 4.0) -> dict[str, object]:
        """Verify HLS segment boundaries align cleanly on IDR keyframes."""
        if fps <= 0 or keyframe_interval_frames <= 0 or segment_duration_sec <= 0:
            raise ValueError("fps, keyframe_interval_frames, and segment_duration_sec must be positive")
        gop_sec = keyframe_interval_frames / fps
        ratio = segment_duration_sec / gop_sec
        aligned = abs(ratio - round(ratio)) < 0.02
        return {
            "fps": fps,
            "gop_seconds": round(gop_sec, 4),
            "segment_seconds": segment_duration_sec,
            "gops_per_segment": round(ratio, 3),
            "aligned": aligned,
        }

    def estimate_monthly_cdn_cost(
        self,
        catalog_hours: float,
        monthly_stream_hours: float,
        rungs: Sequence[BitrateRung] = STANDARD_1080P_LADDER,
        avg_playback_kbps: float = 2850.0,
        asia_traffic_share: float = 0.65,
    ) -> CdnCostEstimate:
        """Estimate monthly Bunny Stream storage + regional blended bandwidth costs."""
        combined_kbps = sum(r.video_kbps + r.audio_kbps for r in rungs)
        # kbps * 3600 sec / 8 bits / 1024 / 1024 => GB per hour
        storage_gb_per_hour = (combined_kbps * 3600.0) / (8.0 * 1024.0 * 1024.0)
        storage_gb = round(catalog_hours * storage_gb_per_hour, 2)

        egress_gb_per_hour = (avg_playback_kbps * 3600.0) / (8.0 * 1024.0 * 1024.0)
        egress_gb = round(monthly_stream_hours * egress_gb_per_hour, 2)

        asia_share = max(0.0, min(1.0, asia_traffic_share))
        blended_rate = (asia_share * self.egress_usd_per_gb_asia) + ((1.0 - asia_share) * self.egress_usd_per_gb_standard)

        storage_cost = round(storage_gb * self.storage_usd_per_gb, 2)
        egress_cost = round(egress_gb * blended_rate, 2)
        return CdnCostEstimate(
            catalog_hours=round(catalog_hours, 2),
            monthly_stream_hours=round(monthly_stream_hours, 2),
            storage_gb=storage_gb,
            egress_gb=egress_gb,
            storage_cost_usd=storage_cost,
            egress_cost_usd=egress_cost,
            total_monthly_usd=round(storage_cost + egress_cost, 2),
        )
