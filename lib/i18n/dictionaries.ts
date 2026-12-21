import enDictionary from '@/locales/en.json';
import idDictionary from '@/locales/id.json';

export type Locale = 'en' | 'id';

export interface RegionOption {
  code: string;
  label: string;
  idLabel: string;
  nativeLabel: string;
}

export const SUPPORTED_REGIONS: RegionOption[] = [
  { code: 'ID', label: 'Indonesia', idLabel: 'Indonesia', nativeLabel: 'Indonesia' },
  { code: 'US', label: 'United States', idLabel: 'Amerika Serikat', nativeLabel: 'United States' },
  { code: 'GB', label: 'United Kingdom', idLabel: 'Inggris', nativeLabel: 'United Kingdom' },
  { code: 'JP', label: 'Japan', idLabel: 'Jepang', nativeLabel: '日本' },
  { code: 'KR', label: 'South Korea', idLabel: 'Korea Selatan', nativeLabel: '대한민국' },
  { code: 'SG', label: 'Singapore', idLabel: 'Singapura', nativeLabel: 'Singapore' },
  { code: 'AU', label: 'Australia', idLabel: 'Australia', nativeLabel: 'Australia' },
];

const TMDB_STATUS_ID: Record<string, string> = {
  Released: 'Dirilis',
  'Post Production': 'Pascaproduksi',
  'In Production': 'Dalam Produksi',
  Planned: 'Direncanakan',
  Rumored: 'Rumor',
  Canceled: 'Dibatalkan',
  'Returning Series': 'Berlanjut',
  Ended: 'Tamat',
  Pilot: 'Pilot',
};

export function translateMediaStatus(status: string | null | undefined, locale: Locale): string {
  if (!status) return '-';
  if (locale !== 'id') return status;
  return TMDB_STATUS_ID[status] ?? status;
}

export const DEFAULT_LOCALE: Locale = 'en';
export const DEFAULT_REGION = 'ID';

export type Dictionary = typeof enDictionary;

export const DICTIONARIES: Record<Locale, Dictionary> = {
  en: enDictionary,
  id: idDictionary,
};

export function getDictionary(locale: Locale = DEFAULT_LOCALE): Dictionary {
  return DICTIONARIES[locale] ?? DICTIONARIES.en;
}
