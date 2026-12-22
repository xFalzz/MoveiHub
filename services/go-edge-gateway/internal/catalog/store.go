package catalog

import (
	"encoding/json"
	"errors"
	"os"
	"sort"
	"strings"
	"sync"
)

// Film mirrors MoveiHub's canonical JSON Screening Room record.
type Film struct {
	Slug                string   `json:"slug"`
	TmdbID              int      `json:"tmdbId"`
	Title               string   `json:"title"`
	Year                int      `json:"year"`
	RuntimeMinutes      int      `json:"runtimeMinutes"`
	Director            string   `json:"director"`
	CountryEn           string   `json:"countryEn"`
	Category            string   `json:"category"`
	LicenseType         string   `json:"licenseType"`
	RightsHolder        string   `json:"rightsHolder"`
	HLSPath             string   `json:"hlsPath,omitempty"`
	DirectMP4URL        string   `json:"directMp4Url,omitempty"`
	YouTubeID           string   `json:"youtubeId,omitempty"`
	AccessTier          string   `json:"accessTier,omitempty"`
	IsCommercialAllowed *bool    `json:"isCommercialAllowed,omitempty"`
	AllowedTerritories  []string `json:"allowedTerritories,omitempty"`
	MoodTags            []string `json:"moodTags"`
	Rating              float64  `json:"rating"`
	GenresEn            []string `json:"genresEn"`
	SynopsisEn          string   `json:"synopsisEn"`
	Featured            bool     `json:"featured,omitempty"`
}

// IsNativeZeroAd returns true when the film streams directly without third-party ads.
func (f Film) IsNativeZeroAd() bool {
	return strings.TrimSpace(f.HLSPath) != "" || strings.TrimSpace(f.DirectMP4URL) != ""
}

// Store provides thread-safe, indexed reads over MoveiHub's legal Screening Room catalog.
type Store struct {
	mu         sync.RWMutex
	films      []Film
	bySlug     map[string]Film
	byCategory map[string][]Film
	byMood     map[string][]Film
}

// NewStore builds an empty indexed catalog store.
func NewStore() *Store {
	return &Store{
		bySlug:     make(map[string]Film),
		byCategory: make(map[string][]Film),
		byMood:     make(map[string][]Film),
	}
}

// LoadFiles reads one or more canonical MoveiHub JSON manifests and rebuilds all indexes.
func (s *Store) LoadFiles(paths ...string) (int, error) {
	var loaded []Film
	for _, p := range paths {
		raw, err := os.ReadFile(p)
		if err != nil {
			return 0, err
		}
		var batch []Film
		if err := json.Unmarshal(raw, &batch); err != nil {
			return 0, err
		}
		loaded = append(loaded, batch...)
	}
	if len(loaded) == 0 {
		return 0, errors.New("no screening films loaded from manifests")
	}

	bySlug := make(map[string]Film, len(loaded))
	byCat := make(map[string][]Film)
	byMood := make(map[string][]Film)

	for _, f := range loaded {
		if f.Slug == "" {
			continue
		}
		bySlug[f.Slug] = f
		cat := strings.ToLower(strings.TrimSpace(f.Category))
		byCat[cat] = append(byCat[cat], f)
		for _, m := range f.MoodTags {
			mt := strings.ToLower(strings.TrimSpace(m))
			if mt != "" {
				byMood[mt] = append(byMood[mt], f)
			}
		}
	}

	s.mu.Lock()
	s.films = loaded
	s.bySlug = bySlug
	s.byCategory = byCat
	s.byMood = byMood
	s.mu.Unlock()
	return len(loaded), nil
}

// GetBySlug retrieves a single published Screening Room film by slug.
func (s *Store) GetBySlug(slug string) (Film, bool) {
	s.mu.RLock()
	defer s.mu.RUnlock()
	f, ok := s.bySlug[strings.TrimSpace(slug)]
	return f, ok
}

// Count returns total indexed legal films.
func (s *Store) Count() int {
	s.mu.RLock()
	defer s.mu.RUnlock()
	return len(s.films)
}

// SearchQuery filters and ranks Screening Room titles by text, category, mood, and zero-ad flag.
type SearchQuery struct {
	Text       string
	Category   string
	Mood       string
	ZeroAdOnly bool
	Limit      int
}

// Search performs ranked in-memory discovery across title, director, synopsis, category, and mood.
func (s *Store) Search(q SearchQuery) []Film {
	s.mu.RLock()
	defer s.mu.RUnlock()

	limit := q.Limit
	if limit <= 0 || limit > 100 {
		limit = 24
	}
	needle := strings.ToLower(strings.TrimSpace(q.Text))
	catFilter := strings.ToLower(strings.TrimSpace(q.Category))
	moodFilter := strings.ToLower(strings.TrimSpace(q.Mood))

	type scored struct {
		film  Film
		score float64
	}
	var matches []scored

	for _, f := range s.films {
		if q.ZeroAdOnly && !f.IsNativeZeroAd() {
			continue
		}
		if catFilter != "" && !strings.EqualFold(f.Category, catFilter) {
			continue
		}
		if moodFilter != "" && !hasTag(f.MoodTags, moodFilter) {
			continue
		}

		score := f.Rating
		if needle != "" {
			titleL := strings.ToLower(f.Title)
			dirL := strings.ToLower(f.Director)
			synL := strings.ToLower(f.SynopsisEn)
			switch {
			case titleL == needle:
				score += 100
			case strings.Contains(titleL, needle):
				score += 45
			case strings.Contains(dirL, needle):
				score += 25
			case strings.Contains(synL, needle):
				score += 10
			default:
				continue
			}
		}
		if f.Featured {
			score += 3
		}
		matches = append(matches, scored{film: f, score: score})
	}

	sort.Slice(matches, func(i, j int) bool {
		if matches[i].score == matches[j].score {
			return matches[i].film.Year > matches[j].film.Year
		}
		return matches[i].score > matches[j].score
	})

	if len(matches) > limit {
		matches = matches[:limit]
	}
	out := make([]Film, len(matches))
	for i, m := range matches {
		out[i] = m.film
	}
	return out
}

func hasTag(tags []string, target string) bool {
	for _, t := range tags {
		if strings.EqualFold(strings.TrimSpace(t), target) {
			return true
		}
	}
	return false
}
