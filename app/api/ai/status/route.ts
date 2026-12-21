import { NextResponse } from 'next/server';
import { resolveConciergeModel } from '@/lib/ai/provider';

export async function GET() {
  const resolved = resolveConciergeModel();
  if (!resolved) {
    return NextResponse.json({
      configured: false,
      provider: null,
      modelId: null,
    });
  }

  return NextResponse.json({
    configured: true,
    provider: resolved.provider,
    modelId: resolved.modelId,
  });
}
