'use client';

import { useState } from 'react';
import { AlertCircle, KeyRound, Loader2, Lock, Mail } from 'lucide-react';
import { MoveiHubWordmark } from '@/components/brand/MoveiHubLogo';

export function AdminLoginForm({
  passcodeConfigured,
  allowedEmails,
}: {
  passcodeConfigured: boolean;
  allowedEmails: string[];
}) {
  const [email, setEmail] = useState(allowedEmails[0] ?? '');
  const [passcode, setPasscode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/admin/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, passcode }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error || 'Authentication failed.');
        setLoading(false);
        return;
      }
      window.location.reload();
    } catch {
      setError('Network error while signing in.');
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#070709] px-4 pt-24 pb-16">
      <div className="w-full max-w-md space-y-6 rounded-2xl bg-[#101015] p-8 hairline-gold shadow-2xl">
        <div className="space-y-2">
          <MoveiHubWordmark />
          <p className="inline-flex items-center gap-1.5 pt-2 font-mono text-[11px] uppercase tracking-[0.2em] text-[#E5A93C]">
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Admin Studio Access</span>
          </p>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#F5F2EB]">
            Sign in to MoveiHub CMS
          </h1>
          <p className="text-xs leading-relaxed text-[#A6A29A]">
            Restricted to authorized MoveiHub administrators for catalog publishing, Bunny Stream
            HLS linking, and creator review.
          </p>
        </div>

        {!passcodeConfigured && (
          <div
            role="alert"
            className="space-y-2 rounded-xl border border-[#E5A93C]/40 bg-[#E5A93C]/10 p-4 text-xs text-[#F5F2EB]"
          >
            <p className="font-bold text-[#E5A93C]">Server Setup Required</p>
            <p className="leading-relaxed text-[#D4D0C8]">
              Add <code className="rounded bg-black/40 px-1.5 py-0.5 font-mono">ADMIN_PASSCODE</code>{' '}
              (minimum 12 characters) in Vercel Environment Variables and redeploy to activate Admin
              Studio login.
            </p>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-[#D9465F]/40 bg-[#D9465F]/10 p-3.5 text-xs text-[#F5F2EB]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#D9465F]" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="admin-email" className="block text-xs font-semibold text-[#F5F2EB]">
              Authorized Admin Email
            </label>
            <div className="relative mt-1.5">
              <Mail
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9A968E]"
                aria-hidden="true"
              />
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@email.com"
                className="h-11 w-full rounded-md border border-white/15 bg-[#070709] pl-10 pr-3.5 text-sm text-[#F5F2EB] placeholder-[#9A968E] focus:border-[#E5A93C] focus:outline-none"
              />
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {allowedEmails.map((allowed) => (
                <button
                  key={allowed}
                  type="button"
                  onClick={() => setEmail(allowed)}
                  className={`rounded px-2 py-1 font-mono text-[10px] transition-colors ${
                    email.toLowerCase() === allowed
                      ? 'bg-[#E5A93C]/20 text-[#E5A93C]'
                      : 'bg-white/[0.04] text-[#A6A29A] hover:text-[#F5F2EB]'
                  }`}
                >
                  {allowed}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="admin-passcode" className="block text-xs font-semibold text-[#F5F2EB]">
              Admin Passcode
            </label>
            <div className="relative mt-1.5">
              <KeyRound
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9A968E]"
                aria-hidden="true"
              />
              <input
                id="admin-passcode"
                type="password"
                required
                autoComplete="current-password"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="Enter ADMIN_PASSCODE"
                className="h-11 w-full rounded-md border border-white/15 bg-[#070709] pl-10 pr-3.5 text-sm text-[#F5F2EB] placeholder-[#9A968E] focus:border-[#E5A93C] focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !passcodeConfigured}
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-md bg-[#E5A93C] px-5 text-sm font-bold text-[#09090B] transition-colors hover:bg-[#F2BE5C] disabled:opacity-50"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            <span>{loading ? 'Verifying session...' : 'Unlock Admin Studio'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
