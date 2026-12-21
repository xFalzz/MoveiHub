'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Film, Loader2, Search, Star, Tv, User, X } from 'lucide-react';
import { getPosterUrl, getProfileUrl, getYear } from '@/lib/tmdb/images';
import { usePreferences } from '@/components/providers/PreferencesProvider';

interface QuickSearchItem {
  id: number;
  mediaType: 'movie' | 'tv' | 'person';
  title: string;
  posterPath: string | null;
  releaseDate: string;
  voteAverage: number;
  knownForDepartment: string | null;
}

export function CommandSearch({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const { dict } = usePreferences();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<QuickSearchItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (!isOpen) {
      setQuery('');
      setResults([]);
      setActiveIndex(0);
      return;
    }
    const timer = window.setTimeout(() => inputRef.current?.focus(), 40);
    document.body.style.overflow = 'hidden';
    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setIsLoading(false);
      return;
    }

    const controller = new AbortController();
    const timeout = window.setTimeout(async () => {
      setIsLoading(true);
      try {
        const res = await fetch(`/api/tmdb/search?q=${encodeURIComponent(trimmed)}`, {
          signal: controller.signal,
        });
        if (res.ok) {
          const data = (await res.json()) as { results: QuickSearchItem[] };
          setResults(data.results ?? []);
          setActiveIndex(0);
        }
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          setResults([]);
        }
      } finally {
        setIsLoading(false);
      }
    }, 260);

    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [query, isOpen]);

  const navigateToItem = (item: QuickSearchItem) => {
    onClose();
    if (item.mediaType === 'person') {
      router.push(`/person/${item.id}`);
    } else if (item.mediaType === 'tv') {
      router.push(`/tv/${item.id}`);
    } else {
      router.push(`/movie/${item.id}`);
    }
  };

  const navigateToFullSearch = () => {
    const trimmed = query.trim();
    if (!trimmed) return;
    onClose();
    router.push(`/search?q=${encodeURIComponent(trimmed)}`);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (results.length > 0) setActiveIndex((prev) => (prev + 1) % results.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (results.length > 0) {
        setActiveIndex((prev) => (prev - 1 + results.length) % results.length);
      }
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (results[activeIndex]) {
        navigateToItem(results[activeIndex]);
      } else {
        navigateToFullSearch();
      }
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-[95] flex items-start justify-center bg-black/80 px-4 pt-16 backdrop-blur-md sm:pt-24"
          role="dialog"
          aria-modal="true"
          aria-label="Global cinema search"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.2, 0, 0, 1] }}
            onClick={(e) => e.stopPropagation()}
            onKeyDown={handleKeyDown}
            className="w-full max-w-2xl overflow-hidden rounded-2xl bg-[#101015] hairline-strong shadow-2xl"
          >
            {/* Input Row */}
            <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3.5">
              <Search className="h-5 w-5 shrink-0 text-[#E5A93C]" aria-hidden="true" />
              <label htmlFor="moveihub-cmd-search" className="sr-only">
                {dict.nav.searchPlaceholder}
              </label>
              <input
                ref={inputRef}
                id="moveihub-cmd-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={dict.nav.searchPlaceholder}
                autoComplete="off"
                className="w-full bg-transparent text-base text-[#F5F2EB] placeholder-[#9A968E] focus:outline-none"
              />
              {isLoading && (
                <Loader2 className="h-4 w-4 shrink-0 animate-spin text-[#E5A93C]" aria-hidden="true" />
              )}
              <button
                type="button"
                onClick={onClose}
                aria-label="Close search"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#A6A29A] transition-colors hover:bg-white/5 hover:text-[#F5F2EB]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Results Body */}
            <div className="max-h-[60vh] overflow-y-auto p-2">
              {query.trim().length < 2 ? (
                <div className="px-3 py-6 text-center">
                  <p className="text-sm text-[#A6A29A]">
                    {dict.searchPalette.minChars}
                  </p>
                  <div className="mt-4 flex flex-wrap justify-center gap-2">
                    {['Interstellar', 'Dune', 'Parasite', 'Studio Ghibli', 'Christopher Nolan'].map(
                      (term) => (
                        <button
                          key={term}
                          type="button"
                          onClick={() => setQuery(term)}
                          className="rounded-md bg-white/5 px-3 py-1.5 text-xs text-[#F5F2EB] transition-colors hover:bg-[#E5A93C]/15 hover:text-[#E5A93C]"
                        >
                          {term}
                        </button>
                      )
                    )}
                  </div>
                </div>
              ) : results.length > 0 ? (
                <ul role="listbox" aria-label="Search suggestions" className="space-y-1">
                  {results.map((item, idx) => {
                    const isActive = idx === activeIndex;
                    const imageSrc =
                      item.mediaType === 'person'
                        ? getProfileUrl(item.posterPath, 'w185')
                        : getPosterUrl(item.posterPath, 'w185');
                    const year = getYear(item.releaseDate);
                    return (
                      <li key={`${item.mediaType}-${item.id}`} role="option" aria-selected={isActive}>
                        <button
                          type="button"
                          onClick={() => navigateToItem(item)}
                          onMouseEnter={() => setActiveIndex(idx)}
                          className={`flex w-full items-center gap-3.5 rounded-xl px-3 py-2.5 text-left transition-colors ${
                            isActive ? 'bg-white/10' : 'hover:bg-white/5'
                          }`}
                        >
                          <div className="relative h-14 w-10 shrink-0 overflow-hidden rounded-md bg-[#181820]">
                            <Image
                              src={imageSrc}
                              alt={item.title}
                              fill
                              sizes="40px"
                              className="object-cover"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold text-[#F5F2EB]">
                              {item.title}
                            </p>
                            <div className="mt-1 flex items-center gap-2 text-xs text-[#A6A29A]">
                              <span className="inline-flex items-center gap-1 rounded bg-white/5 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#E5A93C]">
                                {item.mediaType === 'movie' && <Film className="h-3 w-3" aria-hidden="true" />}
                                {item.mediaType === 'tv' && <Tv className="h-3 w-3" aria-hidden="true" />}
                                {item.mediaType === 'person' && <User className="h-3 w-3" aria-hidden="true" />}
                                {item.mediaType === 'movie'
                                  ? dict.common.film
                                  : item.mediaType === 'tv'
                                  ? dict.common.series
                                  : dict.common.person}
                              </span>
                              {year && <span className="tabular-nums">{year}</span>}
                              {item.knownForDepartment && <span>{item.knownForDepartment}</span>}
                              {item.voteAverage > 0 && (
                                <span className="inline-flex items-center gap-1 tabular-nums text-[#F5F2EB]">
                                  <Star className="h-3 w-3 fill-[#E5A93C] text-[#E5A93C]" aria-hidden="true" />
                                  {item.voteAverage.toFixed(1)}
                                </span>
                              )}
                            </div>
                          </div>
                          <ArrowRight className="h-4 w-4 shrink-0 text-[#9A968E]" aria-hidden="true" />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ) : !isLoading ? (
                <div className="px-4 py-8 text-center text-sm text-[#A6A29A]">
                  {dict.searchPalette.noMatches}
                </div>
              ) : null}
            </div>

            {/* Footer Actions */}
            <div className="flex items-center justify-between border-t border-white/10 bg-[#0B0B0F] px-4 py-2.5 text-xs text-[#9A968E]">
              <div className="hidden items-center gap-3 sm:flex">
                <span>
                  <kbd className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-[#F5F2EB]">↑↓</kbd> {dict.searchPalette.navigate}
                </span>
                <span>
                  <kbd className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-[#F5F2EB]">↵</kbd> {dict.searchPalette.open}
                </span>
                <span>
                  <kbd className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-[#F5F2EB]">Esc</kbd> {dict.searchPalette.close}
                </span>
              </div>
              {query.trim().length > 0 && (
                <button
                  type="button"
                  onClick={navigateToFullSearch}
                  className="ml-auto inline-flex items-center gap-1.5 font-medium text-[#E5A93C] hover:underline"
                >
                  {dict.searchPalette.viewAllFor} &ldquo;{query.trim()}&rdquo;
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
