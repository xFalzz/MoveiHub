package main

import (
	"context"
	"encoding/json"
	"log/slog"
	"net/http"
	"os"
	"os/signal"
	"path/filepath"
	"strconv"
	"syscall"
	"time"

	"github.com/xFalzz/MoveiHub/services/go-edge-gateway/internal/catalog"
	"github.com/xFalzz/MoveiHub/services/go-edge-gateway/internal/geo"
	"github.com/xFalzz/MoveiHub/services/go-edge-gateway/internal/middleware"
	"github.com/xFalzz/MoveiHub/services/go-edge-gateway/internal/ratelimit"
	"github.com/xFalzz/MoveiHub/services/go-edge-gateway/internal/signer"
	"github.com/xFalzz/MoveiHub/services/go-edge-gateway/internal/telemetry"
)

func main() {
	logger := slog.New(slog.NewJSONHandler(os.Stdout, &slog.HandlerOptions{Level: slog.LevelInfo}))

	addr := envOr("GATEWAY_ADDR", ":8085")
	dataDir := envOr("MOVEIHUB_DATA_DIR", filepath.Join("..", "..", "data"))
	cdnHost := envOr("BUNNY_STREAM_CDN_HOST", "vz-demo.b-cdn.net")
	secret := envOr("STREAM_SIGNING_SECRET", "dev-local-signing-secret")

	store := catalog.NewStore()
	count, err := store.LoadFiles(
		filepath.Join(dataDir, "catalog-modern.json"),
		filepath.Join(dataDir, "catalog-core.json"),
	)
	if err != nil {
		logger.Warn("catalog preload skipped", "error", err)
	} else {
		logger.Info("screening catalog indexed", "films", count)
	}

	streamSigner, err := signer.New(signer.BunnyConfig{
		CDNHost:       cdnHost,
		SigningSecret: secret,
		DefaultTTLSec: 3600,
		MaxTTLSec:     86400,
	})
	if err != nil {
		logger.Error("invalid signer configuration", "error", err)
		os.Exit(1)
	}

	metrics := telemetry.NewRegistry()
	limiter := ratelimit.NewShardedLimiter(120, 40)

	mux := http.NewServeMux()
	mux.HandleFunc("GET /healthz", func(w http.ResponseWriter, _ *http.Request) {
		writeJSON(w, http.StatusOK, map[string]any{
			"service": "moveihub-edge-gateway",
			"status":  "ok",
			"films":   store.Count(),
			"utc":     time.Now().UTC().Format(time.RFC3339),
		})
	})

	mux.HandleFunc("GET /metrics", func(w http.ResponseWriter, _ *http.Request) {
		w.Header().Set("Content-Type", "text/plain; version=0.0.4; charset=utf-8")
		_, _ = w.Write([]byte(metrics.RenderPrometheus()))
	})

	mux.HandleFunc("GET /v1/catalog", func(w http.ResponseWriter, r *http.Request) {
		limit, _ := strconv.Atoi(r.URL.Query().Get("limit"))
		results := store.Search(catalog.SearchQuery{
			Text:       r.URL.Query().Get("q"),
			Category:   r.URL.Query().Get("category"),
			Mood:       r.URL.Query().Get("mood"),
			ZeroAdOnly: r.URL.Query().Get("zeroAd") == "1",
			Limit:      limit,
		})
		writeJSON(w, http.StatusOK, map[string]any{
			"count": len(results),
			"items": results,
		})
	})

	mux.HandleFunc("GET /v1/stream/authorize", func(w http.ResponseWriter, r *http.Request) {
		slug := r.URL.Query().Get("slug")
		film, ok := store.GetBySlug(slug)
		if !ok {
			metrics.RecordStreamAuth(false)
			writeJSON(w, http.StatusNotFound, map[string]string{"error": "screening_title_not_found"})
			return
		}

		cc := geo.ResolveCountry(r, "ID")
		commAllowed := film.IsCommercialAllowed == nil || *film.IsCommercialAllowed
		eval := geo.EvaluatePlayback(geo.RightsPolicy{
			Slug:                film.Slug,
			LicenseType:         film.LicenseType,
			AccessTier:          film.AccessTier,
			IsCommercialAllowed: commAllowed,
			AllowedTerritories:  film.AllowedTerritories,
		}, cc)
		if !eval.Allowed {
			metrics.RecordStreamAuth(false)
			writeJSON(w, http.StatusForbidden, eval)
			return
		}

		ticket, err := streamSigner.IssueTicket(film.Slug, cc, 3600, 0)
		if err != nil {
			metrics.RecordStreamAuth(false)
			writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "ticket_mint_failed"})
			return
		}

		var signedHLS *signer.SignedManifest
		if film.HLSPath != "" {
			prefix := filepath.Dir(film.HLSPath)
			manifestName := filepath.Base(film.HLSPath)
			if sm, sErr := streamSigner.SignHLSManifest(prefix, manifestName, 3600, 0); sErr == nil {
				signedHLS = &sm
			}
		}

		metrics.RecordStreamAuth(true)
		writeJSON(w, http.StatusOK, map[string]any{
			"authorized":   true,
			"slug":         film.Slug,
			"countryCode":  cc,
			"zeroAdNative": film.IsNativeZeroAd(),
			"directMp4Url": film.DirectMP4URL,
			"signedHls":    signedHLS,
			"ticket":       ticket,
		})
	})

	handler := middleware.Chain(
		mux,
		[]string{"https://moveihub.vercel.app", "http://localhost:3000"},
		limiter,
		metrics,
	)

	srv := &http.Server{
		Addr:              addr,
		Handler:           handler,
		ReadHeaderTimeout: 5 * time.Second,
		WriteTimeout:      15 * time.Second,
		IdleTimeout:       60 * time.Second,
	}

	ctx, stop := signal.NotifyContext(context.Background(), syscall.SIGINT, syscall.SIGTERM)
	defer stop()

	go func() {
		logger.Info("moveihub edge gateway started", "addr", addr)
		if serveErr := srv.ListenAndServe(); serveErr != nil && serveErr != http.ErrServerClosed {
			logger.Error("server crashed", "error", serveErr)
			os.Exit(1)
		}
	}()

	<-ctx.Done()
	shutdownCtx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()
	_ = srv.Shutdown(shutdownCtx)
	logger.Info("moveihub edge gateway stopped cleanly")
}

func writeJSON(w http.ResponseWriter, status int, payload any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(payload)
}

func envOr(key, fallback string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return fallback
}
