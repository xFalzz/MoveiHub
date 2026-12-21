#!/usr/bin/env python3
"""MoveiHub WebVTT Subtitle Validator & SRT-to-WebVTT Normalizer.

Production media-operations utility for auditing closed captions and multi-language
subtitle tracks (`en`, `id`, `ja`, `ko`, `fr`, `es`) before uploading to Bunny Stream
or Neon PostgreSQL `SubtitleTrack` records.

Features:
- Strict WebVTT header and cue timestamp parser (`HH:MM:SS.mmm` and `MM:SS.mmm`)
- Overlap, negative-duration, excessive-duration, and reading-speed (CPS) checks
- Automatic SubRip (`.srt`) to clean WebVTT (`.vtt`) converter
- Zero third-party dependencies (Python 3.10+ stdlib only)
"""

from __future__ import annotations

import argparse
import json
import re
import sys
from dataclasses import asdict, dataclass
from pathlib import Path
from typing import Iterable

VTT_TIMESTAMP_RE = re.compile(
    r"^(?:(?P<hours>\d{2,}):)?(?P<minutes>[0-5]\d):(?P<seconds>[0-5]\d)\.(?P<millis>\d{3})$"
)
SRT_TIMESTAMP_RE = re.compile(
    r"(?P<hours>\d{2}):(?P<minutes>[0-5]\d):(?P<seconds>[0-5]\d),(?P<millis>\d{3})"
)
HTML_TAG_RE = re.compile(r"<[^>]+>")


@dataclass(frozen=True)
class SubtitleCue:
    """Single parsed subtitle cue with millisecond precision."""

    index: int
    start_ms: int
    end_ms: int
    text: str
    line_number: int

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
class ValidationIssue:
    """Structured diagnostic emitted during subtitle validation."""

    severity: str  # "ERROR" | "WARNING"
    code: str
    line_number: int
    message: str


@dataclass(frozen=True)
class ValidationReport:
    """Summary output for a single WebVTT subtitle file."""

    source: str
    cue_count: int
    total_duration_sec: float
    avg_cps: float
    max_cps: float
    errors: list[ValidationIssue]
    warnings: list[ValidationIssue]

    @property
    def is_valid(self) -> bool:
        return len(self.errors) == 0


def parse_vtt_timestamp(raw: str) -> int:
    """Convert a WebVTT timestamp string to total milliseconds."""
    match = VTT_TIMESTAMP_RE.match(raw.strip())
    if not match:
        raise ValueError(f"Invalid WebVTT timestamp: {raw!r}")
    hours = int(match.group("hours") or 0)
    minutes = int(match.group("minutes"))
    seconds = int(match.group("seconds"))
    millis = int(match.group("millis"))
    return (((hours * 60) + minutes) * 60 + seconds) * 1000 + millis


def format_vtt_timestamp(ms: int) -> str:
    """Format milliseconds into canonical `HH:MM:SS.mmm` WebVTT timestamp."""
    if ms < 0:
        raise ValueError("Timestamp milliseconds must be non-negative")
    hours, rem = divmod(ms, 3_600_000)
    minutes, rem = divmod(rem, 60_000)
    seconds, millis = divmod(rem, 1_000)
    return f"{hours:02d}:{minutes:02d}:{seconds:02d}.{millis:03d}"


def parse_webvtt(content: str, source: str = "<memory>") -> tuple[list[SubtitleCue], list[ValidationIssue]]:
    """Parse a WebVTT payload into cues plus structural parse issues."""
    issues: list[ValidationIssue] = []
    cues: list[SubtitleCue] = []

    normalized = content.lstrip("\ufeff").replace("\r\n", "\n").replace("\r", "\n")
    lines = normalized.split("\n")

    if not lines or not lines[0].startswith("WEBVTT"):
        issues.append(
            ValidationIssue(
                severity="ERROR",
                code="MISSING_WEBVTT_HEADER",
                line_number=1,
                message="File must begin with a valid 'WEBVTT' header line.",
            )
        )
        return cues, issues

    i = 1
    cue_index = 0
    total_lines = len(lines)

    while i < total_lines:
        line = lines[i].strip()
        if not line:
            i += 1
            continue

        # Skip NOTE / STYLE / REGION metadata blocks
        if line.startswith(("NOTE", "STYLE", "REGION")):
            while i < total_lines and lines[i].strip():
                i += 1
            continue

        timing_line_idx = i
        if "-->" not in lines[i]:
            # Optional cue identifier line preceding timing line
            if i + 1 < total_lines and "-->" in lines[i + 1]:
                timing_line_idx = i + 1
            else:
                issues.append(
                    ValidationIssue(
                        severity="WARNING",
                        code="UNEXPECTED_LINE",
                        line_number=i + 1,
                        message=f"Skipping unexpected non-cue line: {lines[i]!r}",
                    )
                )
                i += 1
                continue

        timing_raw = lines[timing_line_idx].strip()
        parts = timing_raw.split("-->")
        if len(parts) != 2:
            issues.append(
                ValidationIssue(
                    severity="ERROR",
                    code="MALFORMED_TIMING_LINE",
                    line_number=timing_line_idx + 1,
                    message=f"Malformed cue timing line: {timing_raw!r}",
                )
            )
            i = timing_line_idx + 1
            continue

        start_token = parts[0].strip()
        end_token = parts[1].strip().split()[0] if parts[1].strip() else ""

        try:
            start_ms = parse_vtt_timestamp(start_token)
            end_ms = parse_vtt_timestamp(end_token)
        except ValueError as exc:
            issues.append(
                ValidationIssue(
                    severity="ERROR",
                    code="INVALID_TIMESTAMP",
                    line_number=timing_line_idx + 1,
                    message=str(exc),
                )
            )
            i = timing_line_idx + 1
            continue

        text_lines: list[str] = []
        j = timing_line_idx + 1
        while j < total_lines and lines[j].strip() != "":
            text_lines.append(lines[j])
            j += 1

        cue_index += 1
        cues.append(
            SubtitleCue(
                index=cue_index,
                start_ms=start_ms,
                end_ms=end_ms,
                text="\n".join(text_lines),
                line_number=timing_line_idx + 1,
            )
        )
        i = j + 1

    return cues, issues


def validate_webvtt(
    content: str,
    source: str = "<memory>",
    max_cps: float = 22.0,
    max_cue_duration_ms: int = 8_000,
    max_lines_per_cue: int = 3,
) -> ValidationReport:
    """Validate WebVTT structure, timing monotonicity, overlaps, and readability."""
    cues, parse_issues = parse_webvtt(content, source=source)
    errors = [issue for issue in parse_issues if issue.severity == "ERROR"]
    warnings = [issue for issue in parse_issues if issue.severity == "WARNING"]

    if not cues and not errors:
        warnings.append(
            ValidationIssue(
                severity="WARNING",
                code="EMPTY_SUBTITLE_TRACK",
                line_number=1,
                message="WebVTT file contains zero subtitle cues.",
            )
        )

    prev_cue: SubtitleCue | None = None
    cps_values: list[float] = []

    for cue in cues:
        if cue.duration_ms <= 0:
            errors.append(
                ValidationIssue(
                    severity="ERROR",
                    code="NON_POSITIVE_DURATION",
                    line_number=cue.line_number,
                    message=f"Cue #{cue.index} ends before or at start ({cue.start_ms}ms -> {cue.end_ms}ms).",
                )
            )
        elif cue.duration_ms > max_cue_duration_ms:
            warnings.append(
                ValidationIssue(
                    severity="WARNING",
                    code="EXCESSIVE_CUE_DURATION",
                    line_number=cue.line_number,
                    message=f"Cue #{cue.index} lasts {cue.duration_ms / 1000:.2f}s (recommended <= {max_cue_duration_ms / 1000:.1f}s).",
                )
            )

        if not cue.plain_text:
            warnings.append(
                ValidationIssue(
                    severity="WARNING",
                    code="EMPTY_CUE_TEXT",
                    line_number=cue.line_number,
                    message=f"Cue #{cue.index} has no visible text content.",
                )
            )

        line_count = len(cue.text.splitlines())
        if line_count > max_lines_per_cue:
            warnings.append(
                ValidationIssue(
                    severity="WARNING",
                    code="TOO_MANY_LINES",
                    line_number=cue.line_number,
                    message=f"Cue #{cue.index} spans {line_count} lines (cinema readability limit is {max_lines_per_cue}).",
                )
            )

        if prev_cue is not None:
            if cue.start_ms < prev_cue.start_ms:
                errors.append(
                    ValidationIssue(
                        severity="ERROR",
                        code="OUT_OF_ORDER_CUE",
                        line_number=cue.line_number,
                        message=f"Cue #{cue.index} starts ({cue.start_ms}ms) before previous cue #{prev_cue.index} ({prev_cue.start_ms}ms).",
                    )
                )
            elif cue.start_ms < prev_cue.end_ms:
                warnings.append(
                    ValidationIssue(
                        severity="WARNING",
                        code="OVERLAPPING_CUES",
                        line_number=cue.line_number,
                        message=(
                            f"Cue #{cue.index} overlaps cue #{prev_cue.index} by "
                            f"{prev_cue.end_ms - cue.start_ms}ms."
                        ),
                    )
                )

        if cue.duration_ms > 0 and cue.plain_text:
            cps = cue.chars_per_second
            cps_values.append(cps)
            if cps > max_cps:
                warnings.append(
                    ValidationIssue(
                        severity="WARNING",
                        code="HIGH_READING_SPEED",
                        line_number=cue.line_number,
                        message=f"Cue #{cue.index} reading speed is {cps:.1f} CPS (limit {max_cps:.1f} CPS).",
                    )
                )

        prev_cue = cue

    total_duration_sec = round((cues[-1].end_ms / 1000.0), 3) if cues else 0.0
    avg_cps = round(sum(cps_values) / len(cps_values), 2) if cps_values else 0.0
    highest_cps = round(max(cps_values), 2) if cps_values else 0.0

    return ValidationReport(
        source=source,
        cue_count=len(cues),
        total_duration_sec=total_duration_sec,
        avg_cps=avg_cps,
        max_cps=highest_cps,
        errors=errors,
        warnings=warnings,
    )


def convert_srt_to_webvtt(srt_content: str) -> str:
    """Convert a standard SubRip (`.srt`) file into clean WebVTT format."""
    cleaned = srt_content.lstrip("\ufeff").replace("\r\n", "\n").replace("\r", "\n").strip()
    blocks = re.split(r"\n{2,}", cleaned)
    out_blocks: list[str] = ["WEBVTT", ""]

    for block in blocks:
        lines = [ln.rstrip() for ln in block.splitlines() if ln.strip() != ""]
        if len(lines) < 2:
            continue

        # Drop numeric SRT index line if present
        if lines[0].isdigit() and "-->" in lines[1]:
            timing_line = lines[1]
            payload = lines[2:]
        elif "-->" in lines[0]:
            timing_line = lines[0]
            payload = lines[1:]
        else:
            continue

        vtt_timing = SRT_TIMESTAMP_RE.sub(
            lambda m: f"{m.group('hours')}:{m.group('minutes')}:{m.group('seconds')}.{m.group('millis')}",
            timing_line,
        )
        out_blocks.append(vtt_timing)
        out_blocks.extend(payload)
        out_blocks.append("")

    return "\n".join(out_blocks).rstrip() + "\n"


def iter_vtt_files(targets: Iterable[Path]) -> list[Path]:
    """Expand file/directory arguments into a sorted list of `.vtt` files."""
    discovered: list[Path] = []
    for target in targets:
        if target.is_dir():
            discovered.extend(sorted(target.rglob("*.vtt")))
        elif target.is_file():
            discovered.append(target)
    return discovered


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        description="MoveiHub WebVTT subtitle validator and SRT-to-WebVTT normalizer."
    )
    parser.add_argument("paths", nargs="*", help="WebVTT files or directories to audit")
    parser.add_argument("--convert-srt", type=Path, help="Convert an input .srt file to .vtt on stdout or --output")
    parser.add_argument("--output", type=Path, help="Destination file path for --convert-srt")
    parser.add_argument("--max-cps", type=float, default=22.0, help="Maximum readable characters per second")
    parser.add_argument("--json", action="store_true", help="Emit machine-readable JSON validation output")
    args = parser.parse_args(argv)

    if args.convert_srt:
        raw_srt = args.convert_srt.read_text(encoding="utf-8")
        vtt_text = convert_srt_to_webvtt(raw_srt)
        if args.output:
            args.output.write_text(vtt_text, encoding="utf-8")
            print(f"Converted {args.convert_srt} -> {args.output}")
        else:
            sys.stdout.write(vtt_text)
        return 0

    if not args.paths:
        parser.print_help()
        return 2

    files = iter_vtt_files(Path(p) for p in args.paths)
    reports = [
        validate_webvtt(f.read_text(encoding="utf-8"), source=str(f), max_cps=args.max_cps)
        for f in files
    ]

    if args.json:
        print(json.dumps([asdict(r) for r in reports], indent=2))
    else:
        for rep in reports:
            status = "PASS" if rep.is_valid else "FAIL"
            print(
                f"[{status}] {rep.source}: {rep.cue_count} cues, "
                f"{rep.total_duration_sec:.1f}s, avg {rep.avg_cps:.1f} CPS "
                f"({len(rep.errors)} errors, {len(rep.warnings)} warnings)"
            )
            for issue in rep.errors + rep.warnings:
                print(f"  L{issue.line_number} [{issue.severity}:{issue.code}] {issue.message}")

    return 0 if all(r.is_valid for r in reports) else 1


if __name__ == "__main__":
    raise SystemExit(main())
