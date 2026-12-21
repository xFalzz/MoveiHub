/**
 * @xfalzz/moveihub-sdk
 * Official zero-dependency SDK for MoveiHub Cinema Intelligence & Legal Screening Room.
 */

export { MoveiHubClient, MoveiHubError } from "./lib/client.js";
export { signBunnyStreamPath, normalizeStreamPrefix } from "./lib/signer.js";
export { scoreTasteDna, computeMoodSimilarity, formatRuntime } from "./lib/taste-dna.js";
