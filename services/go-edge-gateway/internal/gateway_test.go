package internal_test

import (
	"net/http"
	"net/http/httptest"
	"path/filepath"
	"strings"
	"sync"
	"testing"
	"time"

	"github.com/xFalzz/MoveiHub/services/go-edge-gateway/internal/catalog"
	"github.com/xFalzz/MoveiHub/services/go-edge-gateway/internal/geo"
	"github.com/xFalzz/MoveiHub/services/go-edge-gateway/internal/hls"
	"github.com/xFalzz/MoveiHub/services/go-edge-gateway/internal/middleware"
	"github.com/xFalzz/MoveiHub/services/go-edge-gateway/internal/ratelimit"
	"github.com/xFalzz/MoveiHub/services/go-edge-gateway/internal/signer"
	"github.com/xFalzz/MoveiHub/services/go-edge-gateway/internal/telemetry"
)

func TestSignerManifestAndPlaybackTicket(t *testing.T) {
	s, err := signer.New(signer.BunnyConfig{
		CDNHost:       "https://vz-edge-01.b-cdn.net/",
		SigningSecret: "moveihub-edge-secret",
		DefaultTTLSec: 1800,
	})
	if err != nil {
		t.Fatalf("unexpected signer error: %v", err)
	}

	now := int64(1800000000)
	sm, err := s.SignHLSManifest("/films/sintel/", "playlist.m3u8", 3600, now)
	if err != nil {
		t.Fatalf("sign failed: %v", err)
	}
	if !s.VerifyBunnyToken("/films/sintel/", sm.Token, sm.ExpiresUnix, now+30) {
		t.Fatal("expected Bunny token to verify cleanly")
	}
	if s.VerifyBunnyToken("/films/sintel/", sm.Token, sm.ExpiresUnix, sm.ExpiresUnix+5) {
		t.Fatal("expected expired Bunny token to be rejected")
	}

	ticket, err := s.IssueTicket("sintel-2010", "id", 900, now)
	if err != nil {
		t.Fatalf("issue ticket failed: %v", err)
	}
	if !s.VerifyTicket(ticket, now+10) {
		t.Fatal("expected valid HMAC playback ticket")
	}
	ticket.CountryCode = "US"
	if s.VerifyTicket(ticket, now+10) {
		t.Fatal("expected tampered country code ticket to fail")
	}
}

func TestGeoRightsAndCCNonCommercialGuard(t *testing.T) {
	ncBlocked := geo.EvaluatePlayback(geo.RightsPolicy{
		Slug:                "nc-sample",
		LicenseType:         "cc_by_nc_sa",
		AccessTier:          "PRO",
		IsCommercialAllowed: true,
		AllowedTerritories:  []string{"GLOBAL"},
	}, "ID")
	if ncBlocked.Allowed {
		t.Fatal("expected CC BY-NC-SA commercial tier to be blocked")
	}

	regionalOK := geo.EvaluatePlayback(geo.RightsPolicy{
		Slug:               "sea-indie",
		LicenseType:        "studio_free",
		AccessTier:         "FREE",
		AllowedTerritories: []string{"ID", "SG"},
	}, "ID")
	if !regionalOK.Allowed {
		t.Fatalf("expected ID playback allowed, got %+v", regionalOK)
	}

	regionalDeny := geo.EvaluatePlayback(geo.RightsPolicy{
		Slug:               "sea-indie",
		LicenseType:        "studio_free",
		AccessTier:         "FREE",
		AllowedTerritories: []string{"ID", "SG"},
	}, "US")
	if regionalDeny.Allowed {
		t.Fatal("expected US playback denied outside territory list")
	}
}

func TestShardedRateLimiterConcurrency(t *testing.T) {
	now := time.Unix(1800000000, 0)
	lim := ratelimit.NewShardedLimiter(60, 5).WithClock(func() time.Time { return now })

	var wg sync.WaitGroup
	var mu sync.Mutex
	allowedCount := 0
	for i := 0; i < 12; i++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			if lim.Allow("203.0.113.7|/v1/stream/authorize").Allowed {
				mu.Lock()
				allowedCount++
				mu.Unlock()
			}
		}()
	}
	wg.Wait()

	if allowedCount != 5 {
		t.Fatalf("expected exactly 5 burst grants, got %d", allowedCount)
	}
}

func TestCatalogStoreLoadsCanonicalJSON(t *testing.T) {
	store := catalog.NewStore()
	dataDir := filepath.Join("..", "..", "..", "data")
	n, err := store.LoadFiles(
		filepath.Join(dataDir, "catalog-modern.json"),
		filepath.Join(dataDir, "catalog-core.json"),
	)
	if err != nil {
		t.Fatalf("failed loading live catalogs: %v", err)
	}
	if n < 65 {
		t.Fatalf("expected at least 65 legal films, got %d", n)
	}
	if _, ok := store.GetBySlug("sintel-2010"); !ok {
		t.Fatal("expected sintel-2010 in catalog store")
	}
	zeroAd := store.Search(catalog.SearchQuery{ZeroAdOnly: true, Limit: 50})
	if len(zeroAd) < 20 {
		t.Fatalf("expected >= 20 native zero-ad films, got %d", len(zeroAd))
	}
}

func TestHLSParserAndSecurityMiddleware(t *testing.T) {
	master := "#EXTM3U\n#EXT-X-STREAM-INF:BANDWIDTH=1200000,RESOLUTION=854x480,CODECS=\"avc1.4d401f\"\n480p/index.m3u8\n#EXT-X-STREAM-INF:BANDWIDTH=5200000,RESOLUTION=1920x1080,CODECS=\"avc1.640028\"\n1080p/index.m3u8\n"
	variants, err := hls.ParseMaster(master)
	if err != nil || len(variants) != 2 {
		t.Fatalf("expected 2 variants, got %d err=%v", len(variants), err)
	}
	best, err := hls.SelectOptimalVariant(variants, 2500000)
	if err != nil || best.Resolution != "854x480" {
		t.Fatalf("expected 854x480 under 2.5Mbps cap, got %+v", best)
	}
	rewritten := hls.RewriteManifestURIs(master, "https://cdn.moveihub.app/tok")
	if !strings.Contains(rewritten, "https://cdn.moveihub.app/tok/1080p/index.m3u8") {
		t.Fatalf("manifest rewrite missing prefixed URI: %s", rewritten)
	}

	metrics := telemetry.NewRegistry()
	limiter := ratelimit.NewShardedLimiter(60, 2)
	h := middleware.Chain(http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) {
		w.WriteHeader(http.StatusOK)
	}), []string{"https://moveihub.vercel.app"}, limiter, metrics)

	req := httptest.NewRequest(http.MethodGet, "/healthz", nil)
	req.Header.Set("Origin", "https://moveihub.vercel.app")
	rec := httptest.NewRecorder()
	h.ServeHTTP(rec, req)

	if rec.Code != http.StatusOK {
		t.Fatalf("expected 200, got %d", rec.Code)
	}
	if rec.Header().Get("X-Content-Type-Options") != "nosniff" {
		t.Fatal("missing nosniff header")
	}
	if !strings.Contains(metrics.RenderPrometheus(), "moveihub_http_requests_total 1") {
		t.Fatalf("unexpected metrics output: %s", metrics.RenderPrometheus())
	}
}
