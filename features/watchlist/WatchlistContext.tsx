'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type { MediaType } from '@/lib/tmdb/types';
import { usePreferences } from '@/components/providers/PreferencesProvider';

export type WatchStatus = 'want_to_watch' | 'watching' | 'watched';

export interface WatchlistEntry {
  id: number;
  mediaType: MediaType;
  title: string;
  posterPath: string | null;
  releaseYear: string;
  rating: number;
  status: WatchStatus;
  isFavorite: boolean;
  addedAt: string;
}

export interface RecentlyViewedEntry {
  id: number;
  mediaType: MediaType;
  title: string;
  posterPath: string | null;
  releaseYear: string;
  rating: number;
  viewedAt: string;
}

export interface ToastMessage {
  id: string;
  text: string;
  actionLabel?: string;
  onAction?: () => void;
}

interface StoredPayload {
  version: 2;
  items: WatchlistEntry[];
  recentlyViewed: RecentlyViewedEntry[];
}

const STORAGE_KEY = 'moveihub:watchlist:v2';

interface WatchlistContextValue {
  items: WatchlistEntry[];
  recentlyViewed: RecentlyViewedEntry[];
  toasts: ToastMessage[];
  isLoaded: boolean;
  isInWatchlist: (id: number, mediaType: MediaType) => boolean;
  getEntry: (id: number, mediaType: MediaType) => WatchlistEntry | undefined;
  toggleWatchlist: (entry: Omit<WatchlistEntry, 'status' | 'isFavorite' | 'addedAt'>) => void;
  setStatus: (id: number, mediaType: MediaType, status: WatchStatus) => void;
  toggleFavorite: (id: number, mediaType: MediaType) => void;
  removeItem: (id: number, mediaType: MediaType) => void;
  recordView: (entry: Omit<RecentlyViewedEntry, 'viewedAt'>) => void;
  importEntries: (entries: WatchlistEntry[]) => void;
  pushToast: (text: string, actionLabel?: string, onAction?: () => void) => void;
  dismissToast: (toastId: string) => void;
}

const WatchlistContext = createContext<WatchlistContextValue | null>(null);

function makeKey(id: number, mediaType: MediaType) {
  return `${mediaType}:${id}`;
}

export function WatchlistProvider({ children }: { children: React.ReactNode }) {
  const { locale } = usePreferences();
  const [items, setItems] = useState<WatchlistEntry[]>([]);
  const [recentlyViewed, setRecentlyViewed] = useState<RecentlyViewedEntry[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<StoredPayload>;
        if (parsed.version === 2) {
          if (Array.isArray(parsed.items)) setItems(parsed.items);
          if (Array.isArray(parsed.recentlyViewed)) setRecentlyViewed(parsed.recentlyViewed);
        }
      }
    } catch {
      // Ignore corrupt localStorage and start fresh
    } finally {
      setIsLoaded(true);
    }
  }, []);

  const persist = useCallback(
    (nextItems: WatchlistEntry[], nextRecent: RecentlyViewedEntry[]) => {
      try {
        const payload: StoredPayload = {
          version: 2,
          items: nextItems,
          recentlyViewed: nextRecent,
        };
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      } catch {
        // Ignore storage quota errors
      }
    },
    []
  );

  const dismissToast = useCallback((toastId: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== toastId));
  }, []);

  const pushToast = useCallback(
    (text: string, actionLabel?: string, onAction?: () => void) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-2), { id, text, actionLabel, onAction }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4000);
    },
    []
  );

  const lookupMap = useMemo(() => {
    const map = new Map<string, WatchlistEntry>();
    for (const item of items) {
      map.set(makeKey(item.id, item.mediaType), item);
    }
    return map;
  }, [items]);

  const isInWatchlist = useCallback(
    (id: number, mediaType: MediaType) => lookupMap.has(makeKey(id, mediaType)),
    [lookupMap]
  );

  const getEntry = useCallback(
    (id: number, mediaType: MediaType) => lookupMap.get(makeKey(id, mediaType)),
    [lookupMap]
  );

  const removeItem = useCallback(
    (id: number, mediaType: MediaType) => {
      setItems((prev) => {
        const existing = prev.find((i) => i.id === id && i.mediaType === mediaType);
        if (!existing) return prev;
        const next = prev.filter((i) => !(i.id === id && i.mediaType === mediaType));
        persist(next, recentlyViewed);
        pushToast(
          locale === 'id'
            ? `"${existing.title}" dihapus dari Vault`
            : `Removed "${existing.title}" from Vault`,
          locale === 'id' ? 'Urungkan' : 'Undo',
          () => {
            setItems((curr) => {
              if (curr.some((x) => x.id === existing.id && x.mediaType === existing.mediaType)) {
                return curr;
              }
              const restored = [existing, ...curr];
              persist(restored, recentlyViewed);
              return restored;
            });
          }
        );
        return next;
      });
    },
    [locale, persist, pushToast, recentlyViewed]
  );

  const toggleWatchlist = useCallback(
    (entry: Omit<WatchlistEntry, 'status' | 'isFavorite' | 'addedAt'>) => {
      if (lookupMap.has(makeKey(entry.id, entry.mediaType))) {
        removeItem(entry.id, entry.mediaType);
        return;
      }

      const created: WatchlistEntry = {
        ...entry,
        status: 'want_to_watch',
        isFavorite: false,
        addedAt: new Date().toISOString(),
      };
      setItems((prev) => {
        const next = [created, ...prev];
        persist(next, recentlyViewed);
        return next;
      });
      pushToast(
        locale === 'id'
          ? `"${entry.title}" disimpan ke Vault`
          : `Saved "${entry.title}" to Vault`
      );
    },
    [locale, lookupMap, persist, pushToast, recentlyViewed, removeItem]
  );

  const setStatus = useCallback(
    (id: number, mediaType: MediaType, status: WatchStatus) => {
      setItems((prev) => {
        const next = prev.map((item) =>
          item.id === id && item.mediaType === mediaType ? { ...item, status } : item
        );
        persist(next, recentlyViewed);
        return next;
      });
    },
    [persist, recentlyViewed]
  );

  const toggleFavorite = useCallback(
    (id: number, mediaType: MediaType) => {
      setItems((prev) => {
        const next = prev.map((item) =>
          item.id === id && item.mediaType === mediaType
            ? { ...item, isFavorite: !item.isFavorite }
            : item
        );
        persist(next, recentlyViewed);
        return next;
      });
    },
    [persist, recentlyViewed]
  );

  const recordView = useCallback(
    (entry: Omit<RecentlyViewedEntry, 'viewedAt'>) => {
      setRecentlyViewed((prev) => {
        const filtered = prev.filter(
          (item) => !(item.id === entry.id && item.mediaType === entry.mediaType)
        );
        const next = [{ ...entry, viewedAt: new Date().toISOString() }, ...filtered].slice(0, 12);
        persist(items, next);
        return next;
      });
    },
    [items, persist]
  );

  const importEntries = useCallback(
    (imported: WatchlistEntry[]) => {
      setItems((prev) => {
        const merged = new Map<string, WatchlistEntry>();
        for (const item of prev) merged.set(makeKey(item.id, item.mediaType), item);
        for (const item of imported) {
          if (item && typeof item.id === 'number' && item.title) {
            merged.set(makeKey(item.id, item.mediaType === 'tv' ? 'tv' : 'movie'), {
              ...item,
              mediaType: item.mediaType === 'tv' ? 'tv' : 'movie',
              status:
                item.status === 'watching' || item.status === 'watched'
                  ? item.status
                  : 'want_to_watch',
            });
          }
        }
        const next = Array.from(merged.values());
        persist(next, recentlyViewed);
        return next;
      });
      pushToast(
        locale === 'id' ? 'Vault berhasil diimpor' : 'Vault imported successfully'
      );
    },
    [locale, persist, pushToast, recentlyViewed]
  );

  const value = useMemo<WatchlistContextValue>(
    () => ({
      items,
      recentlyViewed,
      toasts,
      isLoaded,
      isInWatchlist,
      getEntry,
      toggleWatchlist,
      setStatus,
      toggleFavorite,
      removeItem,
      recordView,
      importEntries,
      pushToast,
      dismissToast,
    }),
    [
      items,
      recentlyViewed,
      toasts,
      isLoaded,
      isInWatchlist,
      getEntry,
      toggleWatchlist,
      setStatus,
      toggleFavorite,
      removeItem,
      recordView,
      importEntries,
      pushToast,
      dismissToast,
    ]
  );

  return <WatchlistContext.Provider value={value}>{children}</WatchlistContext.Provider>;
}

export function useWatchlist() {
  const ctx = useContext(WatchlistContext);
  if (!ctx) {
    throw new Error('useWatchlist must be used within WatchlistProvider');
  }
  return ctx;
}
