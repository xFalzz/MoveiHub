'use client';

import { useEffect, useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePreferences } from '@/components/providers/PreferencesProvider';
import { MoveiHubMark } from '@/components/brand/MoveiHubLogo';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

const DISMISS_KEY = 'moveihub:pwa-dismiss:v1';

export function PwaInstallPrompt() {
  const { locale } = usePreferences();
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showIosHint, setShowIosHint] = useState(false);
  const [dismissed, setDismissed] = useState(true);

  useEffect(() => {
    // Register production Service Worker cleanly
    if ('serviceWorker' in navigator && process.env.NODE_ENV === 'production') {
      navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {});
    }

    // Check if already running as installed standalone PWA
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone);
    if (isStandalone) return;

    try {
      const hiddenUntil = Number(window.localStorage.getItem(DISMISS_KEY) || 0);
      if (hiddenUntil > Date.now()) return;
    } catch {
      // Ignore storage access errors
    }

    const onBeforeInstall = (event: Event) => {
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
      setDismissed(false);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);

    // Subtle iOS Safari install tip (only on iPhone/iPad Safari)
    const ua = window.navigator.userAgent;
    const isIos = /iPad|iPhone|iPod/.test(ua);
    const isSafari = /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS/.test(ua);
    if (isIos && isSafari) {
      setShowIosHint(true);
      setDismissed(false);
    }

    return () => window.removeEventListener('beforeinstallprompt', onBeforeInstall);
  }, []);

  function handleDismiss() {
    setDismissed(true);
    setDeferredPrompt(null);
    setShowIosHint(false);
    try {
      // Remember dismissal for 14 days
      window.localStorage.setItem(DISMISS_KEY, String(Date.now() + 14 * 24 * 60 * 60 * 1000));
    } catch {
      // Ignore storage quota errors
    }
  }

  async function handleInstall() {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    if (choice.outcome === 'accepted') {
      handleDismiss();
    } else {
      setDeferredPrompt(null);
      setDismissed(true);
    }
  }

  if (dismissed || (!deferredPrompt && !showIosHint)) return null;

  return (
    <aside
      aria-label={locale === 'id' ? 'Pasang Aplikasi MoveiHub' : 'Install MoveiHub App'}
      className="fixed bottom-20 left-3 right-3 z-[65] mx-auto max-w-md rounded-xl bg-[#101015]/95 p-3.5 hairline-gold shadow-2xl backdrop-blur-xl md:bottom-6 md:left-6 md:right-auto md:mx-0"
    >
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#070709] hairline">
          <MoveiHubMark className="h-6 w-6" />
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold text-[#F5F2EB]">
            {locale === 'id' ? 'Pasang Aplikasi MoveiHub' : 'Install MoveiHub App'}
          </p>
          <p className="mt-0.5 text-[11px] leading-snug text-[#A6A29A]">
            {showIosHint
              ? locale === 'id'
                ? 'Ketuk tombol Bagikan lalu pilih "Tambah ke Layar Utama".'
                : 'Tap Share in Safari, then choose "Add to Home Screen".'
              : locale === 'id'
                ? 'Akses layar penuh lebih cepat untuk Ruang Tayang & Vault.'
                : 'Instant full-screen access to Screening Room & Vault.'}
          </p>
        </div>

        {deferredPrompt ? (
          <button
            type="button"
            onClick={handleInstall}
            className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-md bg-[#E5A93C] px-3 text-xs font-bold text-[#09090B] hover:bg-[#F2BE5C]"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{locale === 'id' ? 'Pasang' : 'Install'}</span>
          </button>
        ) : (
          <Share className="h-4 w-4 shrink-0 text-[#E5A93C]" aria-hidden="true" />
        )}

        <button
          type="button"
          onClick={handleDismiss}
          aria-label={locale === 'id' ? 'Tutup' : 'Dismiss'}
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-[#9A968E] hover:bg-white/5 hover:text-[#F5F2EB]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </aside>
  );
}
