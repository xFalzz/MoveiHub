import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { getAdminSession } from '@/lib/admin/auth';
import { getPrismaClient } from '@/lib/db/prisma';

const PatchSchema = z.object({
  status: z.enum(['DRAFT', 'PUBLISHED', 'TAKEDOWN']).optional(),
  featured: z.boolean().optional(),
});

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  const prisma = getPrismaClient();
  if (!prisma) {
    return NextResponse.json({ error: 'Database is not configured.' }, { status: 503 });
  }

  const { id } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Malformed JSON body.' }, { status: 400 });
  }

  const parsed = PatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid update payload.' }, { status: 422 });
  }

  const updated = await prisma.screeningAsset.update({
    where: { id },
    data: {
      ...(parsed.data.status ? { status: parsed.data.status } : {}),
      ...(typeof parsed.data.featured === 'boolean' ? { featured: parsed.data.featured } : {}),
    },
    include: { license: true, subtitleTracks: true },
  });

  revalidatePath('/');
  revalidatePath('/watch');
  revalidatePath(`/watch/${updated.slug}`);

  return NextResponse.json({ ok: true, asset: updated });
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  const prisma = getPrismaClient();
  if (!prisma) {
    return NextResponse.json({ error: 'Database is not configured.' }, { status: 503 });
  }

  const { id } = await context.params;
  const deleted = await prisma.screeningAsset.delete({
    where: { id },
    select: { id: true, slug: true },
  });

  revalidatePath('/');
  revalidatePath('/watch');
  revalidatePath(`/watch/${deleted.slug}`);

  return NextResponse.json({ ok: true, deletedId: deleted.id });
}
