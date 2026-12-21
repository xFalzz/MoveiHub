import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getPublishedScreeningFilmBySlug } from '@/lib/watch/catalog-db';
import {
  buildCloudflareStreamHlsUrl,
  buildSignedBunnyHlsUrl,
  createPlaybackToken,
} from '@/lib/watch/signer';

const AuthorizeQuerySchema = z.object({
  slug: z
    .string()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9-]+$/),
});

export async function GET(request: NextRequest) {
  const parsed = AuthorizeQuerySchema.safeParse({
    slug: request.nextUrl.searchParams.get('slug') ?? '',
  });

  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid screening identifier.' }, { status: 400 });
  }

  const film = await getPublishedScreeningFilmBySlug(parsed.data.slug);
  if (!film) {
    return NextResponse.json({ error: 'Screening title not found.' }, { status: 404 });
  }

  // Country resolved strictly server-side from edge geolocation header (fallback ID)
  const countryCode = (
    request.headers.get('x-vercel-ip-country') ||
    request.headers.get('cf-ipcountry') ||
    'ID'
  )
    .toUpperCase()
    .slice(0, 2);

  // Enforce territory license window if restricted
  const allowed = film.allowedTerritories ?? ['GLOBAL'];
  if (!allowed.includes('GLOBAL') && !allowed.includes(countryCode)) {
    return NextResponse.json(
      { error: 'This screening is not licensed in your current territory.' },
      { status: 403 }
    );
  }

  // Hard license gate: non-commercial CC BY-NC-SA works are strictly free-tier only
  const accessTier = film.isCommercialAllowed === false ? 'FREE' : (film.accessTier ?? 'FREE');

  // Resolve optimal Zero-Ad Native Stream URL (Priority: Bunny/CF HLS -> Direct Verified MP4)
  let hlsUrl: string | null = null;
  if (film.hlsPath) {
    hlsUrl = buildSignedBunnyHlsUrl(film.hlsPath);
  } else if (film.cloudflareUid) {
    hlsUrl = buildCloudflareStreamHlsUrl(film.cloudflareUid);
  }

  const directMp4Url = film.directMp4Url ?? null;
  const zeroAdNative = Boolean(hlsUrl || directMp4Url);
  const { token, expiresAt } = createPlaybackToken({
    slug: film.slug,
    countryCode,
  });

  return NextResponse.json(
    {
      slug: film.slug,
      countryCode,
      accessTier,
      isCommercialAllowed: film.isCommercialAllowed !== false,
      zeroAdNative,
      hlsUrl,
      directMp4Url,
      fallbackYoutubeId: film.youtubeId ?? null,
      archiveUrl: film.archiveUrl ?? null,
      subtitles: film.subtitles ?? [],
      token,
      expiresAt,
    },
    {
      headers: {
        'Cache-Control': 'private, no-store, max-age=0',
      },
    }
  );
}
