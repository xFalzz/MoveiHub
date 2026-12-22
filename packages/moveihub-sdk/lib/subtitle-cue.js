/**
 * MoveiHub WebVTT Cue Parser & Binary-Search Active Cue Engine.
 * Designed for Native Zero-Ad Cinema Player custom caption overlays.
 */

const TS_RE = /^(?:(\d{2,}):)?([0-5]\d):([0-5]\d)\.(\d{3})$/;

/**
 * Convert a WebVTT timestamp (`HH:MM:SS.mmm` or `MM:SS.mmm`) to seconds.
 * @param {string} raw
 */
export function parseVttSeconds(raw) {
  const match = TS_RE.exec(String(raw || "").trim());
  if (!match) {
    throw new Error(`Invalid WebVTT timestamp: "${raw}"`);
  }
  const hrs = Number(match[1] || 0);
  const mins = Number(match[2]);
  const secs = Number(match[3]);
  const ms = Number(match[4]);
  return hrs * 3600 + mins * 60 + secs + ms / 1000;
}

/**
 * Parse a WebVTT string into sorted subtitle cues.
 * @param {string} vttSource
 */
export function parseWebVttCues(vttSource) {
  const normalized = String(vttSource || "").replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  const lines = normalized.split("\n");
  if (!lines[0]?.startsWith("WEBVTT")) {
    throw new Error("Invalid WebVTT payload: missing WEBVTT header.");
  }

  const cues = [];
  let i = 1;
  while (i < lines.length) {
    let line = lines[i].trim();
    if (!line || line.startsWith("NOTE") || line.startsWith("STYLE")) {
      while (i < lines.length && lines[i].trim()) i += 1;
      i += 1;
      continue;
    }
    if (!line.includes("-->")) {
      if (i + 1 < lines.length && lines[i + 1].includes("-->")) {
        i += 1;
        line = lines[i].trim();
      } else {
        i += 1;
        continue;
      }
    }
    const [startPart, endPartRaw] = line.split("-->");
    const endPart = (endPartRaw || "").trim().split(/\s+/)[0];
    const startSec = parseVttSeconds(startPart);
    const endSec = parseVttSeconds(endPart);

    const textLines = [];
    let j = i + 1;
    while (j < lines.length && lines[j].trim() !== "") {
      textLines.push(lines[j]);
      j += 1;
    }

    if (endSec > startSec && textLines.length > 0) {
      cues.push({
        id: cues.length + 1,
        startSec,
        endSec,
        text: textLines.join("\n"),
      });
    }
    i = j + 1;
  }

  return cues.sort((a, b) => a.startSec - b.startSec);
}

/**
 * O(log N) binary search returning the active cue at `currentTimeSec` (or null).
 * @param {Array<{ id: number; startSec: number; endSec: number; text: string }>} cues
 * @param {number} currentTimeSec
 */
export function findActiveCue(cues, currentTimeSec) {
  if (!Array.isArray(cues) || cues.length === 0) return null;
  let lo = 0;
  let hi = cues.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    const cue = cues[mid];
    if (currentTimeSec < cue.startSec) {
      hi = mid - 1;
    } else if (currentTimeSec > cue.endSec) {
      lo = mid + 1;
    } else {
      return cue;
    }
  }
  return null;
}
