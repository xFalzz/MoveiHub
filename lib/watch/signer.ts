import 'server-only';
import crypto from 'crypto';
import { getServerEnv } from '@/lib/env';

const DEFAULT_TOKEN_TTL_SEC = 15 * 60; // 15 minutes

function resolveSigningSecret(): string {
  const { streamSigningSecret } = getServerEnv();
  if (streamSigningSecret) return streamSigningSecret;
  // Ephemeral process secret fallback when STREAM_SIGNING_SECRET is not yet provisioned
  return crypto.createHash('sha256').update(process.env.VERCEL_URL || 'moveihub-local-dev').digest('hex');
}

export interface SignedPlaybackToken {
  token: string;
  expiresAt: number;
}

export function createPlaybackToken(params: {
  slug: string;
  countryCode: string;
  ttlSec?: number;
}): SignedPlaybackToken {
  const ttl = params.ttlSec ?? DEFAULT_TOKEN_TTL_SEC;
  const expiresAt = Math.floor(Date.now() / 1000) + ttl;
  const payload = `${params.slug}:${params.countryCode}:${expiresAt}`;
  const sig = crypto
    .createHmac('sha256', resolveSigningSecret())
    .update(payload)
    .digest('base64url');
  return {
    token: `${expiresAt}.${sig}`,
    expiresAt,
  };
}

export function verifyPlaybackToken(slug: string, countryCode: string, token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [expRaw, providedSig] = parts;
  const exp = Number(expRaw);
  if (!Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) return false;

  const expectedSig = crypto
    .createHmac('sha256', resolveSigningSecret())
    .update(`${slug}:${countryCode}:${exp}`)
    .digest('base64url');

  const a = Buffer.from(providedSig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

/**
 * Signs a Bunny Stream / Pull Zone HLS playlist URL when BUNNY_STREAM_CDN_HOST
 * and BUNNY_STREAM_TOKEN_KEY are configured in server environment variables.
 * Uses Bunny Directory Path-Based Token Auth V2 (`/bcdn_token=...&expires=...&token_path=...`)
 * so child HLS segments (.ts / .m4s / quality playlists) inherit authorization cleanly.
 */
export function buildSignedBunnyHlsUrl(hlsPath: string, ttlSec = DEFAULT_TOKEN_TTL_SEC): string | null {
  const { bunnyCdnHost, bunnyTokenKey } = getServerEnv();
  if (!bunnyCdnHost) return null;

  const normalizedPath = hlsPath.startsWith('/') ? hlsPath : `/${hlsPath}`;
  const host = bunnyCdnHost.replace(/^https?:\/\//, '').replace(/\/$/, '');

  if (!bunnyTokenKey) {
    return `https://${host}${normalizedPath}`;
  }

  // Extract directory prefix for HLS (e.g. "/548789ea-.../playlist.m3u8" -> "/548789ea-.../")
  const lastSlash = normalizedPath.lastIndexOf('/');
  const tokenPath = lastSlash > 0 ? normalizedPath.slice(0, lastSlash + 1) : '/';
  const expires = Math.floor(Date.now() / 1000) + ttlSec;

  // Bunny CDN Token Authentication V2 hash base: securityKey + tokenPath + expires + sorted query params
  const hashableBase = `${bunnyTokenKey}${tokenPath}${expires}token_path=${tokenPath}`;
  const tokenHash = crypto
    .createHash('sha256')
    .update(hashableBase)
    .digest('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

  return `https://${host}/bcdn_token=${tokenHash}&expires=${expires}&token_path=${encodeURIComponent(tokenPath)}${normalizedPath}`;
}

export function buildCloudflareStreamHlsUrl(videoUid: string): string | null {
  const { cloudflareStreamDomain } = getServerEnv();
  if (!cloudflareStreamDomain || !videoUid) return null;
  const host = cloudflareStreamDomain.replace(/^https?:\/\//, '').replace(/\/$/, '');
  return `https://${host}/${videoUid}/manifest/video.m3u8`;
}
