/**
 * Portable Taste DNA & Editorial Similarity Engine (Zero Dependencies)
 * Mirrors MoveiHub's Screening Room recommendation layers in plain ESM JavaScript.
 */

/**
 * Compute Jaccard mood tag overlap in [0, 1].
 * @param {string[]} leftTags
 * @param {string[]} rightTags
 */
export function computeMoodSimilarity(leftTags = [], rightTags = []) {
  const left = new Set(leftTags.map((t) => String(t).toLowerCase().trim()).filter(Boolean));
  const right = new Set(rightTags.map((t) => String(t).toLowerCase().trim()).filter(Boolean));
  if (left.size === 0 || right.size === 0) return 0;

  let intersection = 0;
  for (const tag of left) {
    if (right.has(tag)) intersection += 1;
  }
  const union = left.size + right.size - intersection;
  return union > 0 ? intersection / union : 0;
}

/**
 * Format runtime in minutes into crisp cinema notation (e.g., `1h 42m`).
 * @param {number} minutes
 */
export function formatRuntime(minutes) {
  const safe = Math.max(0, Math.round(Number(minutes) || 0));
  const hrs = Math.floor(safe / 60);
  const mins = safe % 60;
  if (hrs === 0) return `${mins}m`;
  if (mins === 0) return `${hrs}h`;
  return `${hrs}h ${mins}m`;
}

/**
 * Rank legal screening candidates for a Taste DNA viewer profile.
 * @param {Array<{
 *   slug: string;
 *   title: string;
 *   year?: number;
 *   strand?: string;
 *   rating?: number;
 *   moodTags?: string[];
 *   hasNativeStream?: boolean;
 * }>} catalog
 * @param {{
 *   moods?: string[];
 *   strands?: string[];
 *   watchedSlugs?: string[];
 *   preferModern?: boolean;
 *   limit?: number;
 * }} profile
 */
export function scoreTasteDna(catalog, profile = {}) {
  const watched = new Set(profile.watchedSlugs || []);
  const prefMoods = profile.moods || [];
  const prefStrands = new Set((profile.strands || []).map((s) => String(s).toLowerCase()));
  const preferModern = profile.preferModern !== false;
  const limit = Math.max(1, Number(profile.limit ?? 8));

  return catalog
    .filter((film) => film && film.slug && !watched.has(film.slug))
    .map((film) => {
      const moodScore = computeMoodSimilarity(prefMoods, film.moodTags || []);
      const strandScore = prefStrands.has(String(film.strand || "").toLowerCase()) ? 1 : 0.15;
      const year = Number(film.year || 2000);
      const eraScore = preferModern
        ? year >= 2012
          ? 1
          : year >= 1980
            ? 0.55
            : 0.25
        : year < 1980
          ? 1
          : 0.45;
      const clampedRating = Math.max(0, Math.min(10, Number(film.rating || 7.0)));
      const qualityScore = (clampedRating * 0.65 + 7.4 * 0.35) / 10;
      const nativeBonus = film.hasNativeStream ? 0.06 : 0;

      const totalScore = Number(
        (0.42 * moodScore + 0.24 * strandScore + 0.14 * eraScore + 0.2 * qualityScore + nativeBonus).toFixed(4)
      );

      return {
        ...film,
        score: totalScore,
        breakdown: {
          moodScore: Number(moodScore.toFixed(4)),
          strandScore,
          eraScore,
          qualityScore: Number(qualityScore.toFixed(4)),
        },
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}
