import { NextRequest, NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/admin/auth';
import { getMovieDetails, searchMulti } from '@/lib/tmdb/client';
import { getYear } from '@/lib/tmdb/images';

export async function GET(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  const idParam = request.nextUrl.searchParams.get('id')?.trim();
  const queryParam = request.nextUrl.searchParams.get('q')?.trim();

  if (idParam && /^\d+$/.test(idParam)) {
    const movie = await getMovieDetails(Number(idParam));
    if (!movie) {
      return NextResponse.json({ error: 'TMDB title not found.' }, { status: 404 });
    }
    const director =
      (movie.credits?.crew ?? []).find((c) => c.job === 'Director')?.name || 'Independent';
    const year = Number.parseInt(getYear(movie.release_date) || '2024', 10) || 2024;
    const country = movie.production_countries?.[0]?.name || 'International';
    const slugBase = (movie.title || 'film')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    return NextResponse.json({
      tmdbId: movie.id,
      slug: `${slugBase}-${year}`,
      title: movie.title || movie.name || '',
      releaseYear: year,
      runtimeMinutes: movie.runtime || 15,
      director,
      countryEn: country,
      countryId: country === 'United States of America' ? 'Amerika Serikat' : country,
      posterPath: movie.poster_path || '',
      backdropPath: movie.backdrop_path || '',
      rating: Number((movie.vote_average || 7.0).toFixed(1)),
      genresEn: movie.genres.map((g) => g.name),
      synopsisEn: movie.overview || '',
    });
  }

  if (queryParam && queryParam.length >= 2) {
    const res = await searchMulti(queryParam, 1);
    const matches = res.results
      .filter((item) => item.media_type === 'movie' || Boolean(item.title))
      .slice(0, 8)
      .map((m) => ({
        id: m.id,
        title: m.title || m.name || 'Untitled',
        year: getYear(m.release_date),
        rating: Number((m.vote_average ?? 0).toFixed(1)),
        posterPath: m.poster_path,
      }));
    return NextResponse.json({ matches });
  }

  return NextResponse.json({ error: 'Provide ?id=<tmdbId> or ?q=<title>.' }, { status: 400 });
}
