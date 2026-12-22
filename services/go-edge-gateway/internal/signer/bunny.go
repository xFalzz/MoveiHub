package signer

import (
	"crypto/hmac"
	"crypto/sha256"
	"crypto/subtle"
	"encoding/base64"
	"encoding/hex"
	"errors"
	"fmt"
	"net/url"
	"strconv"
	"strings"
	"time"
)

// BunnyConfig defines signing parameters for MoveiHub's Bunny Stream edge CDN.
type BunnyConfig struct {
	CDNHost       string
	SigningSecret string
	DefaultTTLSec int64
	MaxTTLSec     int64
}

// SignedManifest contains an expiring Bunny Path-Based Token V2 URL.
type SignedManifest struct {
	Token            string `json:"token"`
	ExpiresUnix      int64  `json:"expiresUnix"`
	NormalizedPrefix string `json:"normalizedPrefix"`
	ManifestURL      string `json:"manifestUrl"`
}

// PlaybackTicket represents an HMAC-authenticated viewer playback grant.
type PlaybackTicket struct {
	Slug        string `json:"slug"`
	CountryCode string `json:"countryCode"`
	ExpiresUnix int64  `json:"expiresUnix"`
	Signature   string `json:"signature"`
}

// Signer handles Bunny Path Token V2 URLs and HMAC playback tickets.
type Signer struct {
	cfg BunnyConfig
}

// New constructs a validated Signer instance.
func New(cfg BunnyConfig) (*Signer, error) {
	if strings.TrimSpace(cfg.SigningSecret) == "" {
		return nil, errors.New("signing secret is required")
	}
	host := cleanHost(cfg.CDNHost)
	if host == "" {
		return nil, errors.New("valid CDN host is required")
	}
	if cfg.DefaultTTLSec <= 0 {
		cfg.DefaultTTLSec = 3600
	}
	if cfg.MaxTTLSec <= 0 {
		cfg.MaxTTLSec = 86400
	}
	cfg.CDNHost = host
	return &Signer{cfg: cfg}, nil
}

func cleanHost(raw string) string {
	h := strings.TrimSpace(raw)
	h = strings.TrimPrefix(h, "https://")
	h = strings.TrimPrefix(h, "http://")
	h = strings.TrimRight(h, "/")
	if strings.ContainsAny(h, " /@?") {
		return ""
	}
	return h
}

// NormalizePrefix guarantees leading/trailing slashes and rejects directory traversal.
func NormalizePrefix(raw string) (string, error) {
	trimmed := strings.TrimSpace(raw)
	if trimmed == "" {
		return "", errors.New("path prefix cannot be empty")
	}
	if strings.Contains(trimmed, "..") || strings.Contains(trimmed, "\\") {
		return "", errors.New("path traversal characters are forbidden")
	}
	if !strings.HasPrefix(trimmed, "/") {
		trimmed = "/" + trimmed
	}
	if !strings.HasSuffix(trimmed, "/") {
		trimmed += "/"
	}
	return trimmed, nil
}

// ComputeBunnyToken calculates URL-safe base64 SHA-256 Path Token V2 digest.
func (s *Signer) ComputeBunnyToken(normalizedPrefix string, expiresUnix int64) string {
	payload := s.cfg.SigningSecret + normalizedPrefix + strconv.FormatInt(expiresUnix, 10) + "token_path=" + normalizedPrefix
	digest := sha256.Sum256([]byte(payload))
	enc := base64.StdEncoding.EncodeToString(digest[:])
	enc = strings.ReplaceAll(enc, "+", "-")
	enc = strings.ReplaceAll(enc, "/", "_")
	return strings.TrimRight(enc, "=")
}

// SignHLSManifest produces an expiring Bunny CDN URL for a video directory prefix.
func (s *Signer) SignHLSManifest(pathPrefix, manifestFile string, ttlSec int64, nowUnix int64) (SignedManifest, error) {
	prefix, err := NormalizePrefix(pathPrefix)
	if err != nil {
		return SignedManifest{}, err
	}
	if ttlSec <= 0 {
		ttlSec = s.cfg.DefaultTTLSec
	}
	if ttlSec > s.cfg.MaxTTLSec {
		return SignedManifest{}, fmt.Errorf("ttl %ds exceeds maximum ceiling %ds", ttlSec, s.cfg.MaxTTLSec)
	}
	if nowUnix <= 0 {
		nowUnix = time.Now().UTC().Unix()
	}
	expires := nowUnix + ttlSec
	manifest := strings.TrimLeft(strings.TrimSpace(manifestFile), "/")
	if manifest == "" {
		manifest = "playlist.m3u8"
	}

	tok := s.ComputeBunnyToken(prefix, expires)
	manifestURL := fmt.Sprintf(
		"https://%s/bcdn_token=%s&expires=%d&token_path=%s%s%s",
		s.cfg.CDNHost,
		tok,
		expires,
		url.QueryEscape(prefix),
		prefix,
		manifest,
	)

	return SignedManifest{
		Token:            tok,
		ExpiresUnix:      expires,
		NormalizedPrefix: prefix,
		ManifestURL:      manifestURL,
	}, nil
}

// VerifyBunnyToken performs constant-time validation of a Path Token V2 signature.
func (s *Signer) VerifyBunnyToken(pathPrefix, candidate string, expiresUnix, nowUnix int64) bool {
	prefix, err := NormalizePrefix(pathPrefix)
	if err != nil {
		return false
	}
	if nowUnix <= 0 {
		nowUnix = time.Now().UTC().Unix()
	}
	if expiresUnix < nowUnix {
		return false
	}
	expected := s.ComputeBunnyToken(prefix, expiresUnix)
	if len(expected) != len(candidate) {
		return false
	}
	return subtle.ConstantTimeCompare([]byte(expected), []byte(candidate)) == 1
}

// IssueTicket mints a signed HMAC-SHA256 playback authorization ticket.
func (s *Signer) IssueTicket(slug, countryCode string, ttlSec, nowUnix int64) (PlaybackTicket, error) {
	cleanSlug := strings.TrimSpace(slug)
	cleanCC := strings.ToUpper(strings.TrimSpace(countryCode))
	if cleanSlug == "" || len(cleanCC) != 2 {
		return PlaybackTicket{}, errors.New("valid slug and 2-letter ISO country code required")
	}
	if ttlSec <= 0 {
		ttlSec = s.cfg.DefaultTTLSec
	}
	if nowUnix <= 0 {
		nowUnix = time.Now().UTC().Unix()
	}
	expires := nowUnix + ttlSec
	sig := s.computeTicketMAC(cleanSlug, cleanCC, expires)
	return PlaybackTicket{
		Slug:        cleanSlug,
		CountryCode: cleanCC,
		ExpiresUnix: expires,
		Signature:   sig,
	}, nil
}

// VerifyTicket validates an HMAC playback ticket in constant time.
func (s *Signer) VerifyTicket(ticket PlaybackTicket, nowUnix int64) bool {
	if nowUnix <= 0 {
		nowUnix = time.Now().UTC().Unix()
	}
	if ticket.ExpiresUnix < nowUnix || ticket.Slug == "" || len(ticket.CountryCode) != 2 {
		return false
	}
	expected := s.computeTicketMAC(ticket.Slug, strings.ToUpper(ticket.CountryCode), ticket.ExpiresUnix)
	if len(expected) != len(ticket.Signature) {
		return false
	}
	return subtle.ConstantTimeCompare([]byte(expected), []byte(ticket.Signature)) == 1
}

func (s *Signer) computeTicketMAC(slug, countryCode string, expiresUnix int64) string {
	mac := hmac.New(sha256.New, []byte(s.cfg.SigningSecret))
	_, _ = fmt.Fprintf(mac, "%s|%s|%d", slug, countryCode, expiresUnix)
	return hex.EncodeToString(mac.Sum(nil))
}
