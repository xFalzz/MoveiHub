package ratelimit

import (
	"hash/fnv"
	"math"
	"sync"
	"time"
)

// Decision communicates whether a request is allowed and rate-limit response metadata.
type Decision struct {
	Allowed         bool
	Remaining       int
	Limit           int
	RetryAfterSec   int
	ResetUnixSecond int64
}

type bucket struct {
	tokens     float64
	lastRefill time.Time
}

type shard struct {
	mu      sync.Mutex
	buckets map[string]*bucket
}

// ShardedLimiter is a concurrent token-bucket rate limiter split across 32 lock shards
// to minimize mutex contention under high edge traffic.
type ShardedLimiter struct {
	shards       [32]shard
	ratePerSec   float64
	burst        int
	idleTTL      time.Duration
	nowFunc      func() time.Time
}

// NewShardedLimiter creates a concurrent token-bucket rate limiter.
func NewShardedLimiter(requestsPerMinute int, burst int) *ShardedLimiter {
	if requestsPerMinute <= 0 {
		requestsPerMinute = 60
	}
	if burst <= 0 {
		burst = requestsPerMinute
	}
	lim := &ShardedLimiter{
		ratePerSec: float64(requestsPerMinute) / 60.0,
		burst:      burst,
		idleTTL:    15 * time.Minute,
		nowFunc:    time.Now,
	}
	for i := range lim.shards {
		lim.shards[i].buckets = make(map[string]*bucket)
	}
	return lim
}

// WithClock overrides the clock for deterministic unit testing.
func (l *ShardedLimiter) WithClock(fn func() time.Time) *ShardedLimiter {
	if fn != nil {
		l.nowFunc = fn
	}
	return l
}

func shardIndex(key string) uint32 {
	h := fnv.New32a()
	_, _ = h.Write([]byte(key))
	return h.Sum32() & 31
}

// Allow consumes 1 token for the given client key (e.g. IP + route) and returns Decision.
func (l *ShardedLimiter) Allow(key string) Decision {
	return l.AllowN(key, 1)
}

// AllowN attempts to consume `cost` tokens from the caller's bucket.
func (l *ShardedLimiter) AllowN(key string, cost int) Decision {
	if cost <= 0 {
		cost = 1
	}
	now := l.nowFunc()
	s := &l.shards[shardIndex(key)]

	s.mu.Lock()
	defer s.mu.Unlock()

	b, ok := s.buckets[key]
	if !ok {
		b = &bucket{
			tokens:     float64(l.burst),
			lastRefill: now,
		}
		s.buckets[key] = b
	} else {
		elapsed := now.Sub(b.lastRefill).Seconds()
		if elapsed > 0 {
			b.tokens = math.Min(float64(l.burst), b.tokens+(elapsed*l.ratePerSec))
			b.lastRefill = now
		}
	}

	needed := float64(cost)
	if b.tokens >= needed {
		b.tokens -= needed
		return Decision{
			Allowed:         true,
			Remaining:       int(math.Floor(b.tokens)),
			Limit:           l.burst,
			RetryAfterSec:   0,
			ResetUnixSecond: now.Add(time.Duration(math.Ceil((float64(l.burst)-b.tokens)/l.ratePerSec)) * time.Second).Unix(),
		}
	}

	deficit := needed - b.tokens
	retrySec := int(math.Ceil(deficit / l.ratePerSec))
	if retrySec < 1 {
		retrySec = 1
	}
	return Decision{
		Allowed:         false,
		Remaining:       0,
		Limit:           l.burst,
		RetryAfterSec:   retrySec,
		ResetUnixSecond: now.Add(time.Duration(retrySec) * time.Second).Unix(),
	}
}

// EvictIdle removes stale buckets older than idleTTL across all shards.
func (l *ShardedLimiter) EvictIdle() int {
	now := l.nowFunc()
	evicted := 0
	for i := range l.shards {
		s := &l.shards[i]
		s.mu.Lock()
		for k, b := range s.buckets {
			if now.Sub(b.lastRefill) > l.idleTTL {
				delete(s.buckets, k)
				evicted++
			}
		}
		s.mu.Unlock()
	}
	return evicted
}
