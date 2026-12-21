import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { z } from 'zod';
import { getPrismaClient } from '@/lib/db/prisma';

const MAX_BODY_BYTES = 16 * 1024;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX = 5;
const submissionBuckets = new Map<string, { count: number; resetAt: number }>();

const CreatorSubmissionSchema = z.object({
  creatorEmail: z.string().trim().email().max(160),
  studioName: z.string().trim().min(2).max(120),
  filmTitle: z.string().trim().min(1).max(160),
  releaseYear: z.coerce.number().int().min(1900).max(2030),
  runtimeMinutes: z.coerce.number().int().min(1).max(400),
  country: z.string().trim().min(2).max(80),
  genre: z.string().trim().min(2).max(80),
  screenerUrl: z
    .string()
    .trim()
    .url()
    .max(500)
    .refine((val) => val.startsWith('https://'), {
      message: 'Screener link must use HTTPS.',
    }),
  synopsis: z.string().trim().min(20).max(1500),
  licensePreference: z
    .enum(['DIRECT_NON_EXCLUSIVE', 'CC_BY', 'STUDIO_FREE'])
    .default('DIRECT_NON_EXCLUSIVE'),
  rightsDeclarationAccepted: z.literal(true),
});

function checkSubmissionRate(ip: string): boolean {
  const now = Date.now();
  const entry = submissionBuckets.get(ip);
  if (!entry || entry.resetAt <= now) {
    submissionBuckets.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }
  if (entry.count >= RATE_MAX) return false;
  entry.count += 1;
  return true;
}

export async function POST(request: NextRequest) {
  const clientIp =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip') ||
    'local';

  if (!checkSubmissionRate(clientIp)) {
    return NextResponse.json(
      { error: 'Too many submissions. Please wait a few minutes before submitting again.' },
      { status: 429, headers: { 'Retry-After': '600' } }
    );
  }

  let rawText = '';
  try {
    rawText = await request.text();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  if (Buffer.byteLength(rawText, 'utf8') > MAX_BODY_BYTES) {
    return NextResponse.json({ error: 'Submission payload is too large.' }, { status: 413 });
  }

  let jsonBody: unknown;
  try {
    jsonBody = JSON.parse(rawText);
  } catch {
    return NextResponse.json({ error: 'Malformed JSON payload.' }, { status: 400 });
  }

  const parsed = CreatorSubmissionSchema.safeParse(jsonBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: 'Please check all required submission fields and confirm the rights declaration.',
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 422 }
    );
  }

  const data = parsed.data;
  const referenceId = `MH-SUB-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
  const prisma = getPrismaClient();

  let persisted = false;
  if (prisma) {
    try {
      const created = await prisma.creatorSubmission.create({
        data: {
          creatorEmail: data.creatorEmail,
          studioName: data.studioName,
          filmTitle: data.filmTitle,
          releaseYear: data.releaseYear,
          runtimeMinutes: data.runtimeMinutes,
          country: data.country,
          genre: data.genre,
          screenerUrl: data.screenerUrl,
          synopsis: data.synopsis,
          licensePreference: data.licensePreference,
          rightsDeclarationAccepted: true,
        },
        select: { id: true },
      });
      persisted = Boolean(created.id);
    } catch (err) {
      console.error('[CreatorSubmission] Database persistence fallback:', err);
    }
  }

  return NextResponse.json(
    {
      ok: true,
      referenceId,
      persisted,
      status: 'RECEIVED',
    },
    { status: 201 }
  );
}
