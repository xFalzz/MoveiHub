/**
 * @xfalzz/moveihub-sdk
 * Official zero-dependency SDK for MoveiHub Cinema Intelligence & Legal Screening Room.
 */

export { MoveiHubClient, MoveiHubError } from "./lib/client.js";
export { signBunnyStreamPath, normalizeStreamPrefix } from "./lib/signer.js";
export { scoreTasteDna, computeMoodSimilarity, formatRuntime } from "./lib/taste-dna.js";
export { SwrLruCache } from "./lib/cache.js";
export { compareCinemaDossiers, computeRoiMultiple } from "./lib/compare-engine.js";
export { WatchlistVault } from "./lib/watchlist-store.js";
export { parseVttSeconds, parseWebVttCues, findActiveCue } from "./lib/subtitle-cue.js";
export { describeLicense, validateCommercialCompliance } from "./lib/rights-validator.js";
