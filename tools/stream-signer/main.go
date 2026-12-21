package main

import (
	"encoding/json"
	"flag"
	"fmt"
	"log"
	"net/http"
	"os"
	"strconv"
	"time"
)

func handleHealth(w http.ResponseWriter, _ *http.Request) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)
	_ = json.NewEncoder(w).Encode(map[string]any{
		"service": "moveihub-stream-signer",
		"status":  "ok",
		"utc":     time.Now().UTC().Format(time.RFC3339),
	})
}

func handleSign(secret, defaultHost string) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		if r.Method != http.MethodPost {
			http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
			return
		}
		var payload struct {
			CDNHost      string `json:"cdnHost"`
			PathPrefix   string `json:"pathPrefix"`
			ManifestFile string `json:"manifestFile"`
			TTLSeconds   int64  `json:"ttlSeconds"`
		}
		if err := json.NewDecoder(http.MaxBytesReader(w, r.Body, 8192)).Decode(&payload); err != nil {
			http.Error(w, "invalid JSON body", http.StatusBadRequest)
			return
		}
		host := payload.CDNHost
		if host == "" {
			host = defaultHost
		}
		result, err := SignBunnyHLS(SignRequest{
			CDNHost:       host,
			PathPrefix:    payload.PathPrefix,
			ManifestFile:  payload.ManifestFile,
			SigningSecret: secret,
			TTLSeconds:    payload.TTLSeconds,
		})
		if err != nil {
			http.Error(w, err.Error(), http.StatusUnprocessableEntity)
			return
		}
		w.Header().Set("Content-Type", "application/json")
		_ = json.NewEncoder(w).Encode(result)
	}
}

func main() {
	mode := flag.String("mode", "sign", "Execution mode: sign | verify | serve")
	cdnHost := flag.String("host", os.Getenv("BUNNY_STREAM_CDN_HOST"), "Bunny CDN hostname")
	prefix := flag.String("prefix", "", "HLS directory path prefix (e.g. /video-guid/)")
	manifest := flag.String("manifest", "playlist.m3u8", "HLS manifest filename")
	ttl := flag.Int64("ttl", 3600, "Token lifetime in seconds (max 86400)")
	token := flag.String("token", "", "Candidate token to verify in verify mode")
	expiresStr := flag.String("expires", "", "Unix expiration timestamp in verify mode")
	listenAddr := flag.String("addr", ":8090", "Listen address in serve mode")
	flag.Parse()

	secret := os.Getenv("STREAM_SIGNING_SECRET")

	switch *mode {
	case "sign":
		res, err := SignBunnyHLS(SignRequest{
			CDNHost:       *cdnHost,
			PathPrefix:    *prefix,
			ManifestFile:  *manifest,
			SigningSecret: secret,
			TTLSeconds:    *ttl,
		})
		if err != nil {
			fmt.Fprintf(os.Stderr, "sign error: %v\n", err)
			os.Exit(1)
		}
		enc := json.NewEncoder(os.Stdout)
		enc.SetIndent("", "  ")
		_ = enc.Encode(res)

	case "verify":
		exp, err := strconv.ParseInt(*expiresStr, 10, 64)
		if err != nil {
			fmt.Fprintf(os.Stderr, "invalid --expires timestamp: %v\n", err)
			os.Exit(2)
		}
		valid, err := VerifyPathToken(secret, *prefix, *token, exp, time.Now().UTC().Unix())
		if err != nil {
			fmt.Fprintf(os.Stderr, "verify error: %v\n", err)
			os.Exit(1)
		}
		fmt.Printf("{\"valid\":%t}\n", valid)
		if !valid {
			os.Exit(1)
		}

	case "serve":
		if secret == "" {
			log.Fatal("STREAM_SIGNING_SECRET must be set in serve mode")
		}
		mux := http.NewServeMux()
		mux.HandleFunc("/health", handleHealth)
		mux.HandleFunc("/v1/sign", handleSign(secret, *cdnHost))
		srv := &http.Server{
			Addr:              *listenAddr,
			Handler:           mux,
			ReadHeaderTimeout: 5 * time.Second,
			WriteTimeout:      10 * time.Second,
		}
		log.Printf("MoveiHub stream-signer listening on %s", *listenAddr)
		log.Fatal(srv.ListenAndServe())

	default:
		fmt.Fprintf(os.Stderr, "unsupported mode %q (expected sign, verify, or serve)\n", *mode)
		os.Exit(2)
	}
}
