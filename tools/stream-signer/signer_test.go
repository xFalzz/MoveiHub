package main

import (
	"strings"
	"testing"
)

func TestSignAndVerifyBunnyHLS(t *testing.T) {
	const (
		secret = "moveihub-test-signing-secret"
		host   = "vz-demo-999.b-cdn.net"
		prefix = "/asset-42-uuid/"
		now    = int64(1_800_000_000)
	)

	signed, err := SignBunnyHLS(SignRequest{
		CDNHost:       host,
		PathPrefix:    prefix,
		ManifestFile:  "playlist.m3u8",
		SigningSecret: secret,
		TTLSeconds:    3600,
		NowUnix:       now,
	})
	if err != nil {
		t.Fatalf("unexpected sign error: %v", err)
	}

	if signed.ExpiresUnix != now+3600 {
		t.Fatalf("expected expires=%d, got %d", now+3600, signed.ExpiresUnix)
	}
	if !strings.HasPrefix(signed.SignedManifestURL, "https://vz-demo-999.b-cdn.net/bcdn_token=") {
		t.Fatalf("unexpected signed manifest URL format: %s", signed.SignedManifestURL)
	}
	if !strings.HasSuffix(signed.SignedManifestURL, "/asset-42-uuid/playlist.m3u8") {
		t.Fatalf("expected manifest suffix, got: %s", signed.SignedManifestURL)
	}

	ok, err := VerifyPathToken(secret, prefix, signed.Token, signed.ExpiresUnix, now+120)
	if err != nil || !ok {
		t.Fatalf("expected valid token verification, got ok=%v err=%v", ok, err)
	}

	// Expired token must fail
	expiredOK, err := VerifyPathToken(secret, prefix, signed.Token, signed.ExpiresUnix, signed.ExpiresUnix+1)
	if err != nil || expiredOK {
		t.Fatalf("expected expired token to fail, got ok=%v err=%v", expiredOK, err)
	}

	// Tampered secret must fail
	tamperedOK, err := VerifyPathToken("wrong-secret", prefix, signed.Token, signed.ExpiresUnix, now+10)
	if err != nil || tamperedOK {
		t.Fatalf("expected tampered secret to fail, got ok=%v err=%v", tamperedOK, err)
	}
}

func TestNormalizePrefixRejectsTraversal(t *testing.T) {
	if _, err := NormalizePrefix("/films/../secret/"); err == nil {
		t.Fatal("expected path traversal rejection")
	}

	got, err := NormalizePrefix("abc-123")
	if err != nil {
		t.Fatalf("unexpected error: %v", err)
	}
	if got != "/abc-123/" {
		t.Fatalf("expected /abc-123/, got %q", got)
	}
}

func TestTTLSecurityCeiling(t *testing.T) {
	_, err := SignBunnyHLS(SignRequest{
		CDNHost:       "vz-demo.b-cdn.net",
		PathPrefix:    "/video/",
		SigningSecret: "secret",
		TTLSeconds:    90000,
	})
	if err == nil {
		t.Fatal("expected error when TTL exceeds 24h ceiling")
	}
}
