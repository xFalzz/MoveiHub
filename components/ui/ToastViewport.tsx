'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, X } from 'lucide-react';
import { useWatchlist } from '@/features/watchlist/WatchlistContext';

export function ToastViewport() {
  const { toasts, dismissToast } = useWatchlist();

  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="pointer-events-none fixed bottom-5 left-5 z-[85] flex max-w-sm flex-col gap-2"
    >
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.18 }}
            className="pointer-events-auto flex items-center gap-3 rounded-xl bg-[#181820] px-4 py-3 text-sm text-[#F5F2EB] hairline-strong shadow-xl"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#E5A93C]" aria-hidden="true" />
            <span className="flex-1 leading-snug">{toast.text}</span>
            {toast.actionLabel && toast.onAction && (
              <button
                type="button"
                onClick={() => {
                  toast.onAction?.();
                  dismissToast(toast.id);
                }}
                className="rounded-md bg-[#E5A93C]/15 px-2.5 py-1 text-xs font-semibold text-[#E5A93C] transition-colors hover:bg-[#E5A93C]/25"
              >
                {toast.actionLabel}
              </button>
            )}
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="rounded p-1 text-[#A6A29A] transition-colors hover:text-[#F5F2EB]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
