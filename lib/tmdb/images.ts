const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p';

export const POSTER_PLACEHOLDER =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='600' viewBox='0 0 400 600'%3E%3Crect width='400' height='600' fill='%23101015'/%3E%3Crect x='24' y='24' width='352' height='552' rx='8' fill='none' stroke='%23272732' stroke-width='1.5'/%3E%3Ccircle cx='200' cy='275' r='36' fill='none' stroke='%23E5A93C' stroke-opacity='0.45' stroke-width='2'/%3E%3Cpolygon points='192,260 218,275 192,290' fill='%23E5A93C' fill-opacity='0.55'/%3E%3Ctext x='200' y='345' text-anchor='middle' fill='%23726F69' font-family='sans-serif' font-size='13' letter-spacing='3'%3EMOVEIHUB%3C/text%3E%3C/svg%3E";

export const BACKDROP_PLACEHOLDER =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='1280' height='720' viewBox='0 0 1280 720'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%23070709'/%3E%3Cstop offset='50%25' stop-color='%2314141C'/%3E%3Cstop offset='100%25' stop-color='%23070709'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='1280' height='720' fill='url(%23g)'/%3E%3C/svg%3E";

export const PERSON_PLACEHOLDER =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='450' viewBox='0 0 300 450'%3E%3Crect width='300' height='450' fill='%23101015'/%3E%3Ccircle cx='150' cy='170' r='44' fill='%2323232E'/%3E%3Cpath d='M75 340 C75 275 225 275 225 340' fill='%2323232E'/%3E%3C/svg%3E";

export type PosterSize = 'w185' | 'w342' | 'w500' | 'w780' | 'original';
export type BackdropSize = 'w300' | 'w780' | 'w1280' | 'original';
export type ProfileSize = 'w185' | 'h632' | 'original';

export function getPosterUrl(path: string | null | undefined, size: PosterSize = 'w500'): string {
  if (!path) return POSTER_PLACEHOLDER;
  return `${TMDB_IMAGE_BASE}/${size}${path}`;
}

export function getBackdropUrl(path: string | null | undefined, size: BackdropSize = 'w1280'): string {
  if (!path) return BACKDROP_PLACEHOLDER;
  return `${TMDB_IMAGE_BASE}/${size}${path}`;
}

export function getProfileUrl(path: string | null | undefined, size: ProfileSize = 'w185'): string {
  if (!path) return PERSON_PLACEHOLDER;
  return `${TMDB_IMAGE_BASE}/${size}${path}`;
}

export function getProviderLogoUrl(path: string | null | undefined): string {
  if (!path) return POSTER_PLACEHOLDER;
  return `${TMDB_IMAGE_BASE}/w92${path}`;
}

export function formatRuntime(minutes: number | null | undefined): string {
  if (!minutes || minutes <= 0) return '';
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours === 0) return `${mins}m`;
  if (mins === 0) return `${hours}h`;
  return `${hours}h ${mins}m`;
}

export function formatCurrency(amount: number | null | undefined): string {
  if (!amount || amount <= 0) return '—';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(dateStr: string | null | undefined, locale: 'en' | 'id' = 'en'): string {
  if (!dateStr) return 'TBA';
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return new Intl.DateTimeFormat(locale === 'id' ? 'id-ID' : 'en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(parsed);
}

export function getYear(dateStr: string | null | undefined): string {
  if (!dateStr) return '';
  return dateStr.slice(0, 4);
}
