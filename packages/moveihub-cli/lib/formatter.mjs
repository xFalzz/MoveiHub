/**
 * MoveiHub CLI Table, Runtime & Currency Formatters (Zero Dependencies)
 */

export function formatMinutes(minutes) {
  const total = Math.max(0, Math.round(Number(minutes) || 0));
  const h = Math.floor(total / 60);
  const m = total % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

export function truncate(text, maxLen = 40) {
  const s = String(text ?? "");
  if (s.length <= maxLen) return s;
  return `${s.slice(0, Math.max(1, maxLen - 1))}…`;
}

/**
 * Render an aligned plain-text ASCII table for terminal output.
 * @param {string[]} headers
 * @param {string[][]} rows
 */
export function renderTable(headers, rows) {
  const widths = headers.map((h, i) =>
    Math.max(
      String(h).length,
      ...rows.map((r) => String(r[i] ?? "").length)
    )
  );

  const line = (cells) =>
    cells.map((cell, i) => String(cell ?? "").padEnd(widths[i])).join("  ");
  const rule = widths.map((w) => "-".repeat(w)).join("  ");

  return [line(headers), rule, ...rows.map(line)].join("\n");
}

/**
 * Parse CLI flags (`--key value`, `--flag`) alongside positional arguments.
 * @param {string[]} argv
 */
export function parseArgs(argv) {
  const positional = [];
  const flags = {};
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token.startsWith("--")) {
      const stripped = token.slice(2);
      const eqIdx = stripped.indexOf("=");
      if (eqIdx !== -1) {
        flags[stripped.slice(0, eqIdx)] = stripped.slice(eqIdx + 1);
      } else if (i + 1 < argv.length && !argv[i + 1].startsWith("--")) {
        flags[stripped] = argv[i + 1];
        i += 1;
      } else {
        flags[stripped] = true;
      }
    } else {
      positional.push(token);
    }
  }
  return { positional, flags };
}
