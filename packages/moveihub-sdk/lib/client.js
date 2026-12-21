/**
 * MoveiHub HTTP API Client with timeout guards and bounded exponential retry.
 */

const RETRYABLE_STATUS = new Set([408, 429, 500, 502, 503, 504]);

export class MoveiHubError extends Error {
  /**
   * @param {string} message
   * @param {{ status?: number; code?: string; details?: unknown }} [meta]
   */
  constructor(message, meta = {}) {
    super(message);
    this.name = "MoveiHubError";
    this.status = meta.status ?? 0;
    this.code = meta.code ?? "MOVEIHUB_REQUEST_ERROR";
    this.details = meta.details ?? null;
  }
}

export class MoveiHubClient {
  /**
   * @param {{
   *   baseUrl?: string;
   *   region?: string;
   *   locale?: 'en' | 'id';
   *   timeoutMs?: number;
   *   maxRetries?: number;
   *   fetchImpl?: typeof fetch;
   *   headers?: Record<string, string>;
   * }} [options]
   */
  constructor(options = {}) {
    this.baseUrl = (options.baseUrl || "https://moveihub.vercel.app").replace(/\/+$/, "");
    this.region = (options.region || "ID").toUpperCase();
    this.locale = options.locale === "id" ? "id" : "en";
    this.timeoutMs = Math.max(1000, Number(options.timeoutMs ?? 12000));
    this.maxRetries = Math.max(0, Math.min(4, Number(options.maxRetries ?? 2)));
    this.fetchImpl = options.fetchImpl || globalThis.fetch;
    this.defaultHeaders = {
      Accept: "application/json",
      "User-Agent": "@xfalzz/moveihub-sdk/1.0.0",
      ...(options.headers || {}),
    };

    if (typeof this.fetchImpl !== "function") {
      throw new MoveiHubError("A valid Fetch API implementation is required.", {
        code: "FETCH_UNAVAILABLE",
      });
    }
  }

  /**
   * Execute an HTTP request against MoveiHub API routes with timeout + retry.
   * @param {string} endpoint
   * @param {{ method?: string; query?: Record<string, string | number | undefined>; body?: unknown; headers?: Record<string, string> }} [config]
   */
  async request(endpoint, config = {}) {
    const method = (config.method || "GET").toUpperCase();
    const url = new URL(`${this.baseUrl}${endpoint.startsWith("/") ? endpoint : `/${endpoint}`}`);

    if (config.query) {
      for (const [key, value] of Object.entries(config.query)) {
        if (value !== undefined && value !== null && value !== "") {
          url.searchParams.set(key, String(value));
        }
      }
    }

    const headers = { ...this.defaultHeaders, ...(config.headers || {}) };
    let serializedBody;
    if (config.body !== undefined) {
      headers["Content-Type"] = "application/json";
      serializedBody = JSON.stringify(config.body);
    }

    let lastError = null;
    for (let attempt = 0; attempt <= this.maxRetries; attempt += 1) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), this.timeoutMs);

      try {
        const response = await this.fetchImpl(url.toString(), {
          method,
          headers,
          body: serializedBody,
          signal: controller.signal,
        });
        clearTimeout(timer);

        const contentType = response.headers.get("content-type") || "";
        const payload = contentType.includes("application/json")
          ? await response.json().catch(() => null)
          : await response.text().catch(() => "");

        if (response.ok) {
          return payload;
        }

        const err = new MoveiHubError(
          (payload && typeof payload === "object" && (payload.error || payload.message)) ||
            `MoveiHub API responded with HTTP ${response.status}`,
          {
            status: response.status,
            code: `HTTP_${response.status}`,
            details: payload,
          }
        );

        if (method === "GET" && RETRYABLE_STATUS.has(response.status) && attempt < this.maxRetries) {
          lastError = err;
          await new Promise((resolve) => setTimeout(resolve, 250 * 2 ** attempt));
          continue;
        }

        throw err;
      } catch (err) {
        clearTimeout(timer);
        if (err instanceof MoveiHubError) {
          throw err;
        }
        const wrapped = new MoveiHubError(
          err?.name === "AbortError"
            ? `Request timed out after ${this.timeoutMs}ms`
            : err?.message || "Network request failed",
          {
            code: err?.name === "AbortError" ? "REQUEST_TIMEOUT" : "NETWORK_ERROR",
            details: err,
          }
        );
        lastError = wrapped;
        if (method === "GET" && attempt < this.maxRetries) {
          await new Promise((resolve) => setTimeout(resolve, 250 * 2 ** attempt));
          continue;
        }
        throw wrapped;
      }
    }

    throw lastError || new MoveiHubError("MoveiHub request failed");
  }

  /**
   * Search movies, series, and people across MoveiHub's global catalog.
   * @param {string} query
   * @param {{ page?: number; locale?: 'en' | 'id' }} [opts]
   */
  searchCatalog(query, opts = {}) {
    if (!query || !query.trim()) {
      throw new MoveiHubError("Search query must be non-empty", { code: "VALIDATION_ERROR" });
    }
    return this.request("/api/search", {
      query: {
        q: query.trim(),
        page: opts.page ?? 1,
        lang: opts.locale || this.locale,
      },
    });
  }

  /**
   * Authorize a verified legal Screening Room film stream (zero-ad native HLS/MP4).
   * @param {string} slug
   * @param {{ region?: string }} [opts]
   */
  authorizeStream(slug, opts = {}) {
    if (!slug || !slug.trim()) {
      throw new MoveiHubError("Film slug is required", { code: "VALIDATION_ERROR" });
    }
    return this.request("/api/watch/authorize", {
      method: "POST",
      body: {
        slug: slug.trim(),
        region: (opts.region || this.region).toUpperCase(),
      },
    });
  }

  /**
   * Compare two titles side-by-side via MoveiHub Compare Studio API.
   * @param {{ leftId: number; leftType?: 'movie' | 'tv'; rightId: number; rightType?: 'movie' | 'tv'; region?: string }} params
   */
  compareTitles(params) {
    return this.request("/api/compare", {
      query: {
        leftId: params.leftId,
        leftType: params.leftType || "movie",
        rightId: params.rightId,
        rightType: params.rightType || "movie",
        region: (params.region || this.region).toUpperCase(),
      },
    });
  }

  /**
   * Fetch season episode breakdown for a TV series.
   * @param {number} tvId
   * @param {number} seasonNumber
   */
  getSeasonEpisodes(tvId, seasonNumber) {
    return this.request(`/api/tv/${encodeURIComponent(tvId)}/season/${encodeURIComponent(seasonNumber)}`, {
      query: { lang: this.locale },
    });
  }

  /**
   * Check MoveiBot Cinema Concierge operational health without vendor disclosure.
   */
  getConciergeStatus() {
    return this.request("/api/ai/status");
  }

  /**
   * Submit an independent legal film to the MoveiHub Creator Portal.
   * @param {Record<string, unknown>} submission
   */
  submitCreatorFilm(submission) {
    return this.request("/api/creators/submit", {
      method: "POST",
      body: submission,
    });
  }
}
