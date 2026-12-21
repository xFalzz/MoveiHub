import { NextRequest, NextResponse } from 'next/server';
import {
  convertToModelMessages,
  createUIMessageStream,
  createUIMessageStreamResponse,
  isStepCount,
  streamText,
  toUIMessageStream,
  type UIMessage,
} from 'ai';
import { z } from 'zod';
import { resolveConciergeModelChain } from '@/lib/ai/provider';
import { checkAiRateLimit } from '@/lib/ai/rateLimit';
import {
  buildHardenedConciergePrompt,
  evaluateInputGuardrails,
} from '@/lib/ai/guardrails';
import { createMoveiBotTools } from '@/lib/ai/tools';

export const maxDuration = 30;
const MAX_PAYLOAD_BYTES = 24 * 1024; // 24 KB strict body ceiling

const ConciergeBodySchema = z.object({
  messages: z.array(z.unknown()).min(1).max(20),
  region: z
    .string()
    .regex(/^[A-Z]{2}$/)
    .optional()
    .default('ID'),
  locale: z.enum(['en', 'id']).optional().default('en'),
  activeTitle: z
    .object({
      id: z.number().int().positive(),
      mediaType: z.enum(['movie', 'tv']),
      title: z.string().max(160),
      year: z.string().max(10).optional(),
    })
    .nullable()
    .optional(),
});

function extractLatestUserText(messages: UIMessage[]): string {
  for (let i = messages.length - 1; i >= 0; i--) {
    const msg = messages[i];
    if (msg.role !== 'user') continue;
    if (Array.isArray(msg.parts)) {
      return msg.parts
        .filter((p): p is { type: 'text'; text: string } => p.type === 'text' && typeof p.text === 'string')
        .map((p) => p.text)
        .join(' ');
    }
  }
  return '';
}

function createStaticTextStreamResponse(text: string): Response {
  const stream = createUIMessageStream({
    execute: ({ writer }) => {
      const id = `guard-${Date.now()}`;
      writer.write({ type: 'text-start', id });
      writer.write({ type: 'text-delta', id, delta: text });
      writer.write({ type: 'text-end', id });
    },
  });
  return createUIMessageStreamResponse({ stream });
}

function isOriginAllowed(request: NextRequest): boolean {
  if (process.env.NODE_ENV !== 'production') return true;
  const origin = request.headers.get('origin');
  const host = request.headers.get('host');
  if (!origin || !host) return true;
  try {
    const parsedOrigin = new URL(origin);
    return parsedOrigin.host === host;
  } catch {
    return false;
  }
}

export async function POST(request: NextRequest) {
  if (!isOriginAllowed(request)) {
    return NextResponse.json({ error: 'Forbidden request origin.' }, { status: 403 });
  }

  const contentLength = Number(request.headers.get('content-length') || 0);
  if (contentLength > MAX_PAYLOAD_BYTES) {
    return NextResponse.json({ error: 'Request payload too large.' }, { status: 413 });
  }

  const clientIp =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip') ||
    'local';

  const limit = checkAiRateLimit(clientIp);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: 'Too many requests. Please pause briefly before sending another question.' },
      {
        status: 429,
        headers: { 'Retry-After': String(limit.retryAfterSec) },
      }
    );
  }

  let rawTextBody = '';
  try {
    rawTextBody = await request.text();
  } catch {
    return NextResponse.json({ error: 'Invalid request stream.' }, { status: 400 });
  }

  if (Buffer.byteLength(rawTextBody, 'utf8') > MAX_PAYLOAD_BYTES) {
    return NextResponse.json({ error: 'Request payload too large.' }, { status: 413 });
  }

  let rawBody: unknown;
  try {
    rawBody = JSON.parse(rawTextBody);
  } catch {
    return NextResponse.json({ error: 'Malformed JSON body.' }, { status: 400 });
  }

  const parsed = ConciergeBodySchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid conversation payload.' }, { status: 400 });
  }

  const { region, locale, activeTitle } = parsed.data;
  const uiMessages = parsed.data.messages.slice(-12) as UIMessage[];
  const latestText = extractLatestUserText(uiMessages);

  // Layer 1 & 2 Guardrails: Block injections, engine probes, piracy, and oversized inputs before hitting any model
  const verdict = evaluateInputGuardrails(latestText, locale);
  if (!verdict.allowed) {
    return createStaticTextStreamResponse(verdict.refusal);
  }

  const modelChain = resolveConciergeModelChain();
  if (modelChain.length === 0) {
    return createStaticTextStreamResponse(
      locale === 'id'
        ? 'MoveiBot sedang dalam mode pemeliharaan singkat. Silakan gunakan Discover Studio atau Compare Studio sementara waktu.'
        : 'MoveiBot is temporarily undergoing maintenance. Please explore Discover Studio or Compare Studio in the meantime.'
    );
  }

  const systemPrompt = buildHardenedConciergePrompt({ locale, region, activeTitle });
  const tools = createMoveiBotTools(region);
  const modelMessages = await convertToModelMessages(uiMessages);

  // True runtime multi-model failover inside UIMessageStream:
  // If a candidate errors before emitting content (e.g. 400/429/503), transparently advance to the next model.
  const stream = createUIMessageStream({
    execute: async ({ writer }) => {
      for (let i = 0; i < modelChain.length; i++) {
        const model = modelChain[i];
        let emittedContent = false;
        let failedBeforeOutput = false;

        try {
          const result = streamText({
            model,
            system: systemPrompt,
            messages: modelMessages,
            temperature: 0.55,
            stopWhen: isStepCount(5),
            tools,
          });

          const uiStream = toUIMessageStream({ stream: result.stream });
          const reader = uiStream.getReader();

          try {
            while (true) {
              const { done, value } = await reader.read();
              if (done) break;

              if (value.type === 'error') {
                console.error(
                  `[MoveiBot] Candidate ${i + 1}/${modelChain.length} stream error:`,
                  value.errorText
                );
                if (!emittedContent) {
                  failedBeforeOutput = true;
                  break;
                }
                writer.write(value);
                return;
              }

              // Delay forwarding outer 'start' so failed candidates never pollute the stream
              if (value.type === 'start' || value.type === 'finish') {
                continue;
              }

              emittedContent = true;
              writer.write(value);
            }
          } finally {
            reader.releaseLock();
          }

          if (!failedBeforeOutput && emittedContent) {
            return;
          }
        } catch (error) {
          console.error(`[MoveiBot] Candidate ${i + 1}/${modelChain.length} threw:`, error);
          if (emittedContent) return;
        }
      }

      const fallbackMsg =
        locale === 'id'
          ? 'MoveiBot sedang menerima trafik tinggi. Mohon coba kembali beberapa saat lagi, atau gunakan Discover Studio untuk menyaring katalog secara langsung.'
          : 'MoveiBot is experiencing high demand right now. Please try again shortly, or explore Discover Studio for immediate filtering.';
      const id = `fallback-${Date.now()}`;
      writer.write({ type: 'text-start', id });
      writer.write({ type: 'text-delta', id, delta: fallbackMsg });
      writer.write({ type: 'text-end', id });
    },
  });

  return createUIMessageStreamResponse({ stream });
}
