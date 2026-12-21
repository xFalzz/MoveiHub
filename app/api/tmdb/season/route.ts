import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getTvSeasonDetails } from '@/lib/tmdb/client';

const SeasonQuerySchema = z.object({
  tvId: z.coerce.number().int().positive(),
  season: z.coerce.number().int().min(0).max(100),
});

export async function GET(request: NextRequest) {
  const parsed = SeasonQuerySchema.safeParse({
    tvId: request.nextUrl.searchParams.get('tvId'),
    season: request.nextUrl.searchParams.get('season'),
  });

  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid TV ID or season number.' }, { status: 400 });
  }

  const seasonData = await getTvSeasonDetails(parsed.data.tvId, parsed.data.season);

  if (!seasonData) {
    return NextResponse.json({ error: 'Season not found.' }, { status: 404 });
  }

  return NextResponse.json(seasonData, {
    headers: {
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
