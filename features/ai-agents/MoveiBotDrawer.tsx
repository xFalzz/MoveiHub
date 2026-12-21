'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { Maximize2, X } from 'lucide-react';
import { usePreferences } from '@/components/providers/PreferencesProvider';
import { useMoveiBot } from '@/features/ai-agents/MoveiBotContext';
import { MoveiBotChatCore } from '@/features/ai-agents/MoveiBotChatCore';
import { ConciergeMark } from '@/components/brand/MoveiHubLogo';

export default function MoveiBotDrawer() {
  const { dict } = usePreferences();
  const { isOpen, closeBot } = useMoveiBot();

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeBot();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, closeBot]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-[80] flex justify-end bg-black/65 backdrop-blur-sm"
          onClick={closeBot}
        >
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="MoveiBot Cinema Concierge"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.22, ease: [0.2, 0, 0, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-lg flex-col border-l border-white/10 bg-[#101015] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/[0.08] px-4 py-3.5">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-md bg-[#E5A93C] text-[#09090B]">
                  <ConciergeMark className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="text-sm font-bold text-[#F5F2EB]">MoveiBot</h2>
                  <p className="text-xs text-[#A6A29A]">{dict.ai.drawerSubtitle}</p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <Link
                  href="/ai"
                  onClick={closeBot}
                  aria-label="Open full-screen MoveiBot studio"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-md text-[#A6A29A] transition-colors hover:bg-white/5 hover:text-[#F5F2EB]"
                >
                  <Maximize2 className="h-4 w-4" aria-hidden="true" />
                </Link>
                <button
                  type="button"
                  onClick={closeBot}
                  aria-label="Close MoveiBot"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-md text-[#A6A29A] transition-colors hover:bg-white/5 hover:text-[#F5F2EB]"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="min-h-0 flex-1">
              <MoveiBotChatCore compact />
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
