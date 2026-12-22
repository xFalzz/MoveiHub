/**
 * MoveiHub Compare Studio Deterministic Analysis Engine.
 * Compares two film or series dossiers across critical consensus, box-office ROI,
 * runtime delta, genre overlap, and regional legal streaming provider diffs.
 */

function normalizeSet(values = []) {
  return new Set(values.map((v) => String(v).trim()).filter(Boolean));
}

/**
 * Compute clean Box-Office ROI multiple (revenue / budget).
 * @param {number} budget
 * @param {number} revenue
 */
export function computeRoiMultiple(budget, revenue) {
  const b = Number(budget || 0);
  const r = Number(revenue || 0);
  if (!Number.isFinite(b) || !Number.isFinite(r) || b <= 0 || r <= 0) {
    return null;
  }
  return Number((r / b).toFixed(2));
}

/**
 * Compare two MoveiHub title dossiers and return structured dimension winners.
 * @param {Record<string, any>} left
 * @param {Record<string, any>} right
 */
export function compareCinemaDossiers(left, right) {
  if (!left || !right) {
    throw new Error("Both left and right title dossiers are required.");
  }

  const leftRating = Number(left.rating ?? left.voteAverage ?? 0);
  const rightRating = Number(right.rating ?? right.voteAverage ?? 0);
  const ratingDelta = Number((leftRating - rightRating).toFixed(2));

  const leftRuntime = Number(left.runtimeMinutes ?? 0);
  const rightRuntime = Number(right.runtimeMinutes ?? 0);
  const runtimeDeltaMinutes = leftRuntime - rightRuntime;

  const leftRoi = computeRoiMultiple(left.budget, left.revenue);
  const rightRoi = computeRoiMultiple(right.budget, right.revenue);

  const leftGenres = normalizeSet(left.genres || left.genresEn || []);
  const rightGenres = normalizeSet(right.genres || right.genresEn || []);
  const sharedGenres = [...leftGenres].filter((g) => rightGenres.has(g));
  const unionSize = new Set([...leftGenres, ...rightGenres]).size;
  const genreOverlapPct = unionSize > 0 ? Math.round((sharedGenres.length / unionSize) * 100) : 0;

  const leftProviders = normalizeSet(left.providers || []);
  const rightProviders = normalizeSet(right.providers || []);
  const sharedProviders = [...leftProviders].filter((p) => rightProviders.has(p));

  const winnerBy = {
    criticalScore: ratingDelta === 0 ? "tie" : ratingDelta > 0 ? "left" : "right",
    boxOfficeRoi:
      leftRoi === null && rightRoi === null
        ? "unavailable"
        : (leftRoi ?? -1) === (rightRoi ?? -1)
          ? "tie"
          : (leftRoi ?? -1) > (rightRoi ?? -1)
            ? "left"
            : "right",
    shorterWatch:
      leftRuntime <= 0 || rightRuntime <= 0
        ? "unavailable"
        : runtimeDeltaMinutes === 0
          ? "tie"
          : runtimeDeltaMinutes < 0
            ? "left"
            : "right",
  };

  return {
    leftTitle: String(left.title || "Title A"),
    rightTitle: String(right.title || "Title B"),
    ratingDelta,
    runtimeDeltaMinutes,
    roi: { left: leftRoi, right: rightRoi },
    sharedGenres,
    genreOverlapPct,
    sharedProviders,
    exclusiveLeftProviders: [...leftProviders].filter((p) => !rightProviders.has(p)),
    exclusiveRightProviders: [...rightProviders].filter((p) => !leftProviders.has(p)),
    winnerBy,
  };
}
