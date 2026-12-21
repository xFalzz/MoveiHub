'use client';

import { useRouter } from 'next/navigation';
import { RotateCcw, SlidersHorizontal } from 'lucide-react';
import {
  MOVIE_GENRES,
  ORIGINAL_LANGUAGES,
  STREAMING_PROVIDERS,
  TV_GENRES,
} from '@/lib/tmdb/constants';
import type { MediaType } from '@/lib/tmdb/types';
import { usePreferences } from '@/components/providers/PreferencesProvider';

interface DiscoverFilterBarProps {
  type: MediaType;
  selectedGenres: number[];
  decade: string;
  minRating: string;
  language: string;
  provider: string;
  region: string;
  sortBy: string;
}

export function DiscoverFilterBar({
  type,
  selectedGenres,
  decade,
  minRating,
  language,
  provider,
  region,
  sortBy,
}: DiscoverFilterBarProps) {
  const router = useRouter();
  const { locale, dict } = usePreferences();
  const genresList = type === 'tv' ? TV_GENRES : MOVIE_GENRES;

  const decades = [
    { value: '', label: dict.discover.anyEra },
    { value: '2020', label: locale === 'id' ? '2020-an' : '2020s' },
    { value: '2010', label: locale === 'id' ? '2010-an' : '2010s' },
    { value: '2000', label: locale === 'id' ? '2000-an' : '2000s' },
    { value: '1990', label: locale === 'id' ? '1990-an' : '1990s' },
    { value: '1980', label: locale === 'id' ? '1980-an' : '1980s' },
    { value: '1970', label: locale === 'id' ? '1970-an & Klasik' : '1970s & Classic' },
  ];

  const sortOptions = [
    { value: 'popularity.desc', label: dict.discover.sortOptions.popular },
    { value: 'vote_average.desc', label: dict.discover.sortOptions.rated },
    { value: 'vote_count.desc', label: dict.discover.sortOptions.reviewed },
    { value: 'primary_release_date.desc', label: dict.discover.sortOptions.newest },
  ];

  const pushFilter = (overrides: Partial<{
    type: MediaType;
    genres: number[];
    decade: string;
    minRating: string;
    language: string;
    provider: string;
    sortBy: string;
  }>) => {
    const nextType = overrides.type ?? type;
    const nextGenres = overrides.genres ?? (overrides.type && overrides.type !== type ? [] : selectedGenres);
    const nextDecade = overrides.decade !== undefined ? overrides.decade : decade;
    const nextMinRating = overrides.minRating !== undefined ? overrides.minRating : minRating;
    const nextLang = overrides.language !== undefined ? overrides.language : language;
    const nextProvider = overrides.provider !== undefined ? overrides.provider : provider;
    const nextSort = overrides.sortBy !== undefined ? overrides.sortBy : sortBy;

    const sp = new URLSearchParams();
    sp.set('type', nextType);
    if (nextGenres.length > 0) sp.set('genres', nextGenres.join(','));
    if (nextDecade) sp.set('decade', nextDecade);
    if (nextMinRating) sp.set('minRating', nextMinRating);
    if (nextLang) sp.set('language', nextLang);
    if (nextProvider) {
      sp.set('provider', nextProvider);
      sp.set('region', region);
    }
    if (nextSort && nextSort !== 'popularity.desc') sp.set('sortBy', nextSort);

    router.push(`/discover?${sp.toString()}`);
  };

  const toggleGenre = (genreId: number) => {
    const exists = selectedGenres.includes(genreId);
    const next = exists
      ? selectedGenres.filter((id) => id !== genreId)
      : [...selectedGenres, genreId];
    pushFilter({ genres: next });
  };

  const hasActiveFilters =
    selectedGenres.length > 0 ||
    Boolean(decade) ||
    Boolean(minRating) ||
    Boolean(language) ||
    Boolean(provider) ||
    sortBy !== 'popularity.desc';

  return (
    <div className="space-y-6 rounded-2xl bg-[#101015] p-5 hairline sm:p-6">
      {/* Top Row: Media Type Switcher + Select Filters */}
      <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex rounded-lg bg-[#070709] p-1 hairline">
            {(['movie', 'tv'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => pushFilter({ type: t })}
                className={`min-h-10 rounded-md px-4 text-xs font-bold transition-colors ${
                  type === t
                    ? 'bg-[#E5A93C] text-[#09090B]'
                    : 'text-[#A6A29A] hover:text-[#F5F2EB]'
                }`}
              >
                {t === 'movie' ? dict.discover.moviesTab : dict.discover.tvTab}
              </button>
            ))}
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => router.push(`/discover?type=${type}`)}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-white/10 px-3 text-xs font-medium text-[#A6A29A] transition-colors hover:border-[#E5A93C]/40 hover:text-[#E5A93C]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{dict.common.resetAll}</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          <label className="flex flex-col gap-1">
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#A6A29A]">
              {dict.discover.sortOrder}
            </span>
            <select
              value={sortBy}
              onChange={(e) => pushFilter({ sortBy: e.target.value })}
              className="h-11 rounded-lg border border-white/10 bg-[#181820] px-3 text-xs text-[#F5F2EB]"
            >
              {sortOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#A6A29A]">
              {dict.discover.era}
            </span>
            <select
              value={decade}
              onChange={(e) => pushFilter({ decade: e.target.value })}
              className="h-11 rounded-lg border border-white/10 bg-[#181820] px-3 text-xs text-[#F5F2EB]"
            >
              {decades.map((d) => (
                <option key={d.value} value={d.value}>
                  {d.label}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#A6A29A]">
              {dict.discover.minRating}
            </span>
            <select
              value={minRating}
              onChange={(e) => pushFilter({ minRating: e.target.value })}
              className="h-11 rounded-lg border border-white/10 bg-[#181820] px-3 text-xs text-[#F5F2EB]"
            >
              <option value="">{dict.discover.anyScore}</option>
              <option value="6">{dict.discover.ratingOptions.r6}</option>
              <option value="7">{dict.discover.ratingOptions.r7}</option>
              <option value="7.5">{dict.discover.ratingOptions.r75}</option>
              <option value="8">{dict.discover.ratingOptions.r8}</option>
            </select>
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#A6A29A]">
              {dict.discover.language}
            </span>
            <select
              value={language}
              onChange={(e) => pushFilter({ language: e.target.value })}
              className="h-11 rounded-lg border border-white/10 bg-[#181820] px-3 text-xs text-[#F5F2EB]"
            >
              {ORIGINAL_LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {locale === 'id' ? lang.idLabel : lang.label}
                </option>
              ))}
            </select>
          </label>

          <label className="col-span-2 flex flex-col gap-1 sm:col-span-1">
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#A6A29A]">
              {dict.discover.platform} ({region})
            </span>
            <select
              value={provider}
              onChange={(e) => pushFilter({ provider: e.target.value })}
              className="h-11 rounded-lg border border-white/10 bg-[#181820] px-3 text-xs text-[#F5F2EB]"
            >
              <option value="">{dict.discover.allPlatforms}</option>
              {STREAMING_PROVIDERS.map((p) => (
                <option key={p.id} value={String(p.id)}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {/* Multi-Select Genre Chips */}
      <div className="border-t border-white/[0.08] pt-4">
        <p className="mb-2.5 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-[#A6A29A]">
          <SlidersHorizontal className="h-3 w-3 text-[#E5A93C]" aria-hidden="true" />
          <span>{dict.discover.genresLabel}</span>
        </p>
        <div className="flex flex-wrap gap-2">
          {genresList.map((genre) => {
            const active = selectedGenres.includes(genre.id);
            return (
              <button
                key={genre.id}
                type="button"
                aria-pressed={active}
                onClick={() => toggleGenre(genre.id)}
                className={`min-h-11 rounded-md px-3.5 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-[#E5A93C] font-bold text-[#09090B]'
                    : 'border border-white/10 bg-white/[0.03] text-[#A6A29A] hover:border-white/25 hover:text-[#F5F2EB]'
                }`}
              >
                {locale === 'id' ? genre.idName : genre.name}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
