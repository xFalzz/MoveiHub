"""MoveiHub Subtitle Studio — WebVTT, SRT & ASS Processing Engine.

Provides cinema-grade subtitle engineering for MoveiHub's multi-language
Screening Room (`en`, `id`, `ja`, `ko`, `fr`, `es`):
  - Multi-format ingestion (WebVTT, SubRip `.srt`, basic SubStation Alpha `.ass`)
  - Millisecond timestamp shifting & linear FPS drift retiming (23.976 <-> 25.0 fps)
  - Automatic cinema line-wrapping (<= 42 chars/line, max 2 lines)
  - Bilingual track sync drift auditing (compares EN vs ID cue alignment)
  - Readability & broadcast QC scoring (CPS, min/max duration, overlap count)
"""

from __future__ import annotations

import re
from dataclasses import dataclass
from typing import Sequence

VTT_TS_RE = re.compile(r"(?:(\d{2,}):)?([0-5]\d):([0-5]\d)\.(\d{3})")
SRT_TS_RE = re.compile(r"(\d{2}):([0-5]\d):([0-5]\d),(\d{3})")
ASS_DIALOGUE_RE = re.compile(
    r"^Dialogue:\s*\d+,(\d+:\d{2}:\d{2}\.\d{2}),(\d+:\d{2}:\d{2}\.\d{2}),[^,]*,[^,]*,\d+,\d+,\d+,[^,]*,(.*)$"
)
HTML_TAG_RE = re.compile(r"<[^>]+>|\{[^}]+\}")


@dataclass(frozen=True)
class SubtitleCue:
    """Normalized subtitle cue independent of source file format."""

    index: int
    start_ms: int
    end_ms: int
    text: str

    @property
    def duration_ms(self) -> int:
        return self.end_ms - self.start_ms

    @property
    def plain_text(self) -> str:
        return HTML_TAG_RE.sub("", self.text).strip()

    @property
    def chars_per_second(self) -> float:
        if self.duration_ms <= 0:
            return float("inf")
        return len(self.plain_text.replace("\n", " ")) / (self.duration_ms / 1000.0)


@dataclass(frozen=True)
class SubtitleQualityReport:
    """Broadcast & streaming QC summary for a subtitle track."""

    cue_count: int
    total_duration_ms: int
    avg_cps: float
    p95_cps: float
    overlap_count: int
    too_short_count: int
    too_long_count: int
    overwide_line_count: int
    qc_score: float
    passed: bool


def parse_ms(raw: str) -> int:
    """Parse WebVTT (`HH:MM:SS.mmm`), SRT (`HH:MM:SS,mmm`), or ASS (`H:MM:SS.cc`)."""
    token = raw.strip()
    m_vtt = VTT_TS_RE.fullmatch(token)
    if m_vtt:
        h = int(m_vtt.group(1) or 0)
        return (((h * 60 + int(m_vtt.group(2))) * 60 + int(m_vtt.group(3))) * 1000) + int(m_vtt.group(4))

    m_srt = SRT_TS_RE.fullmatch(token)
    if m_srt:
        return (
            ((int(m_srt.group(1)) * 60 + int(m_srt.group(2))) * 60 + int(m_srt.group(3))) * 1000
            + int(m_srt.group(4))
        )

    ass_match = re.fullmatch(r"(\d+):([0-5]\d):([0-5]\d)\.(\d{2})", token)
    if ass_match:
        return (
            ((int(ass_match.group(1)) * 60 + int(ass_match.group(2))) * 60 + int(ass_match.group(3))) * 1000
            + int(ass_match.group(4)) * 10
        )

    raise ValueError(f"Unsupported subtitle timestamp: {raw!r}")


def format_vtt_ms(ms: int) -> str:
    """Format milliseconds into canonical WebVTT `HH:MM:SS.mmm`."""
    safe = max(0, int(ms))
    hours, rem = divmod(safe, 3_600_000)
    minutes, rem = divmod(rem, 60_000)
    seconds, millis = divmod(rem, 1_000)
    return f"{hours:02d}:{minutes:02d}:{seconds:02d}.{millis:03d}"


def wrap_cinema_lines(text: str, max_chars_per_line: int = 42, max_lines: int = 2) -> str:
    """Re-balance subtitle text into crisp, readable cinema lines."""
    words = " ".join(text.replace("\\N", " ").split()).split(" ")
    if not words or words == [""]:
        return ""
    joined = " ".join(words)
    if len(joined) <= max_chars_per_line:
        return joined

    lines: list[str] = []
    current = ""
    for word in words:
        candidate = f"{current} {word}".strip()
        if len(candidate) <= max_chars_per_line or not current:
            current = candidate
        else:
            lines.append(current)
            current = word
            if len(lines) == max_lines - 1:
                break

    used_words = sum(len(ln.split()) for ln in lines)
    remainder = " ".join(words[used_words:])
    if remainder:
        lines.append(remainder)
    return "\n".join(lines[:max_lines])


class SubtitleStudio:
    """Unified multi-format subtitle parser, retimer, converter, and QC auditor."""

    @staticmethod
    def parse_srt(content: str) -> list[SubtitleCue]:
        cleaned = content.lstrip("\ufeff").replace("\r\n", "\n").replace("\r", "\n").strip()
        cues: list[SubtitleCue] = []
        for block in re.split(r"\n{2,}", cleaned):
            lines = [ln.strip() for ln in block.splitlines() if ln.strip()]
            if len(lines) < 2:
                continue
            if lines[0].isdigit() and "-->" in lines[1]:
                timing, text_lines = lines[1], lines[2:]
            elif "-->" in lines[0]:
                timing, text_lines = lines[0], lines[1:]
            else:
                continue
            start_str, end_str = [p.strip().split()[0] for p in timing.split("-->", 1)]
            cues.append(
                SubtitleCue(
                    index=len(cues) + 1,
                    start_ms=parse_ms(start_str),
                    end_ms=parse_ms(end_str),
                    text="\n".join(text_lines),
                )
            )
        return cues

    @staticmethod
    def parse_vtt(content: str) -> list[SubtitleCue]:
        cleaned = content.lstrip("\ufeff").replace("\r\n", "\n").replace("\r", "\n")
        lines = cleaned.split("\n")
        if not lines or not lines[0].startswith("WEBVTT"):
            raise ValueError("Missing WEBVTT header")

        cues: list[SubtitleCue] = []
        i = 1
        while i < len(lines):
            cur = lines[i].strip()
            if not cur or cur.startswith(("NOTE", "STYLE", "REGION")):
                while i < len(lines) and lines[i].strip():
                    i += 1
                i += 1
                continue
            if "-->" not in cur:
                if i + 1 < len(lines) and "-->" in lines[i + 1]:
                    i += 1
                    cur = lines[i].strip()
                else:
                    i += 1
                    continue
            start_raw, end_raw = [p.strip().split()[0] for p in cur.split("-->", 1)]
            j = i + 1
            text_lines: list[str] = []
            while j < len(lines) and lines[j].strip():
                text_lines.append(lines[j])
                j += 1
            cues.append(
                SubtitleCue(
                    index=len(cues) + 1,
                    start_ms=parse_ms(start_raw),
                    end_ms=parse_ms(end_raw),
                    text="\n".join(text_lines),
                )
            )
            i = j + 1
        return cues

    @staticmethod
    def parse_ass(content: str) -> list[SubtitleCue]:
        cues: list[SubtitleCue] = []
        for raw_line in content.replace("\r\n", "\n").splitlines():
            match = ASS_DIALOGUE_RE.match(raw_line.strip())
            if not match:
                continue
            start_ms = parse_ms(match.group(1))
            end_ms = parse_ms(match.group(2))
            text = HTML_TAG_RE.sub("", match.group(3)).replace("\\N", "\n").strip()
            cues.append(SubtitleCue(index=len(cues) + 1, start_ms=start_ms, end_ms=end_ms, text=text))
        return cues

    @staticmethod
    def shift_and_scale(
        cues: Sequence[SubtitleCue],
        offset_ms: int = 0,
        source_fps: float = 24.0,
        target_fps: float = 24.0,
    ) -> list[SubtitleCue]:
        """Apply constant offset and frame-rate ratio scaling (e.g. 23.976 -> 25.0 fps)."""
        if source_fps <= 0 or target_fps <= 0:
            raise ValueError("Frame rates must be positive")
        ratio = source_fps / target_fps
        retimed: list[SubtitleCue] = []
        for idx, cue in enumerate(cues, start=1):
            new_start = max(0, round(cue.start_ms * ratio) + offset_ms)
            new_end = max(new_start + 250, round(cue.end_ms * ratio) + offset_ms)
            retimed.append(SubtitleCue(index=idx, start_ms=new_start, end_ms=new_end, text=cue.text))
        return retimed

    @staticmethod
    def render_webvtt(cues: Sequence[SubtitleCue], rewrap: bool = False) -> str:
        """Render normalized cues into clean, compliant WebVTT output."""
        blocks = ["WEBVTT", ""]
        for cue in cues:
            body = wrap_cinema_lines(cue.plain_text) if rewrap else cue.text
            blocks.append(f"{format_vtt_ms(cue.start_ms)} --> {format_vtt_ms(cue.end_ms)}")
            blocks.append(body)
            blocks.append("")
        return "\n".join(blocks).rstrip() + "\n"

    @staticmethod
    def audit_quality(
        cues: Sequence[SubtitleCue],
        max_cps: float = 21.0,
        min_duration_ms: int = 700,
        max_duration_ms: int = 7500,
        max_line_width: int = 44,
    ) -> SubtitleQualityReport:
        """Compute streaming QC metrics and an overall 0-100 readability score."""
        if not cues:
            return SubtitleQualityReport(0, 0, 0.0, 0.0, 0, 0, 0, 0, 0.0, False)

        overlaps = 0
        too_short = 0
        too_long = 0
        overwide = 0
        cps_samples: list[float] = []

        prev_end = -1
        for cue in cues:
            if prev_end > cue.start_ms:
                overlaps += 1
            prev_end = max(prev_end, cue.end_ms)

            if cue.duration_ms < min_duration_ms:
                too_short += 1
            elif cue.duration_ms > max_duration_ms:
                too_long += 1

            for ln in cue.plain_text.splitlines():
                if len(ln) > max_line_width:
                    overwide += 1

            if cue.duration_ms > 0:
                cps_samples.append(cue.chars_per_second)

        cps_samples.sort()
        avg_cps = round(sum(cps_samples) / len(cps_samples), 2) if cps_samples else 0.0
        p95_idx = min(len(cps_samples) - 1, int(len(cps_samples) * 0.95))
        p95_cps = round(cps_samples[p95_idx], 2) if cps_samples else 0.0

        penalty = (
            overlaps * 8.0
            + too_short * 2.5
            + too_long * 2.0
            + overwide * 1.5
            + max(0.0, p95_cps - max_cps) * 2.5
        )
        score = round(max(0.0, min(100.0, 100.0 - penalty)), 1)
        passed = overlaps == 0 and score >= 75.0
        return SubtitleQualityReport(
            cue_count=len(cues),
            total_duration_ms=cues[-1].end_ms,
            avg_cps=avg_cps,
            p95_cps=p95_cps,
            overlap_count=overlaps,
            too_short_count=too_short,
            too_long_count=too_long,
            overwide_line_count=overwide,
            qc_score=score,
            passed=passed,
        )

    @staticmethod
    def compare_bilingual_sync(
        primary_cues: Sequence[SubtitleCue],
        localized_cues: Sequence[SubtitleCue],
        max_drift_ms: int = 1200,
    ) -> dict[str, object]:
        """Compare primary (EN) and localized (ID) subtitle timing alignment."""
        pair_count = min(len(primary_cues), len(localized_cues))
        drifts = [
            abs(primary_cues[i].start_ms - localized_cues[i].start_ms)
            for i in range(pair_count)
        ]
        max_observed = max(drifts) if drifts else 0
        avg_drift = round(sum(drifts) / len(drifts), 1) if drifts else 0.0
        out_of_sync = sum(1 for d in drifts if d > max_drift_ms)
        return {
            "primary_count": len(primary_cues),
            "localized_count": len(localized_cues),
            "count_delta": abs(len(primary_cues) - len(localized_cues)),
            "avg_start_drift_ms": avg_drift,
            "max_start_drift_ms": max_observed,
            "out_of_sync_cues": out_of_sync,
            "aligned": out_of_sync == 0 and abs(len(primary_cues) - len(localized_cues)) <= 2,
        }
