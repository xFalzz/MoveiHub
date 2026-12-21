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
          className="fixed bottom-6 right-6 z-[70] hidden h-12 items-center justify-center gap-2 rounded-full bg-[#E5A93C] px-5 text-xs font-bold text-[#09090B] shadow-2xl transition-all hover:scale-[1.04] hover:bg-[#F2BE5C] md:inline-flex"
        >
          <ConciergeMark className="h-4 w-4 shrink-0" />
          <span>MoveiBot</span>
        </button>
      )}

      {isOpen && <MoveiBotDrawer />}
    </>
  );
}
