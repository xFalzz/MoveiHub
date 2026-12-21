import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { getAdminSession } from '@/lib/admin/auth';
import { getPrismaClient } from '@/lib/db/prisma';

const SubtitleInputSchema = z.object({
  langCode: z.string().trim().min(2).max(10),
  label: z.string().trim().min(2).max(60),
  vttUrl: z
    .string()
    .trim()
    .url()
    .refine((u) => u.startsWith('https://'), 'Subtitle URL must use HTTPS'),
});

const UpsertAssetSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9-]+$/, 'Slug must be lowercase letters, numbers, and hyphens only.'),
  tmdbId: z.coerce.number().int().positive(),
  title: z.string().trim().min(1).max(160),
  releaseYear: z.coerce.number().int().min(1900).max(2035),
  runtimeMinutes: z.coerce.number().int().min(1).max(400),
  director: z.string().trim().min(1).max(140),
  strand: z.enum([
    'indonesian',
    'scifi',
    'modern_horror',
    'festival',
    'animation',
    'classics',
    'documentary',
    'vintage_animation',
  ]),
  countryEn: z.string().trim().min(2).max(80).default('International'),
  countryId: z.string().trim().min(2).max(80).default('Internasional'),
  posterPath: z.string().trim().max(260).default(''),
  backdropPath: z.string().trim().max(260).default(''),
  rating: z.coerce.number().min(0).max(10).default(7.0),
  genresEn: z.array(z.string().trim().min(1).max(40)).max(6).default([]),
  genresId: z.array(z.string().trim().min(1).max(40)).max(6).default([]),
  synopsisEn: z.string().trim().max(2000).default(''),
  synopsisId: z.string().trim().max(2000).default(''),
  curatorNoteEn: z.string().trim().max(800).default(''),
  curatorNoteId: z.string().trim().max(800).default(''),
  moodTags: z.array(z.string().trim().min(1).max(24)).max(6).default([]),
  featured: z.boolean().default(false),
  bunnyVideoGuid: z.string().trim().max(120).optional().default(''),
  hlsMasterPath: z.string().trim().max(300).optional().default(''),
  directMp4Url: z.string().trim().max(600).optional().default(''),
  youtubeId: z.string().trim().max(40).optional().default(''),
  archiveUrl: z.string().trim().max(500).optional().default(''),
  accessTier: z.enum(['FREE', 'PRO', 'TVOD']).default('FREE'),
  status: z.enum(['DRAFT', 'PUBLISHED', 'TAKEDOWN']).default('PUBLISHED'),
  licenseType: z
    .enum([
      'PUBLIC_DOMAIN',
      'CC0',
      'CC_BY',
      'CC_BY_SA',
      'CC_BY_NC_SA',
      'STUDIO_FREE',
      'DIRECT_NON_EXCLUSIVE',
      'SVOD_AGGREGATOR',
    ])
    .default('DIRECT_NON_EXCLUSIVE'),
  rightsHolderName: z.string().trim().min(2).max(160),
  allowedTerritories: z.array(z.string().trim().min(2).max(10)).min(1).default(['GLOBAL']),
  subtitles: z.array(SubtitleInputSchema).max(12).default([]),
});

function normalizeHlsPath(hlsMasterPath: string, bunnyVideoGuid: string): string | null {
  const cleanGuid = bunnyVideoGuid.trim().replace(/^\/+|\/+$/g, '');
  if (cleanGuid) {
    if (cleanGuid.includes('playlist.m3u8')) {
      return cleanGuid.startsWith('/') ? cleanGuid : `/${cleanGuid}`;
    }
    return `/${cleanGuid}/playlist.m3u8`;
  }
  const cleanPath = hlsMasterPath.trim();
  if (!cleanPath) return null;
  if (cleanPath.startsWith('https://')) {
    try {
      const parsed = new URL(cleanPath);
      return parsed.pathname;
    } catch {
      return null;
    }
  }
  return cleanPath.startsWith('/') ? cleanPath : `/${cleanPath}`;
}

function normalizeYoutubeId(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const urlMatch = trimmed.match(/(?:v=|youtu\.be\/|embed\/)([A-Za-z0-9_-]{11})/);
  if (urlMatch) return urlMatch[1];
  return /^[A-Za-z0-9_-]{11}$/.test(trimmed) ? trimmed : null;
}

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  const prisma = getPrismaClient();
  if (!prisma) {
    return NextResponse.json({ error: 'Database is not configured.' }, { status: 503 });
  }

  const assets = await prisma.screeningAsset.findMany({
    include: { license: true, subtitleTracks: true },
    orderBy: [{ updatedAt: 'desc' }],
  });

  return NextResponse.json({ assets });
}

export async function POST(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  const prisma = getPrismaClient();
  if (!prisma) {
    return NextResponse.json({ error: 'Database is not configured.' }, { status: 503 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Malformed JSON body.' }, { status: 400 });
  }

  const parsed = UpsertAssetSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation failed.', fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 422 }
    );
  }

  const d = parsed.data;
  const hlsMasterPath = normalizeHlsPath(d.hlsMasterPath, d.bunnyVideoGuid);
  const directMp4Url =
    d.directMp4Url && d.directMp4Url.startsWith('https://') ? d.directMp4Url : null;
  const youtubeId = normalizeYoutubeId(d.youtubeId);
  const archiveUrl = d.archiveUrl && d.archiveUrl.startsWith('https://') ? d.archiveUrl : null;

  if (!hlsMasterPath && !directMp4Url && !youtubeId) {
    return NextResponse.json(
      {
        error:
          'Provide at least one verified playback source: Bunny Stream Video GUID / HLS path, HTTPS direct MP4 URL, or official YouTube ID.',
      },
      { status: 422 }
    );
  }

  // Hard legal invariant: CC_BY_NC_SA is strictly non-commercial FREE tier only
  const isCommercialAllowed = d.licenseType !== 'CC_BY_NC_SA';
  const enforcedTier = isCommercialAllowed ? d.accessTier : 'FREE';

  const asset = await prisma.screeningAsset.upsert({
    where: { slug: d.slug },
    create: {
      slug: d.slug,
      tmdbId: d.tmdbId,
      title: d.title,
      releaseYear: d.releaseYear,
      runtimeSec: d.runtimeMinutes * 60,
      director: d.director,
      strand: d.strand,
      countryEn: d.countryEn,
      countryId: d.countryId,
      posterPath: d.posterPath,
      backdropPath: d.backdropPath,
      rating: d.rating,
      genresEn: d.genresEn,
      genresId: d.genresId.length > 0 ? d.genresId : d.genresEn,
      synopsisEn: d.synopsisEn,
      synopsisId: d.synopsisId || d.synopsisEn,
      curatorNoteEn: d.curatorNoteEn,
      curatorNoteId: d.curatorNoteId || d.curatorNoteEn,
      moodTags: d.moodTags,
      featured: d.featured,
      hlsMasterPath,
      directMp4Url,
      youtubeId,
      archiveUrl,
      providerAssetId: d.bunnyVideoGuid || null,
      accessTier: enforcedTier,
      status: d.status,
      license: {
        create: {
          licenseType: d.licenseType,
          isCommercialAllowed,
          rightsHolderName: d.rightsHolderName,
          allowedTerritories: d.allowedTerritories,
          verifiedBy: session.email,
        },
      },
      subtitleTracks: {
        create: d.subtitles.map((sub, idx) => ({
          langCode: sub.langCode,
          label: sub.label,
          vttUrl: sub.vttUrl,
          isDefault: idx === 0,
        })),
      },
    },
    update: {
      tmdbId: d.tmdbId,
      title: d.title,
      releaseYear: d.releaseYear,
      runtimeSec: d.runtimeMinutes * 60,
      director: d.director,
      strand: d.strand,
      countryEn: d.countryEn,
      countryId: d.countryId,
      posterPath: d.posterPath,
      backdropPath: d.backdropPath,
      rating: d.rating,
      genresEn: d.genresEn,
      genresId: d.genresId.length > 0 ? d.genresId : d.genresEn,
      synopsisEn: d.synopsisEn,
      synopsisId: d.synopsisId || d.synopsisEn,
      curatorNoteEn: d.curatorNoteEn,
      curatorNoteId: d.curatorNoteId || d.curatorNoteEn,
      moodTags: d.moodTags,
      featured: d.featured,
      hlsMasterPath,
      directMp4Url,
      youtubeId,
      archiveUrl,
      providerAssetId: d.bunnyVideoGuid || null,
      accessTier: enforcedTier,
      status: d.status,
      license: {
        upsert: {
          create: {
            licenseType: d.licenseType,
            isCommercialAllowed,
            rightsHolderName: d.rightsHolderName,
            allowedTerritories: d.allowedTerritories,
            verifiedBy: session.email,
          },
          update: {
            licenseType: d.licenseType,
            isCommercialAllowed,
            rightsHolderName: d.rightsHolderName,
            allowedTerritories: d.allowedTerritories,
            verifiedBy: session.email,
          },
        },
      },
      subtitleTracks: {
        deleteMany: {},
        create: d.subtitles.map((sub, idx) => ({
          langCode: sub.langCode,
          label: sub.label,
          vttUrl: sub.vttUrl,
          isDefault: idx === 0,
        })),
      },
    },
    include: { license: true, subtitleTracks: true },
  });

  revalidatePath('/');
  revalidatePath('/watch');
  revalidatePath(`/watch/${asset.slug}`);

  return NextResponse.json({ ok: true, asset }, { status: 201 });
}
