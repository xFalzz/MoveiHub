import 'server-only';
import type { LanguageModel } from 'ai';
import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { createOpenAI } from '@ai-sdk/openai';
import { getServerEnv } from '@/lib/env';

export interface ResolvedAiModel {
  provider: 'gemini' | 'openai';
  modelId: string;
  model: LanguageModel;
}

/**
 * Resolves the primary MoveiBot LLM provider.
 * Prefers Google Gemini when GOOGLE_GENERATIVE_AI_API_KEY / GEMINI_API_KEY is configured,
 * and falls back seamlessly to OpenAI if only OPENAI_API_KEY is present.
 */
export function resolveConciergeModel(): ResolvedAiModel | null {
  const { geminiApiKey, openaiApiKey } = getServerEnv();

  if (geminiApiKey) {
    const google = createGoogleGenerativeAI({ apiKey: geminiApiKey });
    const modelId = 'gemini-2.5-flash';
    return {
      provider: 'gemini',
      modelId,
      model: google(modelId),
    };
  }

  if (openaiApiKey) {
    const openai = createOpenAI({ apiKey: openaiApiKey });
    const modelId = 'gpt-4o-mini';
    return {
      provider: 'openai',
      modelId,
      model: openai(modelId),
    };
  }

  return null;
}
