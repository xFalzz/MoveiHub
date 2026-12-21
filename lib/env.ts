import 'server-only';
import { z } from 'zod';

const ServerEnvSchema = z.object({
  TMDB_API_KEY: z.string().min(1).optional(),
  NEXT_PUBLIC_TMDB_API_KEY: z.string().min(1).optional(),
  GOOGLE_GENERATIVE_AI_API_KEY: z.string().min(1).optional(),
  GEMINI_API_KEY: z.string().min(1).optional(),
  MOVEIHUB_AI_MODEL: z.string().min(1).max(80).optional(),
  OPENAI_API_KEY: z.string().min(1).optional(),
  DATABASE_URL: z.string().min(1).optional(),
  NEXT_PUBLIC_SITE_URL: z.string().url().optional(),
});

export function getServerEnv() {
  const parsed = ServerEnvSchema.safeParse(process.env);
  const env = parsed.success ? parsed.data : {};

  return {
    tmdbApiKey: env.TMDB_API_KEY || env.NEXT_PUBLIC_TMDB_API_KEY || '',
    geminiApiKey: env.GOOGLE_GENERATIVE_AI_API_KEY || env.GEMINI_API_KEY || '',
    preferredAiModel: env.MOVEIHUB_AI_MODEL || '',
    openaiApiKey: env.OPENAI_API_KEY || '',
    databaseUrl: env.DATABASE_URL || '',
    siteUrl: env.NEXT_PUBLIC_SITE_URL || 'https://moveihub.vercel.app',
  };
}
