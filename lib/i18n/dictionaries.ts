export type Locale = 'en' | 'id';

export interface RegionOption {
  code: string;
  label: string;
  nativeLabel: string;
}

export const SUPPORTED_REGIONS: RegionOption[] = [
  { code: 'ID', label: 'Indonesia', nativeLabel: 'Indonesia' },
  { code: 'US', label: 'United States', nativeLabel: 'United States' },
  { code: 'GB', label: 'United Kingdom', nativeLabel: 'United Kingdom' },
  { code: 'JP', label: 'Japan', nativeLabel: '日本' },
  { code: 'KR', label: 'South Korea', nativeLabel: '대한민국' },
  { code: 'SG', label: 'Singapore', nativeLabel: 'Singapore' },
  { code: 'AU', label: 'Australia', nativeLabel: 'Australia' },
];

export const DEFAULT_LOCALE: Locale = 'en';
export const DEFAULT_REGION = 'ID';

export const DICTIONARIES = {
  en: {
    nav: {
      home: 'Home',
      movies: 'Movies',
      tv: 'Series',
      discover: 'Discover',
      compare: 'Compare',
      collections: 'Collections',
      watch: 'Watch',
      watchlist: 'Vault',
      ai: 'MoveiBot',
      searchPlaceholder: 'Search films, series, directors...',
    },
    hero: {
      spotlightLabel: 'Featured',
      watchTrailer: 'Watch Trailer',
      addToWatchlist: 'Save',
      inWatchlist: 'Saved',
      details: 'Details',
      tmdbScore: 'TMDB',
      pauseSlideshow: 'Pause spotlight rotation',
      playSlideshow: 'Resume spotlight rotation',
    },
    home: {
      topTenTitle: 'Top 10 This Week',
      topTenSubtitle: 'Most watched films worldwide right now',
      moodTitle: 'Filter by Platform or Mood',
      moodSubtitle: 'Jump straight into curated cinema available in your region',
      editorialTitle: 'Editorial Collection',
      trendingTvTitle: 'Acclaimed Series',
      trendingTvSubtitle: 'Television series capturing global audiences right now',
      topRatedTitle: 'Cinema Canon',
      topRatedSubtitle: 'Highest-rated motion pictures of all time',
      upcomingTitle: 'Coming to Theaters',
      upcomingSubtitle: 'Release calendar of anticipated premieres',
      aiBandEyebrow: 'MoveiBot Concierge',
      aiBandTitle: 'Curate tonight by mood, craft, or streaming platform',
      aiBandSubtitle:
        'Live catalog lookup, regional legal streaming verification, and spoiler-safe cinema guidance in one focused conversation.',
      aiBandCta: 'Open Concierge Studio',
      viewAll: 'View All',
    },
    detail: {
      watchTrailer: 'Watch Official Trailer',
      addToWatchlist: 'Save to Vault',
      inWatchlist: 'Saved in Vault',
      share: 'Share',
      linkCopied: 'Link copied to clipboard',
      askAi: 'Ask MoveiBot',
      whereToWatch: 'Where to Watch',
      stream: 'Stream',
      rent: 'Rent',
      buy: 'Buy',
      free: 'Free',
      noProviders:
        'No streaming availability listed for this region yet. Switch your streaming region to check other territories.',
      overview: 'Overview',
      cast: 'Cast & Crew',
      episodes: 'Seasons & Episodes',
      videos: 'Trailers & Clips',
      similar: 'More Like This',
      director: 'Director',
      creator: 'Created By',
      status: 'Status',
      budget: 'Budget',
      revenue: 'Box Office',
      language: 'Original Language',
      runtime: 'Runtime',
      seasons: 'Seasons',
      episodesLabel: 'Episodes',
      released: 'Release Date',
      firstAired: 'First Aired',
    },
    footer: {
      tagline:
        'Global cinema intelligence, side-by-side title comparison, legal streaming discovery, and editorial curation.',
      explore: 'Explore',
      platform: 'Platform',
      legal: 'Legal',
      attribution:
        'Catalog metadata provided by TMDB. Regional streaming availability provided by JustWatch. MoveiHub is not endorsed or certified by TMDB.',
    },
  },
  id: {
    nav: {
      home: 'Beranda',
      movies: 'Film',
      tv: 'Serial',
      discover: 'Eksplorasi',
      compare: 'Bandingkan',
      collections: 'Koleksi',
      watch: 'Tonton',
      watchlist: 'Vault',
      ai: 'MoveiBot',
      searchPlaceholder: 'Cari film, serial, sutradara...',
    },
    hero: {
      spotlightLabel: 'Sorotan',
      watchTrailer: 'Putar Trailer',
      addToWatchlist: 'Simpan',
      inWatchlist: 'Tersimpan',
      details: 'Detail',
      tmdbScore: 'TMDB',
      pauseSlideshow: 'Jeda rotasi sorotan',
      playSlideshow: 'Lanjutkan rotasi sorotan',
    },
    home: {
      topTenTitle: 'Top 10 Minggu Ini',
      topTenSubtitle: 'Film paling banyak diperhatikan secara global saat ini',
      moodTitle: 'Saring Menurut Platform atau Mood',
      moodSubtitle: 'Langsung masuk ke katalog terkurasi sesuai wilayah Anda',
      editorialTitle: 'Koleksi Editorial',
      trendingTvTitle: 'Serial Unggulan',
      trendingTvSubtitle: 'Serial televisi yang sedang mendominasi penonton global',
      topRatedTitle: 'Kanon Sinema',
      topRatedSubtitle: 'Film dengan penilaian penonton tertinggi sepanjang masa',
      upcomingTitle: 'Segera Tayang',
      upcomingSubtitle: 'Kalender rilis film yang paling dinantikan',
      aiBandEyebrow: 'Kurator MoveiBot',
      aiBandTitle: 'Kurasi tontonan malam ini sesuai mood dan platform Anda',
      aiBandSubtitle:
        'Pencarian katalog real-time, cek ketersediaan streaming legal per negara, dan panduan sinema bebas spoiler.',
      aiBandCta: 'Buka Studio MoveiBot',
      viewAll: 'Lihat Semua',
    },
    detail: {
      watchTrailer: 'Putar Trailer Resmi',
      addToWatchlist: 'Simpan ke Vault',
      inWatchlist: 'Tersimpan',
      share: 'Bagikan',
      linkCopied: 'Tautan disalin ke clipboard',
      askAi: 'Tanya MoveiBot',
      whereToWatch: 'Tersedia Legal di',
      stream: 'Langganan',
      rent: 'Sewa',
      buy: 'Beli',
      free: 'Gratis',
      noProviders:
        'Belum ada data platform streaming untuk wilayah ini. Ganti pilihan wilayah untuk mengecek negara lain.',
      overview: 'Sinopsis',
      cast: 'Pemeran & Kru',
      episodes: 'Season & Episode',
      videos: 'Trailer & Klip',
      similar: 'Rekomendasi Serupa',
      director: 'Sutradara',
      creator: 'Kreator',
      status: 'Status',
      budget: 'Anggaran',
      revenue: 'Pendapatan Box Office',
      language: 'Bahasa Asli',
      runtime: 'Durasi',
      seasons: 'Season',
      episodesLabel: 'Episode',
      released: 'Tanggal Rilis',
      firstAired: 'Tayang Perdana',
    },
    footer: {
      tagline:
        'Platform kecerdasan sinema global, perbandingan judul, panduan streaming legal, dan kurasi editorial.',
      explore: 'Jelajahi',
      platform: 'Platform',
      legal: 'Legal',
      attribution:
        'Metadata katalog disediakan TMDB. Data ketersediaan streaming disediakan JustWatch. MoveiHub tidak berafiliasi atau disertifikasi oleh TMDB.',
    },
  },
} as const;

export type Dictionary = (typeof DICTIONARIES)[Locale];

export function getDictionary(locale: Locale = DEFAULT_LOCALE): Dictionary {
  return DICTIONARIES[locale] ?? DICTIONARIES.en;
}
