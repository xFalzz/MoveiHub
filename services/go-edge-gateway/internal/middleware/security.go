package middleware

import (
	"crypto/rand"
	"encoding/hex"
	"net"
	"net/http"
	"strconv"
	"strings"
	"time"

	"github.com/xFalzz/MoveiHub/services/go-edge-gateway/internal/ratelimit"
	"github.com/xFalzz/MoveiHub/services/go-edge-gateway/internal/telemetry"
)

type statusRecorder struct {
	http.ResponseWriter
	status int
}

func (sr *statusRecorder) WriteHeader(code int) {
	sr.status = code
	sr.ResponseWriter.WriteHeader(code)
}

// Chain applies zero-disclosure security headers, request IDs, CORS allowlisting,
// sharded rate limiting, panic recovery, and latency telemetry.
func Chain(
	next http.Handler,
	allowedOrigins []string,
	limiter *ratelimit.ShardedLimiter,
	metrics *telemetry.Registry,
) http.Handler {
	originSet := make(map[string]bool, len(allowedOrigins))
	for _, o := range allowedOrigins {
		originSet[strings.TrimRight(strings.TrimSpace(o), "/")] = true
	}

	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		started := time.Now()
		rec := &statusRecorder{ResponseWriter: w, status: http.StatusOK}

		defer func() {
			if recovered := recover(); recovered != nil {
				rec.Header().Set("Content-Type", "application/json")
				rec.WriteHeader(http.StatusInternalServerError)
				_, _ = rec.Write([]byte(`{"error":"internal_gateway_error"}`))
			}
			if metrics != nil {
				metrics.ObserveHTTP(rec.status, time.Since(started))
			}
		}()

		// Zero-disclosure hardening headers
		rec.Header().Del("X-Powered-By")
		rec.Header().Set("X-Content-Type-Options", "nosniff")
		rec.Header().Set("X-Frame-Options", "DENY")
		rec.Header().Set("Referrer-Policy", "strict-origin-when-cross-origin")
		rec.Header().Set("Permissions-Policy", "camera=(), microphone=(), geolocation=()")
		rec.Header().Set("X-Request-Id", resolveRequestID(r))

		// Strict CORS allowlist
		origin := strings.TrimRight(r.Header.Get("Origin"), "/")
		if origin != "" && originSet[origin] {
			rec.Header().Set("Access-Control-Allow-Origin", origin)
			rec.Header().Set("Vary", "Origin")
			rec.Header().Set("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
			rec.Header().Set("Access-Control-Allow-Headers", "Content-Type, X-Request-Id, X-MoveiHub-Region")
		}
		if r.Method == http.MethodOptions {
			rec.WriteHeader(http.StatusNoContent)
			return
		}

		if limiter != nil {
			key := clientIP(r) + "|" + r.URL.Path
			dec := limiter.Allow(key)
			rec.Header().Set("X-RateLimit-Limit", strconv.Itoa(dec.Limit))
			rec.Header().Set("X-RateLimit-Remaining", strconv.Itoa(dec.Remaining))
			if !dec.Allowed {
				if metrics != nil {
					metrics.RecordRateLimitRejection()
				}
				rec.Header().Set("Retry-After", strconv.Itoa(dec.RetryAfterSec))
				rec.Header().Set("Content-Type", "application/json")
				rec.WriteHeader(http.StatusTooManyRequests)
				_, _ = rec.Write([]byte(`{"error":"rate_limit_exceeded"}`))
				return
			}
		}

		next.ServeHTTP(rec, r)
	})
}

func resolveRequestID(r *http.Request) string {
	if existing := strings.TrimSpace(r.Header.Get("X-Request-Id")); existing != "" && len(existing) <= 64 {
		return existing
	}
	var raw [8]byte
	_, _ = rand.Read(raw[:])
	return "mh_" + hex.EncodeToString(raw[:])
}

func clientIP(r *http.Request) string {
	if xff := strings.TrimSpace(r.Header.Get("X-Forwarded-For")); xff != "" {
		first := strings.TrimSpace(strings.Split(xff, ",")[0])
		if first != "" {
			return first
		}
	}
	host, _, err := net.SplitHostPort(r.RemoteAddr)
	if err == nil && host != "" {
		return host
	}
	return r.RemoteAddr
}
