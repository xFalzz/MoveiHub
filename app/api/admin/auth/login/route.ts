import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import {
  ADMIN_SESSION_COOKIE,
  checkAdminLoginRateLimit,
  isAdminPasscodeConfigured,
  isAllowedAdminEmail,
  resetAdminLoginRateLimit,
  signAdminSession,
  verifyAdminPasscode,
} from '@/lib/admin/auth';

const LoginSchema = z.object({
  email: z.string().trim().email().max(160),
  passcode: z.string().min(6).max(200),
});

export async function POST(request: NextRequest) {
  if (!isAdminPasscodeConfigured()) {
    return NextResponse.json(
      {
        error:
          'Admin passcode is not configured on the server yet. Add ADMIN_PASSCODE in Environment Variables.',
      },
      { status: 503 }
    );
  }

  const clientIp =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip') ||
    'local';

  const rate = checkAdminLoginRateLimit(clientIp);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: 'Too many login attempts. Please wait before trying again.' },
      { status: 429, headers: { 'Retry-After': String(rate.retryAfterSec) } }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Malformed JSON body.' }, { status: 400 });
  }

  const parsed = LoginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid credentials.' }, { status: 400 });
  }

  const email = parsed.data.email.toLowerCase();
  const emailValid = isAllowedAdminEmail(email);
  const passcodeValid = verifyAdminPasscode(parsed.data.passcode);

  if (!emailValid || !passcodeValid) {
    return NextResponse.json(
      { error: 'Invalid admin email or passcode.' },
      { status: 401 }
    );
  }

  resetAdminLoginRateLimit(clientIp);
  const token = signAdminSession(email);

  const response = NextResponse.json({ ok: true, email }, { status: 200 });
  response.cookies.set(ADMIN_SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 12 * 60 * 60,
  });
  return response;
}
