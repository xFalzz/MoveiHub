import 'server-only';

interface RateLimitState {
  burstTimestamps: number[];
  windowTimestamps: number[];
  cooldownUntil: number;
}

const BURST_WINDOW_MS = 30 * 1000; // 30 seconds
const BURST_MAX = 6;

const SUSTAINED_WINDOW_MS = 5 * 60 * 1000; // 5 minutes
const SUSTAINED_MAX = 20;

const COOLDOWN_MS = 2 * 60 * 1000; // 2 minute cooldown on repeated abuse

const states = new Map<string, RateLimitState>();

export function checkAiRateLimit(key: string): {
  allowed: boolean;
  retryAfterSec: number;
} {
  const now = Date.now();

  if (states.size > 2500) {
    for (const [k, v] of states.entries()) {
      const latest = v.windowTimestamps[v.windowTimestamps.length - 1] ?? 0;
      if (now - latest > SUSTAINED_WINDOW_MS && v.cooldownUntil <= now) {
        states.delete(k);
      }
    }
  }

  let state = states.get(key);
  if (!state) {
    state = { burstTimestamps: [], windowTimestamps: [], cooldownUntil: 0 };
    states.set(key, state);
  }

  if (state.cooldownUntil > now) {
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((state.cooldownUntil - now) / 1000)),
    };
  }

  state.burstTimestamps = state.burstTimestamps.filter((ts) => now - ts < BURST_WINDOW_MS);
  state.windowTimestamps = state.windowTimestamps.filter((ts) => now - ts < SUSTAINED_WINDOW_MS);

  if (state.burstTimestamps.length >= BURST_MAX) {
    const oldestBurst = state.burstTimestamps[0] ?? now;
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((BURST_WINDOW_MS - (now - oldestBurst)) / 1000)),
    };
  }

  if (state.windowTimestamps.length >= SUSTAINED_MAX) {
    state.cooldownUntil = now + COOLDOWN_MS;
    return {
      allowed: false,
      retryAfterSec: Math.ceil(COOLDOWN_MS / 1000),
    };
  }

  state.burstTimestamps.push(now);
  state.windowTimestamps.push(now);

  return { allowed: true, retryAfterSec: 0 };
}
