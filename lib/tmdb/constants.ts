import type { DiscoverParams } from './types';

export const MOVIE_GENRES = [
  { id: 28, name: 'Action' },
  { id: 12, name: 'Adventure' },
  { id: 16, name: 'Animation' },
  { id: 35, name: 'Comedy' },
  { id: 80, name: 'Crime' },
  { id: 99, name: 'Documentary' },
  { id: 18, name: 'Drama' },
  { id: 10751, name: 'Family' },
  { id: 14, name: 'Fantasy' },
  { id: 36, name: 'History' },
  { id: 27, name: 'Horror' },
  { id: 10402, name: 'Music' },
  { id: 9648, name: 'Mystery' },
  { id: 10749, name: 'Romance' },
  { id: 878, name: 'Sci-Fi' },
  { id: 53, name: 'Thriller' },
  { id: 10752, name: 'War' },
  { id: 37, name: 'Western' },
] as const;

export const TV_GENRES = [
  { id: 10759, name: 'Action & Adventure' },
  { id: 16, name: 'Animation' },
  { id: 35, name: 'Comedy' },
  { id: 80, name: 'Crime' },
  { id: 99, name: 'Documentary' },
  { id: 18, name: 'Drama' },
  { id: 10751, name: 'Family' },
  { id: 10762, name: 'Kids' },
  { id: 9648, name: 'Mystery' },
  { id: 10764, name: 'Reality' },
  { id: 10765, name: 'Sci-Fi & Fantasy' },
  { id: 10768, name: 'War & Politics' },
] as const;

export const GENRE_MAP: Record<number, string> = Object.fromEntries([
  ...MOVIE_GENRES.map((g) => [g.id, g.name]),
  ...TV_GENRES.map((g) => [g.id, g.name]),
]);

export const STREAMING_PROVIDERS = [
  { id: 8, name: 'Netflix', slug: 'netflix' },
  { id: 119, name: 'Prime Video', slug: 'prime-video' },
  { id: 337, name: 'Disney+', slug: 'disney-plus' },
  { id: 350, name: 'Apple TV+', slug: 'apple-tv' },
  { id: 1899, name: 'Max', slug: 'max' },
  { id: 489, name: 'Vidio', slug: 'vidio' },
] as const;

export const ORIGINAL_LANGUAGES = [
  { code: '', label: 'All Languages' },
  { code: 'en', label: 'English' },
  { code: 'id', label: 'Indonesian' },
  { code: 'ko', label: 'Korean' },
  { code: 'ja', label: 'Japanese' },
  { code: 'fr', label: 'French' },
  { code: 'es', label: 'Spanish' },
  { code: 'hi', label: 'Hindi' },
  { code: 'zh', label: 'Chinese' },
] as const;

export interface CuratedCollectionDef {
  slug: string;
  title: string;
  subtitle: string;
  editorialNote: string;
  eyebrow: string;
  discoverParams: DiscoverParams;
}

export const CURATED_COLLECTIONS: CuratedCollectionDef[] = [
  {
    slug: 'mind-bending-cinema',
    title: 'Labyrinth of the Mind',
    subtitle: 'Cerebral sci-fi, nonlinear mysteries, and psychological puzzles',
    editorialNote:
      'Films engineered to reward attentive viewing, blending speculative concepts with emotional stakes that linger long after the credits.',
    eyebrow: 'Curated Anthology 01',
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
    subtitle: 'Acclaimed Indonesian features from folklore horror to sharp drama',
    editorialNote:
      'A spotlight on modern Indonesian filmmaking pushing craft, sound design, and storytelling onto the international festival circuit.',
    eyebrow: 'Regional Spotlight 02',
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
    subtitle: 'Precision Korean thrillers, neo-noir crime, and razor-sharp satire',
    editorialNote:
      'South Korean cinema mastered tonal agility—shifting seamlessly from dark humor to devastating suspense within a single cut.',
    eyebrow: 'World Cinema 03',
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
    subtitle: 'Hand-crafted anime, visionary 3D storytelling, and animated masterpieces',
    editorialNote:
      'Animation treated as a full-scale artistic medium rather than a children-only genre, spanning Tokyo studios to modern pioneers.',
    eyebrow: 'Auteur Series 04',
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
    subtitle: 'Cinematic drama series with unforgettable character arcs',
    editorialNote:
      'Long-form television rivaling theatrical features in writing, cinematography, and world-building.',
    eyebrow: 'Series Canon 05',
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
    subtitle: 'Elevated horror, atmospheric dread, and cult classics',
    editorialNote:
      'Designed for late-night viewing with lights off: psychological horror and folklore nightmares rooted in craft over cheap jump scares.',
    eyebrow: 'Late-Night Selection 06',
    discoverParams: {
      type: 'movie',
      genres: [27],
      minRating: 7.0,
      sortBy: 'vote_count.desc',
    },
  },
];

export const MOOD_PRESETS = [
  {
    id: 'mind-bending',
    label: 'Mind-Bending',
    href: '/discover?type=movie&genres=878,9648&minRating=7.2&sortBy=vote_count.desc',
  },
  {
    id: 'adrenaline',
    label: 'High Adrenaline',
    href: '/discover?type=movie&genres=28,53&minRating=7.0&sortBy=popularity.desc',
  },
  {
    id: 'heartfelt',
    label: 'Warm & Heartfelt',
    href: '/discover?type=movie&genres=35,10749&minRating=7.2&sortBy=vote_count.desc',
  },
  {
    id: 'korean-gems',
    label: 'Korean Cinema',
    href: '/discover?type=movie&language=ko&minRating=7.0&sortBy=popularity.desc',
  },
  {
    id: 'indonesian-cinema',
    label: 'Indonesian Picks',
    href: '/discover?type=movie&language=id&sortBy=popularity.desc',
  },
  {
    id: 'anime-worlds',
    label: 'Anime & Animation',
    href: '/discover?type=movie&genres=16&language=ja&minRating=7.5&sortBy=vote_count.desc',
  },
] as const;
