import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getMovieVideos, getTvVideos, pickBestTrailerKey } from '@/lib/tmdb/client';

const TrailerQuerySchema = z.object({
  id: z.coerce.number().int().positive(),
  type: z.enum(['movie', 'tv']).default('movie'),
});

export async function GET(request: NextRequest) {
  const parsed = TrailerQuerySchema.safeParse({
    id: request.nextUrl.searchParams.get('id'),
    type: request.nextUrl.searchParams.get('type') ?? 'movie',
  });

  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid media ID or type.' }, { status: 400 });
  }

  const videos =
    parsed.data.type === 'tv'
      ? await getTvVideos(parsed.data.id)
      : await getMovieVideos(parsed.data.id);

  const youtubeVideos = videos
    .filter((v) => v.site === 'YouTube')
    .slice(0, 8)
    .map((v) => ({
      id: v.id,
      key: v.key,
      name: v.name,
      type: v.type,
      official: v.official,
    }));

  const primaryKey = pickBestTrailerKey(videos);

  return NextResponse.json(
    { primaryKey, videos: youtubeVideos },
    {
      headers: {
        'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=7200',
      },
    }
  );
}
