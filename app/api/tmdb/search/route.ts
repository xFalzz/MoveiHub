import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { searchMulti } from '@/lib/tmdb/client';

const SearchQuerySchema = z.object({
  q: z.string().trim().min(1).max(120),
  page: z.coerce.number().int().min(1).max(20).optional().default(1),
});

export async function GET(request: NextRequest) {
  const parsed = SearchQuerySchema.safeParse({
    q: request.nextUrl.searchParams.get('q') ?? '',
    page: request.nextUrl.searchParams.get('page') ?? '1',
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Please provide a valid search query (1-120 characters).' },
      { status: 400 }
    );
  }

  const data = await searchMulti(parsed.data.q, parsed.data.page);

  const items = data.results.slice(0, 10).map((item) => ({
    id: item.id,
    mediaType: item.media_type ?? 'movie',
    title: item.title || item.name || 'Untitled',
    posterPath: item.poster_path || item.profile_path || null,
    releaseDate: item.release_date || item.first_air_date || '',
    voteAverage: item.vote_average ?? 0,
    knownForDepartment: item.known_for_department || null,
  }));

  return NextResponse.json(
    { results: items, totalResults: data.total_results },
    {
      headers: {
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
      },
    }
  );
}
