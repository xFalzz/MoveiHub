package main

import (
	"crypto/sha256"
	"crypto/subtle"
	"encoding/base64"
	"errors"
	"fmt"
	"net/url"
	"strconv"
	"strings"
	"time"
)

// SignRequest holds inputs required to mint a Bunny Stream Path-Based Token V2 URL.
type SignRequest struct {
	CDNHost       string
	PathPrefix    string
	ManifestFile  string
	SigningSecret string
	TTLSeconds    int64
	NowUnix       int64
}

// SignedStream represents an authorized, time-limited HLS playback URL.
type SignedStream struct {
	Token             string `json:"token"`
	ExpiresUnix       int64  `json:"expiresUnix"`
	NormalizedPrefix  string `json:"normalizedPrefix"`
	SignedManifestURL string `json:"signedManifestUrl"`
}

// NormalizePrefix ensures a Bunny Stream directory path starts and ends with `/`.
func NormalizePrefix(raw string) (string, error) {
	trimmed := strings.TrimSpace(raw)
	if trimmed == "" {
		return "", errors.New("path prefix must not be empty")
	}
	if strings.Contains(trimmed, "..") {
		return "", errors.New("path traversal sequence '..' is forbidden")
	}
	if !strings.HasPrefix(trimmed, "/") {
		trimmed = "/" + trimmed
	}
	if !strings.HasSuffix(trimmed, "/") {
		trimmed += "/"
	}
	return trimmed, nil
}

// CleanHost strips scheme prefixes and trailing slashes from a Bunny CDN hostname.
func CleanHost(raw string) (string, error) {
	trimmed := strings.TrimSpace(raw)
	trimmed = strings.TrimPrefix(trimmed, "https://")
	trimmed = strings.TrimPrefix(trimmed, "http://")
	trimmed = strings.TrimRight(trimmed, "/")
	if trimmed == "" || strings.ContainsAny(trimmed, " /@?") {
		return "", fmt.Errorf("invalid CDN host: %q", raw)
	}
	return trimmed, nil
}

// ComputePathToken computes the URL-safe Base64 SHA-256 Bunny Path Token V2 digest.
func ComputePathToken(secret, normalizedPrefix string, expiresUnix int64) string {
	hashable := secret + normalizedPrefix + strconv.FormatInt(expiresUnix, 10) + "token_path=" + normalizedPrefix
	sum := sha256.Sum256([]byte(hashable))
	encoded := base64.StdEncoding.EncodeToString(sum[:])
	encoded = strings.ReplaceAll(encoded, "+", "-")
	encoded = strings.ReplaceAll(encoded, "/", "_")
	return strings.TrimRight(encoded, "=")
}

// SignBunnyHLS mints a signed, expiring HLS manifest URL for MoveiHub's Native Cinema Player.
func SignBunnyHLS(req SignRequest) (SignedStream, error) {
	if strings.TrimSpace(req.SigningSecret) == "" {
		return SignedStream{}, errors.New("signing secret is required")
	}
	host, err := CleanHost(req.CDNHost)
	if err != nil {
		return SignedStream{}, err
	}
	prefix, err := NormalizePrefix(req.PathPrefix)
	if err != nil {
		return SignedStream{}, err
	}

	ttl := req.TTLSeconds
	if ttl <= 0 {
		ttl = 3600
	}
	if ttl > 86400 {
		return SignedStream{}, errors.New("ttl exceeds 24-hour security ceiling")
	}

	now := req.NowUnix
	if now <= 0 {
		now = time.Now().UTC().Unix()
	}
	expires := now + ttl

	manifest := strings.TrimLeft(strings.TrimSpace(req.ManifestFile), "/")
	if manifest == "" {
		manifest = "playlist.m3u8"
	}

	token := ComputePathToken(req.SigningSecret, prefix, expires)
	escapedPath := url.QueryEscape(prefix)
	fullURL := fmt.Sprintf(
		"https://%s/bcdn_token=%s&expires=%d&token_path=%s%s%s",
		host,
		token,
		expires,
		escapedPath,
		prefix,
		manifest,
	)

	return SignedStream{
		Token:             token,
		ExpiresUnix:       expires,
		NormalizedPrefix:  prefix,
		SignedManifestURL: fullURL,
	}, nil
}

// VerifyPathToken performs a constant-time signature & expiry validation check.
func VerifyPathToken(secret, pathPrefix, candidateToken string, expiresUnix, nowUnix int64) (bool, error) {
	if strings.TrimSpace(secret) == "" {
		return false, errors.New("signing secret is required")
	}
	prefix, err := NormalizePrefix(pathPrefix)
	if err != nil {
		return false, err
	}
	if nowUnix <= 0 {
		nowUnix = time.Now().UTC().Unix()
	}
	if expiresUnix < nowUnix {
		return false, nil
	}
	expected := ComputePathToken(secret, prefix, expiresUnix)
	if len(expected) != len(candidateToken) {
		return false, nil
	}
	return subtle.ConstantTimeCompare([]byte(expected), []byte(candidateToken)) == 1, nil
}
