package telemetry

import (
	"fmt"
	"strings"
	"sync/atomic"
	"time"
)

// Registry collects lock-free operational metrics exposed in Prometheus text exposition format.
type Registry struct {
	startedAt           time.Time
	httpRequestsTotal   atomic.Uint64
	httpErrorsTotal     atomic.Uint64
	streamAuthAllowed   atomic.Uint64
	streamAuthDenied    atomic.Uint64
	rateLimitRejections atomic.Uint64
	latencyBucket10ms   atomic.Uint64
	latencyBucket50ms   atomic.Uint64
	latencyBucket250ms  atomic.Uint64
	latencyBucketInf    atomic.Uint64
}

// NewRegistry initializes an empty Prometheus-compatible telemetry registry.
func NewRegistry() *Registry {
	return &Registry{startedAt: time.Now().UTC()}
}

// ObserveHTTP records a completed HTTP request status and latency duration.
func (r *Registry) ObserveHTTP(status int, d time.Duration) {
	r.httpRequestsTotal.Add(1)
	if status >= 500 {
		r.httpErrorsTotal.Add(1)
	}
	ms := d.Milliseconds()
	if ms <= 10 {
		r.latencyBucket10ms.Add(1)
	}
	if ms <= 50 {
		r.latencyBucket50ms.Add(1)
	}
	if ms <= 250 {
		r.latencyBucket250ms.Add(1)
	}
	r.latencyBucketInf.Add(1)
}

// RecordStreamAuth increments playback authorization decision counters.
func (r *Registry) RecordStreamAuth(allowed bool) {
	if allowed {
		r.streamAuthAllowed.Add(1)
	} else {
		r.streamAuthDenied.Add(1)
	}
}

// RecordRateLimitRejection increments the 429 rate-limit counter.
func (r *Registry) RecordRateLimitRejection() {
	r.rateLimitRejections.Add(1)
}

// RenderPrometheus formats all metrics in standard Prometheus 0.0.4 text format.
func (r *Registry) RenderPrometheus() string {
	var b strings.Builder
	uptimeSec := int64(time.Since(r.startedAt).Seconds())
	fmt.Fprintf(&b, "# HELP moveihub_gateway_uptime_seconds Edge gateway process uptime in seconds.\n")
	fmt.Fprintf(&b, "# TYPE moveihub_gateway_uptime_seconds gauge\n")
	fmt.Fprintf(&b, "moveihub_gateway_uptime_seconds %d\n", uptimeSec)

	fmt.Fprintf(&b, "# HELP moveihub_http_requests_total Total HTTP requests served.\n")
	fmt.Fprintf(&b, "# TYPE moveihub_http_requests_total counter\n")
	fmt.Fprintf(&b, "moveihub_http_requests_total %d\n", r.httpRequestsTotal.Load())

	fmt.Fprintf(&b, "# HELP moveihub_http_5xx_total Total HTTP 5xx responses.\n")
	fmt.Fprintf(&b, "# TYPE moveihub_http_5xx_total counter\n")
	fmt.Fprintf(&b, "moveihub_http_5xx_total %d\n", r.httpErrorsTotal.Load())

	fmt.Fprintf(&b, "# HELP moveihub_stream_auth_total Stream authorization outcomes.\n")
	fmt.Fprintf(&b, "# TYPE moveihub_stream_auth_total counter\n")
	fmt.Fprintf(&b, "moveihub_stream_auth_total{outcome=\"allowed\"} %d\n", r.streamAuthAllowed.Load())
	fmt.Fprintf(&b, "moveihub_stream_auth_total{outcome=\"denied\"} %d\n", r.streamAuthDenied.Load())

	fmt.Fprintf(&b, "# HELP moveihub_rate_limit_rejected_total Requests rejected with HTTP 429.\n")
	fmt.Fprintf(&b, "# TYPE moveihub_rate_limit_rejected_total counter\n")
	fmt.Fprintf(&b, "moveihub_rate_limit_rejected_total %d\n", r.rateLimitRejections.Load())

	fmt.Fprintf(&b, "# HELP moveihub_http_latency_ms_bucket HTTP request latency cumulative histogram.\n")
	fmt.Fprintf(&b, "# TYPE moveihub_http_latency_ms_bucket histogram\n")
	fmt.Fprintf(&b, "moveihub_http_latency_ms_bucket{le=\"10\"} %d\n", r.latencyBucket10ms.Load())
	fmt.Fprintf(&b, "moveihub_http_latency_ms_bucket{le=\"50\"} %d\n", r.latencyBucket50ms.Load())
	fmt.Fprintf(&b, "moveihub_http_latency_ms_bucket{le=\"250\"} %d\n", r.latencyBucket250ms.Load())
	fmt.Fprintf(&b, "moveihub_http_latency_ms_bucket{le=\"+Inf\"} %d\n", r.latencyBucketInf.Load())
	return b.String()
}
