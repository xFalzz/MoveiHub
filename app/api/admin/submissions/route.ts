import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getAdminSession } from '@/lib/admin/auth';
import { getPrismaClient } from '@/lib/db/prisma';

const UpdateSubmissionSchema = z.object({
  id: z.string().min(4),
  reviewStatus: z.enum(['PENDING', 'UNDER_REVIEW', 'APPROVED', 'REJECTED']),
  reviewerNotes: z.string().max(1000).optional(),
});

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  const prisma = getPrismaClient();
  if (!prisma) {
    return NextResponse.json({ error: 'Database is not configured.' }, { status: 503 });
  }

  const submissions = await prisma.creatorSubmission.findMany({
    orderBy: [{ createdAt: 'desc' }],
    take: 100,
  });

  return NextResponse.json({ submissions });
}

export async function PATCH(request: NextRequest) {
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

  const parsed = UpdateSubmissionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid submission update payload.' }, { status: 422 });
  }

  const updated = await prisma.creatorSubmission.update({
    where: { id: parsed.data.id },
    data: {
      reviewStatus: parsed.data.reviewStatus,
      reviewerNotes: parsed.data.reviewerNotes ?? null,
    },
  });

  return NextResponse.json({ ok: true, submission: updated });
}
