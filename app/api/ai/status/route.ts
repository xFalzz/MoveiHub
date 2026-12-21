import { NextResponse } from 'next/server';
import { isConciergeAvailable } from '@/lib/ai/provider';

/**
 * Public availability check only.
 * Intentionally reveals zero model IDs, AI vendors, or infrastructure metadata.
 */
export async function GET() {
  return NextResponse.json(
    { available: isConciergeAvailable() },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}
