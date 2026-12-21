import modernFilmsJson from '@/data/catalog-modern.json';
import type { ScreeningFilm } from '@/lib/watch/catalog';

/**
 * 26 Empirically Verified Modern Legal Films (2013-2022)
 * Loaded from canonical JSON catalog (`data/catalog-modern.json`).
 */
export const MODERN_SCREENING_FILMS: ScreeningFilm[] = modernFilmsJson as ScreeningFilm[];
