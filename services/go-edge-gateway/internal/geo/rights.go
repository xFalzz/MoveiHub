package geo

import (
	"net/http"
	"strings"
)

// RightsPolicy captures geo-fencing and Creative Commons commercial rules for a title.
type RightsPolicy struct {
	Slug                string
	LicenseType         string
	AccessTier          string
	IsCommercialAllowed bool
	AllowedTerritories  []string
	BlockedTerritories  []string
}

// Evaluation describes the outcome of an edge rights check.
type Evaluation struct {
	Allowed     bool   `json:"allowed"`
	CountryCode string `json:"countryCode"`
	Reason      string `json:"reason,omitempty"`
}

// SupportedRegions lists MoveiHub's primary localized regions.
var SupportedRegions = map[string]bool{
	"ID": true,
	"SG": true,
	"US": true,
	"GB": true,
	"JP": true,
	"KR": true,
	"AU": true,
}

// ResolveCountry extracts a normalized ISO-3166 alpha-2 country code from edge headers.
func ResolveCountry(r *http.Request, fallback string) string {
	candidates := []string{
		r.Header.Get("X-Vercel-IP-Country"),
		r.Header.Get("CF-IPCountry"),
		r.Header.Get("X-MoveiHub-Region"),
		fallback,
	}
	for _, raw := range candidates {
		cc := strings.ToUpper(strings.TrimSpace(raw))
		if len(cc) == 2 && isAlpha(cc[0]) && isAlpha(cc[1]) {
			return cc
		}
	}
	return "ID"
}

func isAlpha(b byte) bool {
	return b >= 'A' && b <= 'Z'
}

// EvaluatePlayback verifies license invariants and territory permissions before issuing a stream token.
func EvaluatePlayback(policy RightsPolicy, countryCode string) Evaluation {
	cc := strings.ToUpper(strings.TrimSpace(countryCode))
	if len(cc) != 2 || !isAlpha(cc[0]) || !isAlpha(cc[1]) {
		return Evaluation{Allowed: false, CountryCode: cc, Reason: "invalid ISO-3166 country code"}
	}

	// Hard guardrail: CC BY-NC-SA works must never be behind commercial paywalls.
	if strings.EqualFold(policy.LicenseType, "cc_by_nc_sa") {
		if policy.IsCommercialAllowed || (policy.AccessTier != "" && !strings.EqualFold(policy.AccessTier, "FREE")) {
			return Evaluation{
				Allowed:     false,
				CountryCode: cc,
				Reason:      "CC BY-NC-SA compliance lock: commercial tier forbidden",
			}
		}
	}

	for _, blocked := range policy.BlockedTerritories {
		if strings.EqualFold(strings.TrimSpace(blocked), cc) {
			return Evaluation{
				Allowed:     false,
				CountryCode: cc,
				Reason:      "territory restricted by rights holder",
			}
		}
	}

	if len(policy.AllowedTerritories) == 0 {
		return Evaluation{Allowed: true, CountryCode: cc}
	}

	for _, allowed := range policy.AllowedTerritories {
		token := strings.ToUpper(strings.TrimSpace(allowed))
		if token == "GLOBAL" || token == cc {
			return Evaluation{Allowed: true, CountryCode: cc}
		}
	}

	return Evaluation{
		Allowed:     false,
		CountryCode: cc,
		Reason:      "territory outside licensed distribution window",
	}
}
