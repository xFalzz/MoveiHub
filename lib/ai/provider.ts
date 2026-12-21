import 'server-only';
import type { LanguageModel } from 'ai';
import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { createOpenAI } from '@ai-sdk/openai';
import { getServerEnv } from '@/lib/env';

/**
 * Resolves an ordered, high-availability Gemini-first model chain.
 * - Primary: configured MOVEIHUB_AI_MODEL or gemini-2.5-flash
 * - Secondary (high-throughput quota resilience): gemini-2.5-flash-lite
 * - Tertiary: gemini-2.0-flash
 * - Emergency failover: OpenAI gpt-4o-mini (only if configured)
 *
 * Internal model identifiers and providers are never returned to clients.
 */
const INCOMPATIBLE_MODEL_PATTERN = /(live|native-audio|tts|imagen|veo|embedding|aqa)/i;

function isTextStreamCompatibleModel(modelId: string): boolean {
  const cleaned = modelId.trim();
  return cleaned.length > 0 && !INCOMPATIBLE_MODEL_PATTERN.test(cleaned);
}

export function resolveConciergeModelChain(): LanguageModel[] {
  const { geminiApiKey, preferredAiModel, openaiApiKey } = getServerEnv();
  const chain: LanguageModel[] = [];

  if (geminiApiKey) {
    const google = createGoogleGenerativeAI({ apiKey: geminiApiKey });
    const safePreferred =
      preferredAiModel && isTextStreamCompatibleModel(preferredAiModel)
        ? [preferredAiModel.trim()]
        : [];
    const geminiCandidates = Array.from(
      new Set([
        ...safePreferred,
        'gemini-3.5-flash-lite',
        'gemini-flash-lite-latest',
        'gemini-3.5-flash',
        'gemini-flash-latest',
      ])
    );

    for (const modelId of geminiCandidates) {
      chain.push(google(modelId));
    }
  }

  if (openaiApiKey) {
    const openai = createOpenAI({ apiKey: openaiApiKey });
    chain.push(openai('gpt-4o-mini'));
  }

  return chain;
}

export function isConciergeAvailable(): boolean {
  const { geminiApiKey, openaiApiKey } = getServerEnv();
  return Boolean(geminiApiKey || openaiApiKey);
}
