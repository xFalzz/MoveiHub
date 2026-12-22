package hls

import (
	"errors"
	"fmt"
	"sort"
	"strconv"
	"strings"
)

// Variant represents a single adaptive bitrate stream parsed from an HLS master playlist.
type Variant struct {
	Bandwidth        int
	AverageBandwidth int
	Resolution       string
	Codecs           string
	URI              string
}

// ParseMaster extracts and sorts all `#EXT-X-STREAM-INF` variants from an RFC 8216 master playlist.
func ParseMaster(content string) ([]Variant, error) {
	normalized := strings.ReplaceAll(content, "\r\n", "\n")
	lines := strings.Split(normalized, "\n")
	if len(lines) == 0 || !strings.HasPrefix(strings.TrimSpace(lines[0]), "#EXTM3U") {
		return nil, errors.New("invalid HLS master playlist: missing #EXTM3U header")
	}

	var variants []Variant
	for i := 0; i < len(lines); i++ {
		line := strings.TrimSpace(lines[i])
		if !strings.HasPrefix(line, "#EXT-X-STREAM-INF:") {
			continue
		}
		attrs := parseAttrs(strings.TrimPrefix(line, "#EXT-X-STREAM-INF:"))
		uri := ""
		for j := i + 1; j < len(lines); j++ {
			cand := strings.TrimSpace(lines[j])
			if cand == "" || strings.HasPrefix(cand, "#") {
				continue
			}
			uri = cand
			i = j
			break
		}
		if uri == "" {
			continue
		}
		bw, _ := strconv.Atoi(attrs["BANDWIDTH"])
		avgBw, _ := strconv.Atoi(attrs["AVERAGE-BANDWIDTH"])
		variants = append(variants, Variant{
			Bandwidth:        bw,
			AverageBandwidth: avgBw,
			Resolution:       attrs["RESOLUTION"],
			Codecs:           strings.Trim(attrs["CODECS"], "\""),
			URI:              uri,
		})
	}

	sort.Slice(variants, func(i, j int) bool {
		return variants[i].Bandwidth > variants[j].Bandwidth
	})
	return variants, nil
}

// SelectOptimalVariant chooses the highest quality variant whose bitrate fits within maxBandwidthBps.
func SelectOptimalVariant(variants []Variant, maxBandwidthBps int) (Variant, error) {
	if len(variants) == 0 {
		return Variant{}, errors.New("variant slice is empty")
	}
	if maxBandwidthBps <= 0 {
		return variants[len(variants)-1], nil
	}
	for _, v := range variants {
		if v.Bandwidth <= maxBandwidthBps {
			return v, nil
		}
	}
	return variants[len(variants)-1], nil
}

// RewriteManifestURIs prefixes relative variant/segment URIs with an authenticated CDN base URL.
func RewriteManifestURIs(content, baseURL string) string {
	cleanBase := strings.TrimRight(strings.TrimSpace(baseURL), "/")
	if cleanBase == "" {
		return content
	}
	lines := strings.Split(strings.ReplaceAll(content, "\r\n", "\n"), "\n")
	for i, raw := range lines {
		trimmed := strings.TrimSpace(raw)
		if trimmed == "" || strings.HasPrefix(trimmed, "#") {
			continue
		}
		if strings.HasPrefix(trimmed, "http://") || strings.HasPrefix(trimmed, "https://") {
			continue
		}
		lines[i] = fmt.Sprintf("%s/%s", cleanBase, strings.TrimLeft(trimmed, "/"))
	}
	return strings.Join(lines, "\n")
}

func parseAttrs(raw string) map[string]string {
	out := make(map[string]string)
	var key, val strings.Builder
	inQuote := false
	readingVal := false

	flush := func() {
		k := strings.TrimSpace(key.String())
		if k != "" {
			out[k] = strings.TrimSpace(val.String())
		}
		key.Reset()
		val.Reset()
		readingVal = false
	}

	for i := 0; i < len(raw); i++ {
		ch := raw[i]
		switch {
		case ch == '"':
			inQuote = !inQuote
			if readingVal {
				val.WriteByte(ch)
			}
		case ch == '=' && !inQuote && !readingVal:
			readingVal = true
		case ch == ',' && !inQuote:
			flush()
		default:
			if readingVal {
				val.WriteByte(ch)
			} else {
				key.WriteByte(ch)
			}
		}
	}
	flush()
	return out
}
