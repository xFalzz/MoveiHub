import type { Locale } from '@/lib/i18n/dictionaries';
import type { DiscoverParams } from './types';

export const MOVIE_GENRES = [
  { id: 28, name: 'Action', idName: 'Aksi' },
  { id: 12, name: 'Adventure', idName: 'Petualangan' },
  { id: 16, name: 'Animation', idName: 'Animasi' },
  { id: 35, name: 'Comedy', idName: 'Komedi' },
  { id: 80, name: 'Crime', idName: 'Kriminal' },
  { id: 99, name: 'Documentary', idName: 'Dokumenter' },
  { id: 18, name: 'Drama', idName: 'Drama' },
  { id: 10751, name: 'Family', idName: 'Keluarga' },
  { id: 14, name: 'Fantasy', idName: 'Fantasi' },
  { id: 36, name: 'History', idName: 'Sejarah' },
  { id: 27, name: 'Horror', idName: 'Horor' },
  { id: 10402, name: 'Music', idName: 'Musik' },
  { id: 9648, name: 'Mystery', idName: 'Misteri' },
  { id: 10749, name: 'Romance', idName: 'Romantis' },
  { id: 878, name: 'Sci-Fi', idName: 'Fiksi Ilmiah' },
  { id: 53, name: 'Thriller', idName: 'Thriller' },
  { id: 10752, name: 'War', idName: 'Perang' },
  { id: 37, name: 'Western', idName: 'Barat' },
] as const;

export const TV_GENRES = [
  { id: 10759, name: 'Action & Adventure', idName: 'Aksi & Petualangan' },
  { id: 16, name: 'Animation', idName: 'Animasi' },
  { id: 35, name: 'Comedy', idName: 'Komedi' },
  { id: 80, name: 'Crime', idName: 'Kriminal' },
  { id: 99, name: 'Documentary', idName: 'Dokumenter' },
  { id: 18, name: 'Drama', idName: 'Drama' },
  { id: 10751, name: 'Family', idName: 'Keluarga' },
  { id: 10762, name: 'Kids', idName: 'Anak' },
  { id: 9648, name: 'Mystery', idName: 'Misteri' },
  { id: 10764, name: 'Reality', idName: 'Realitas' },
  { id: 10765, name: 'Sci-Fi & Fantasy', idName: 'Fiksi Ilmiah & Fantasi' },
  { id: 10768, name: 'War & Politics', idName: 'Perang & Politik' },
] as const;

export const GENRE_MAP: Record<number, string> = Object.fromEntries([
  ...MOVIE_GENRES.map((g) => [g.id, g.name]),
  ...TV_GENRES.map((g) => [g.id, g.name]),
]);

export const GENRE_MAP_ID: Record<number, string> = Object.fromEntries([
  ...MOVIE_GENRES.map((g) => [g.id, g.idName]),
  ...TV_GENRES.map((g) => [g.id, g.idName]),
]);

export function getGenreLabel(id: number, locale: Locale = 'en'): string {
  return (locale === 'id' ? GENRE_MAP_ID[id] : GENRE_MAP[id]) ?? GENRE_MAP[id] ?? '';
}

export const STREAMING_PROVIDERS = [
  { id: 8, name: 'Netflix', slug: 'netflix' },
  { id: 119, name: 'Prime Video', slug: 'prime-video' },
  { id: 337, name: 'Disney+', slug: 'disney-plus' },
  { id: 350, name: 'Apple TV+', slug: 'apple-tv' },
  { id: 1899, name: 'Max', slug: 'max' },
  { id: 489, name: 'Vidio', slug: 'vidio' },
] as const;

export const ORIGINAL_LANGUAGES = [
  { code: '', label: 'All Languages', idLabel: 'Semua Bahasa' },
  { code: 'en', label: 'English', idLabel: 'Inggris' },
  { code: 'id', label: 'Indonesian', idLabel: 'Indonesia' },
  { code: 'ko', label: 'Korean', idLabel: 'Korea' },
  { code: 'ja', label: 'Japanese', idLabel: 'Jepang' },
  { code: 'fr', label: 'French', idLabel: 'Prancis' },
  { code: 'es', label: 'Spanish', idLabel: 'Spanyol' },
  { code: 'hi', label: 'Hindi', idLabel: 'Hindi' },
  { code: 'zh', label: 'Chinese', idLabel: 'Mandarin' },
] as const;

export interface CuratedCollectionDef {
  slug: string;
  title: string;
  idTitle: string;
  subtitle: string;
  idSubtitle: string;
  editorialNote: string;
  idEditorialNote: string;
  eyebrow: string;
  idEyebrow: string;
  discoverParams: DiscoverParams;
}

export const CURATED_COLLECTIONS: CuratedCollectionDef[] = [
  {
    slug: 'mind-bending-cinema',
    title: 'Labyrinth of the Mind',
    idTitle: 'Labirin Pikiran',
    subtitle: 'Cerebral sci-fi, nonlinear mysteries, and psychological puzzles',
    idSubtitle: 'Fiksi ilmiah mendalam, misteri non-linear, dan teka-teki psikologis',
    editorialNote:
      'Films engineered to reward attentive viewing, blending speculative concepts with emotional stakes that linger long after the credits.',
    idEditorialNote:
      'Film-film yang memadukan konsep spekulatif dengan bobot emosional kuat, dirancang untuk meninggalkan kesan panjang setelah kredit bergulir.',
    eyebrow: 'Anthology 01',
    idEyebrow: 'Antologi 01',
    discoverParams: {
      type: 'movie',
      genres: [878, 9648],
      minRating: 7.4,
      sortBy: 'vote_count.desc',
    },
  },
  {
    slug: 'indonesian-cinema-essentials',
    title: 'Nusantara New Wave',
    idTitle: 'Gelombang Baru Nusantara',
    subtitle: 'Acclaimed Indonesian features from folklore horror to sharp drama',
    idSubtitle: 'Karya unggulan sinema Indonesia dari horor folklor hingga drama tajam',
    editorialNote:
      'A spotlight on modern Indonesian filmmaking pushing craft, sound design, and storytelling onto the international festival circuit.',
    idEditorialNote:
      'Sorotan bagi perfilman Indonesia modern yang mendorong sinematografi, tata suara, dan penceritaan ke panggung festival internasional.',
    eyebrow: 'Regional 02',
    idEyebrow: 'Regional 02',
    discoverParams: {
      type: 'movie',
      language: 'id',
      minRating: 6.5,
      sortBy: 'popularity.desc',
    },
  },
  {
    slug: 'korean-thriller-craft',
    title: 'Seoul Noir & Tension',
    idTitle: 'Noir & Ketegangan Seoul',
    subtitle: 'Precision Korean thrillers, neo-noir crime, and razor-sharp satire',
    idSubtitle: 'Thriller presisi Korea, kriminal neo-noir, dan satir sosial tajam',
    editorialNote:
      'South Korean cinema mastered tonal agility, shifting seamlessly from dark humor to devastating suspense within a single cut.',
    idEditorialNote:
      'Sinema Korea Selatan piawai memadukan humor gelap dan ketegangan psikologis tajam secara mulus dalam satu alur cerita.',
    eyebrow: 'World Cinema 03',
    idEyebrow: 'Sinema Dunia 03',
    discoverParams: {
      type: 'movie',
      language: 'ko',
      genres: [53],
      minRating: 7.2,
      sortBy: 'vote_count.desc',
    },
  },
  {
    slug: 'animated-auteurs',
    title: 'Frames Without Borders',
    idTitle: 'Bingkai Tanpa Batas',
    subtitle: 'Hand-crafted anime, visionary 3D storytelling, and animated masterpieces',
    idSubtitle: 'Anime pilihan, penceritaan 3D visioner, dan mahakarya animasi dunia',
    editorialNote:
      'Animation treated as a full-scale artistic medium rather than a children-only genre, spanning Tokyo studios to modern pioneers.',
    idEditorialNote:
      'Animasi sebagai medium seni sinema penuh yang melampaui batas usia, dari studio klasik Tokyo hingga pionir modern.',
    eyebrow: 'Auteur 04',
    idEyebrow: 'Auteur 04',
    discoverParams: {
      type: 'movie',
      genres: [16],
      minRating: 7.8,
      sortBy: 'vote_count.desc',
    },
  },
  {
    slug: 'prestige-television',
    title: 'Golden Age Television',
    idTitle: 'Era Emas Serial Televisi',
    subtitle: 'Cinematic drama series with unforgettable character arcs',
    idSubtitle: 'Serial drama sinematik dengan pengembangan karakter tak terlupakan',
    editorialNote:
      'Long-form television rivaling theatrical features in writing, cinematography, and world-building.',
    idEditorialNote:
      'Serial berformat panjang yang menandingi film bioskop dalam kekuatan skenario, sinematografi, dan pembangunan dunia.',
    eyebrow: 'Series 05',
    idEyebrow: 'Serial 05',
    discoverParams: {
      type: 'tv',
      genres: [18],
      minRating: 8.2,
      sortBy: 'vote_count.desc',
    },
  },
  {
    slug: 'midnight-horror-vault',
    title: 'The Midnight Projection',
    idTitle: 'Pemutaran Tengah Malam',
    subtitle: 'Elevated horror, atmospheric dread, and cult classics',
    idSubtitle: 'Horor atmosferik, ketegangan psikologis, dan klasik kultus',
    editorialNote:
      'Designed for late-night viewing with lights off: psychological horror and folklore nightmares rooted in craft over cheap jump scares.',
    idEditorialNote:
      'Kurasi tontonan malam yang mengandalkan atmosfer mencekam, psikologi tokoh, dan penceritaan kuat.',
    eyebrow: 'Late Night 06',
    idEyebrow: 'Tengah Malam 06',
    discoverParams: {
      type: 'movie',
      genres: [27],
      minRating: 7.0,
      sortBy: 'vote_count.desc',
    },
  },
];

export function localizeCollection(col: CuratedCollectionDef, locale: Locale) {
  return {
    slug: col.slug,
    eyebrow: locale === 'id' ? col.idEyebrow : col.eyebrow,
    title: locale === 'id' ? col.idTitle : col.title,
    subtitle: locale === 'id' ? col.idSubtitle : col.subtitle,
    editorialNote: locale === 'id' ? col.idEditorialNote : col.editorialNote,
    discoverParams: col.discoverParams,
  };
}

export const MOOD_PRESETS = [
  {
    id: 'mind-bending',
    label: 'Mind-Bending',
    idLabel: 'Penuh Teka-Teki',
    href: '/discover?type=movie&genres=878,9648&minRating=7.2&sortBy=vote_count.desc',
  },
  {
    id: 'adrenaline',
    label: 'High Adrenaline',
    idLabel: 'Pacu Adrenalin',
    href: '/discover?type=movie&genres=28,53&minRating=7.0&sortBy=popularity.desc',
  },
  {
    id: 'heartfelt',
    label: 'Warm & Heartfelt',
    idLabel: 'Hangat & Menyentuh',
    href: '/discover?type=movie&genres=35,10749&minRating=7.2&sortBy=vote_count.desc',
  },
  {
    id: 'korean-gems',
    label: 'Korean Cinema',
    idLabel: 'Sinema Korea',
    href: '/discover?type=movie&language=ko&minRating=7.0&sortBy=popularity.desc',
  },
  {
    id: 'indonesian-cinema',
    label: 'Indonesian Picks',
    idLabel: 'Pilihan Indonesia',
    href: '/discover?type=movie&language=id&sortBy=popularity.desc',
  },
  {
    id: 'anime-worlds',
    label: 'Anime & Animation',
    idLabel: 'Anime & Animasi',
    href: '/discover?type=movie&genres=16&language=ja&minRating=7.5&sortBy=vote_count.desc',
  },
] as const;
