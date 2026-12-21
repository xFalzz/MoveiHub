'use client';

import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { useMoveiBot } from '@/features/ai-agents/MoveiBotContext';
import { ConciergeMark } from '@/components/brand/MoveiHubLogo';

const MoveiBotDrawer = dynamic(() => import('@/features/ai-agents/MoveiBotDrawer'), {
  ssr: false,
});

export function MoveiBotLauncher() {
  const pathname = usePathname();
  const { isOpen, openBot } = useMoveiBot();

  if (pathname === '/ai') return null;

  return (
    <>
      {!isOpen && (
        <button
          type="button"
          onClick={() => openBot()}
          aria-label="Open MoveiBot Cinema Concierge"
          className="fixed bottom-4 right-4 z-[70] inline-flex h-12 w-12 items-center justify-center gap-2 rounded-full bg-[#E5A93C] text-xs font-bold text-[#09090B] shadow-2xl transition-all hover:scale-[1.04] hover:bg-[#F2BE5C] sm:bottom-6 sm:right-6 sm:w-auto sm:px-5"
        >
          <ConciergeMark className="h-4 w-4 shrink-0" />
          <span className="hidden sm:inline">MoveiBot</span>
        </button>
      )}

      {isOpen && <MoveiBotDrawer />}
    </>
  );
}
