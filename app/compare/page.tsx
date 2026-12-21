import type { Metadata } from 'next';
import { getMovieDetails, getTvDetails, pickBestTrailerKey } from '@/lib/tmdb/client';
import { getGenreLabel } from '@/lib/tmdb/constants';
import { getYear } from '@/lib/tmdb/images';
import { getRequestPreferences } from '@/lib/i18n/server';
import { getDictionary, type Locale } from '@/lib/i18n/dictionaries';
import type { CompareTitleData } from '@/app/api/tmdb/compare/route';
import { CompareStudio } from '@/features/compare/CompareStudio';

export const metadata: Metadata = {
  title: 'Compare Studio | Side-by-Side Cinema Intelligence',
  description:
    'Compare any two movies or TV series head-to-head across TMDB audience scores, runtime, box office return, genres, creative credits, and regional legal streaming.',
  alternates: { canonical: '/compare' },
};

function parseSlot(
  raw: string | undefined,
  fallback: { type: 'movie' | 'tv'; id: number }
): { type: 'movie' | 'tv'; id: number } {
  if (!raw) return fallback;
  const [typePart, idPart] = raw.split(':');
  const parsedId = Number(idPart);
  if ((typePart === 'movie' || typePart === 'tv') && Number.isInteger(parsedId) && parsedId > 0) {
    return { type: typePart, id: parsedId };
  }
  return fallback;
}

async function fetchCompareSlot(
  slot: { type: 'movie' | 'tv'; id: number },
  region: string,
  locale: Locale
): Promise<CompareTitleData | null> {
  if (slot.type === 'tv') {
    const show = await getTvDetails(slot.id, locale);
    if (!show) return null;
    const country = show['watch/providers']?.results?.[region];
    return {
      id: show.id,
      mediaType: 'tv',
      title: show.name || show.title || 'Untitled',
      tagline: show.tagline || '',
      year: getYear(show.first_air_date),
      posterPath: show.poster_path,
      backdropPath: show.backdrop_path,
      rating: Number((show.vote_average ?? 0).toFixed(1)),
      voteCount: show.vote_count ?? 0,
      runtimeMinutes: show.episode_run_time?.[0] ?? null,
      seasons: show.number_of_seasons,
      episodes: show.number_of_episodes,
      budget: 0,
      revenue: 0,
      roiMultiple: null,
      status: show.status,
      genres: (show.genres ?? []).map((g) => getGenreLabel(g.id, locale) || g.name),
      creators: (show.created_by ?? []).map((c) => c.name),
      topCast: (show.credits?.cast ?? []).slice(0, 4).map((c) => c.name),
      streamProviders: (country?.flatrate ?? []).map((p) => p.provider_name),
      rentProviders: (country?.rent ?? []).map((p) => p.provider_name),
      trailerKey: pickBestTrailerKey(show.videos?.results),
    };
  }

  const movie = await getMovieDetails(slot.id, locale);
  if (!movie) return null;
  const country = movie['watch/providers']?.results?.[region];
  const roi =
    movie.budget > 0 && movie.revenue > 0
      ? Number((movie.revenue / movie.budget).toFixed(2))
      : null;

  return {
    id: movie.id,
    mediaType: 'movie',
    title: movie.title || movie.name || 'Untitled',
    tagline: movie.tagline || '',
    year: getYear(movie.release_date),
    posterPath: movie.poster_path,
    backdropPath: movie.backdrop_path,
    rating: Number((movie.vote_average ?? 0).toFixed(1)),
    voteCount: movie.vote_count ?? 0,
    runtimeMinutes: movie.runtime,
    seasons: null,
    episodes: null,
    budget: movie.budget,
    revenue: movie.revenue,
    roiMultiple: roi,
    status: movie.status,
    genres: (movie.genres ?? []).map((g) => getGenreLabel(g.id, locale) || g.name),
    creators: (movie.credits?.crew ?? [])
      .filter((c) => c.job === 'Director')
      .map((c) => c.name),
    topCast: (movie.credits?.cast ?? []).slice(0, 4).map((c) => c.name),
    streamProviders: (country?.flatrate ?? []).map((p) => p.provider_name),
    rentProviders: (country?.rent ?? []).map((p) => p.provider_name),
    trailerKey: pickBestTrailerKey(movie.videos?.results),
  };
}

export default async function ComparePage({
  searchParams,
}: {
  searchParams: Promise<{ a?: string; b?: string }>;
}) {
  const [sp, { locale, region }] = await Promise.all([searchParams, getRequestPreferences()]);
  const dict = getDictionary(locale);
  const slotA = parseSlot(sp.a, { type: 'movie', id: 157336 });
  const slotB = parseSlot(sp.b, { type: 'movie', id: 27205 });

  const [initialLeft, initialRight] = await Promise.all([
    fetchCompareSlot(slotA, region, locale),
    fetchCompareSlot(slotB, region, locale),
  ]);

  return (
    <div className="min-h-screen bg-[#070709] pt-28 pb-16">
      <div className="mx-auto max-w-[1440px] space-y-8 px-4 sm:px-6 lg:px-10">
        <header className="max-w-3xl border-b border-white/[0.08] pb-7">
          <h1 className="text-3xl font-extrabold tracking-tight text-[#F5F2EB] sm:text-5xl">
            {dict.compare.title}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#A6A29A] sm:text-base">
            {dict.compare.subtitle}
          </p>
        </header>

        <CompareStudio initialLeft={initialLeft} initialRight={initialRight} />
      </div>
    </div>
  );
}
