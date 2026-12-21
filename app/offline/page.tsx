import type { Metadata } from 'next';
import Link from 'next/link';
import { WifiOff } from 'lucide-react';
import { MoveiHubWordmark } from '@/components/brand/MoveiHubLogo';

export const metadata: Metadata = {
  title: 'Offline | MoveiHub',
  robots: { index: false, follow: false },
};

export default function OfflinePage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#070709] px-6 text-center">
      <div className="max-w-md space-y-6 rounded-2xl bg-[#101015] p-8 hairline-gold">
        <div className="flex justify-center">
          <MoveiHubWordmark />
        </div>

        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#E5A93C]/15 text-[#E5A93C]">
          <WifiOff className="h-7 w-7" aria-hidden="true" />
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-extrabold tracking-tight text-[#F5F2EB]">
            You Are Currently Offline
          </h1>
          <p className="text-sm leading-relaxed text-[#A6A29A]">
            Reconnect to the internet to resume streaming full films, exploring global cinema
            dossiers, or chatting with MoveiBot Concierge.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center rounded-md bg-[#E5A93C] px-5 text-xs font-bold text-[#09090B] hover:bg-[#F2BE5C]"
          >
            Try Reloading Home
          </Link>
          <Link
            href="/watchlist"
            className="inline-flex min-h-11 items-center rounded-md border border-white/15 px-5 text-xs font-semibold text-[#F5F2EB] hover:border-[#E5A93C]/50 hover:text-[#E5A93C]"
          >
            Open Local Vault
          </Link>
        </div>
      </div>
    </div>
  );
}
