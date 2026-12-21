'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  DEFAULT_LOCALE,
  DEFAULT_REGION,
  getDictionary,
  type Dictionary,
  type Locale,
} from '@/lib/i18n/dictionaries';

interface PreferencesContextValue {
  locale: Locale;
  region: string;
  dict: Dictionary;
  setLocale: (next: Locale) => void;
  setRegion: (next: string) => void;
}

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

function setCookie(name: string, value: string) {
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=31536000; samesite=lax`;
}

export function PreferencesProvider({
  initialLocale = DEFAULT_LOCALE,
  initialRegion = DEFAULT_REGION,
  children,
}: {
  initialLocale?: Locale;
  initialRegion?: string;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [locale, setLocaleState] = useState<Locale>(initialLocale);
  const [region, setRegionState] = useState<string>(initialRegion);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const setLocale = useCallback(
    (next: Locale) => {
      if (next === locale) return;
      setLocaleState(next);
      document.documentElement.lang = next;
      setCookie('moveihub_locale', next);
      router.refresh();
    },
    [locale, router]
  );

  const setRegion = useCallback(
    (next: string) => {
      if (next === region) return;
      setRegionState(next);
      setCookie('moveihub_region', next);
      router.refresh();
    },
    [region, router]
  );

  const value = useMemo<PreferencesContextValue>(
    () => ({
      locale,
      region,
      dict: getDictionary(locale),
      setLocale,
      setRegion,
    }),
    [locale, region, setLocale, setRegion]
  );

  return (
    <PreferencesContext.Provider value={value}>
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences() {
  const ctx = useContext(PreferencesContext);
  if (!ctx) {
    throw new Error('usePreferences must be used within PreferencesProvider');
  }
  return ctx;
}
