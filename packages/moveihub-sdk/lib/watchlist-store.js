/**
 * MoveiHub Portable Vault & Watchlist Store.
 * Manages personal cinema watchlists with timestamped conflict-free merging,
 * Taste DNA summary extraction, and deterministic JSON export/import.
 */

const VALID_STATUSES = new Set(["WANT_TO_WATCH", "WATCHING", "WATCHED"]);

export class WatchlistVault {
  /**
   * @param {Array<Record<string, any>>} [initialItems]
   */
  constructor(initialItems = []) {
    this.items = new Map();
    for (const item of initialItems) {
      this.upsert(item);
    }
  }

  static makeKey(tmdbId, mediaType = "MOVIE") {
    return `${String(mediaType).toUpperCase()}:${Number(tmdbId)}`;
  }

  /**
   * Add or update a film/series entry in the Vault.
   * @param {{
   *   tmdbId: number;
   *   mediaType?: 'MOVIE' | 'TV';
   *   title: string;
   *   status?: 'WANT_TO_WATCH' | 'WATCHING' | 'WATCHED';
   *   isFavorite?: boolean;
   *   personalRating?: number | null;
   *   genres?: string[];
   *   releaseYear?: number | string;
   *   updatedAt?: string;
   * }} item
   */
  upsert(item) {
    if (!item || !Number.isFinite(Number(item.tmdbId)) || !item.title) {
      throw new Error("Watchlist entry requires numeric tmdbId and non-empty title.");
    }
    const mediaType = String(item.mediaType || "MOVIE").toUpperCase() === "TV" ? "TV" : "MOVIE";
    const status = VALID_STATUSES.has(String(item.status || "").toUpperCase())
      ? String(item.status).toUpperCase()
      : "WANT_TO_WATCH";
    const key = WatchlistVault.makeKey(item.tmdbId, mediaType);

    const record = {
      tmdbId: Number(item.tmdbId),
      mediaType,
      title: String(item.title).trim(),
      status,
      isFavorite: Boolean(item.isFavorite),
      personalRating:
        item.personalRating === null || item.personalRating === undefined
          ? null
          : Math.max(1, Math.min(10, Number(item.personalRating))),
      genres: Array.isArray(item.genres) ? item.genres.map(String) : [],
      releaseYear: item.releaseYear ? String(item.releaseYear) : "",
      updatedAt: item.updatedAt || new Date().toISOString(),
    };
    this.items.set(key, record);
    return record;
  }

  remove(tmdbId, mediaType = "MOVIE") {
    return this.items.delete(WatchlistVault.makeKey(tmdbId, mediaType));
  }

  list(filter = {}) {
    let entries = [...this.items.values()];
    if (filter.status) {
      entries = entries.filter((e) => e.status === String(filter.status).toUpperCase());
    }
    if (filter.favoritesOnly) {
      entries = entries.filter((e) => e.isFavorite);
    }
    return entries.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }

  /**
   * Last-Write-Wins (LWW) merge with an external Vault export snapshot.
   * @param {Array<Record<string, any>>} incoming
   */
  mergeSnapshot(incoming = []) {
    let added = 0;
    let updated = 0;
    for (const raw of incoming) {
      if (!raw || !raw.tmdbId || !raw.title) continue;
      const key = WatchlistVault.makeKey(raw.tmdbId, raw.mediaType);
      const existing = this.items.get(key);
      if (!existing) {
        this.upsert(raw);
        added += 1;
      } else if (String(raw.updatedAt || "") > existing.updatedAt) {
        this.upsert(raw);
        updated += 1;
      }
    }
    return { added, updated, total: this.items.size };
  }

  /**
   * Compute Taste DNA summary statistics across Vault items.
   */
  computeTasteSummary() {
    const all = [...this.items.values()];
    const genreCounts = new Map();
    const ratings = [];
    let watchedCount = 0;
    let favoritesCount = 0;

    for (const entry of all) {
      if (entry.status === "WATCHED") watchedCount += 1;
      if (entry.isFavorite) favoritesCount += 1;
      if (entry.personalRating !== null) ratings.push(entry.personalRating);
      for (const g of entry.genres) {
        genreCounts.set(g, (genreCounts.get(g) || 0) + 1);
      }
    }

    const topGenres = [...genreCounts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([genre, count]) => ({ genre, count }));

    return {
      totalItems: all.length,
      watchedCount,
      favoritesCount,
      avgPersonalRating:
        ratings.length > 0
          ? Number((ratings.reduce((acc, r) => acc + r, 0) / ratings.length).toFixed(2))
          : null,
      topGenres,
    };
  }

  toJSON() {
    return { version: 1, exportedAt: new Date().toISOString(), items: this.list() };
  }
}
