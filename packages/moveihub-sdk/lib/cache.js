/**
 * MoveiHub LRU + TTL + Stale-While-Revalidate Cache with Request Coalescing.
 * Prevents duplicate concurrent API fetches (stampede protection) across Node & Browser runtimes.
 */

export class SwrLruCache {
  /**
   * @param {{ maxEntries?: number; defaultTtlMs?: number; staleGraceMs?: number; now?: () => number }} [options]
   */
  constructor(options = {}) {
    this.maxEntries = Math.max(8, Number(options.maxEntries ?? 256));
    this.defaultTtlMs = Math.max(500, Number(options.defaultTtlMs ?? 60_000));
    this.staleGraceMs = Math.max(0, Number(options.staleGraceMs ?? 120_000));
    this.now = typeof options.now === "function" ? options.now : () => Date.now();
    this.store = new Map();
    this.inflight = new Map();
    this.stats = { hits: 0, staleHits: 0, misses: 0, coalesced: 0, evictions: 0 };
  }

  /**
   * Store a value with bounded LRU eviction.
   * @param {string} key
   * @param {unknown} value
   * @param {number} [ttlMs]
   */
  set(key, value, ttlMs = this.defaultTtlMs) {
    const now = this.now();
    if (this.store.has(key)) {
      this.store.delete(key);
    } else if (this.store.size >= this.maxEntries) {
      const oldestKey = this.store.keys().next().value;
      if (oldestKey !== undefined) {
        this.store.delete(oldestKey);
        this.stats.evictions += 1;
      }
    }
    this.store.set(key, {
      value,
      expiresAt: now + Math.max(100, Number(ttlMs)),
      staleUntil: now + Math.max(100, Number(ttlMs)) + this.staleGraceMs,
    });
  }

  /**
   * Peek current cache state without triggering network I/O.
   * @param {string} key
   */
  get(key) {
    const entry = this.store.get(key);
    if (!entry) return undefined;
    const now = this.now();
    if (now > entry.staleUntil) {
      this.store.delete(key);
      return undefined;
    }
    // Promote LRU recency
    this.store.delete(key);
    this.store.set(key, entry);
    return {
      value: entry.value,
      fresh: now <= entry.expiresAt,
      stale: now > entry.expiresAt && now <= entry.staleUntil,
    };
  }

  /**
   * Resolve a key using fresh cache, stale-while-revalidate background refresh,
   * or single-flight coalesced loader.
   * @template T
   * @param {string} key
   * @param {() => Promise<T>} loader
   * @param {{ ttlMs?: number }} [opts]
   * @returns {Promise<T>}
   */
  async getOrLoad(key, loader, opts = {}) {
    const cached = this.get(key);
    if (cached && cached.fresh) {
      this.stats.hits += 1;
      return cached.value;
    }

    if (cached && cached.stale) {
      this.stats.staleHits += 1;
      if (!this.inflight.has(key)) {
        const bg = Promise.resolve()
          .then(() => loader())
          .then((val) => {
            this.set(key, val, opts.ttlMs);
            return val;
          })
          .catch(() => cached.value)
          .finally(() => this.inflight.delete(key));
        this.inflight.set(key, bg);
      }
      return cached.value;
    }

    if (this.inflight.has(key)) {
      this.stats.coalesced += 1;
      return this.inflight.get(key);
    }

    this.stats.misses += 1;
    const promise = Promise.resolve()
      .then(() => loader())
      .then((val) => {
        this.set(key, val, opts.ttlMs);
        return val;
      })
      .finally(() => this.inflight.delete(key));

    this.inflight.set(key, promise);
    return promise;
  }

  invalidate(key) {
    return this.store.delete(key);
  }

  clear() {
    this.store.clear();
    this.inflight.clear();
  }

  getStats() {
    return { ...this.stats, size: this.store.size, inflight: this.inflight.size };
  }
}
