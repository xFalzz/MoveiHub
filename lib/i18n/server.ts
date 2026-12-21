import 'server-only';
import { cookies } from 'next/headers';
import {
  DEFAULT_LOCALE,
  DEFAULT_REGION,
  SUPPORTED_REGIONS,
  type Locale,
} from '@/lib/i18n/dictionaries';

export const LOCALE_COOKIE = 'moveihub_locale';
export const REGION_COOKIE = 'moveihub_region';

export async function getRequestPreferences(): Promise<{ locale: Locale; region: string }> {
  const cookieStore = await cookies();
  const rawLocale = cookieStore.get(LOCALE_COOKIE)?.value;
  const rawRegion = cookieStore.get(REGION_COOKIE)?.value;

  const locale: Locale = rawLocale === 'id' ? 'id' : DEFAULT_LOCALE;
  const isValidRegion = SUPPORTED_REGIONS.some((r) => r.code === rawRegion);
  const region = isValidRegion && rawRegion ? rawRegion : DEFAULT_REGION;

  return { locale, region };
}
