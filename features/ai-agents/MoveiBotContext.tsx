'use client';

import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { MediaType } from '@/lib/tmdb/types';

export interface ActiveTitleContext {
  id: number;
  mediaType: MediaType;
  title: string;
  year?: string;
}

interface MoveiBotContextValue {
  isOpen: boolean;
  pendingPrompt: string | null;
  activeTitle: ActiveTitleContext | null;
  openBot: (prompt?: string, titleContext?: ActiveTitleContext | null) => void;
  closeBot: () => void;
  setActiveTitle: (titleContext: ActiveTitleContext | null) => void;
  consumePendingPrompt: () => void;
}

const MoveiBotContext = createContext<MoveiBotContextValue | null>(null);

export function MoveiBotProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [pendingPrompt, setPendingPrompt] = useState<string | null>(null);
  const [activeTitle, setActiveTitle] = useState<ActiveTitleContext | null>(null);

  const openBot = useCallback(
    (prompt?: string, titleContext?: ActiveTitleContext | null) => {
      if (titleContext !== undefined) {
        setActiveTitle(titleContext);
      }
      if (prompt) {
        setPendingPrompt(prompt);
      }
      setIsOpen(true);
    },
    []
  );

  const closeBot = useCallback(() => {
    setIsOpen(false);
  }, []);

  const consumePendingPrompt = useCallback(() => {
    setPendingPrompt(null);
  }, []);

  const value = useMemo(
    () => ({
      isOpen,
      pendingPrompt,
      activeTitle,
      openBot,
      closeBot,
      setActiveTitle,
      consumePendingPrompt,
    }),
    [isOpen, pendingPrompt, activeTitle, openBot, closeBot, consumePendingPrompt]
  );

  return <MoveiBotContext.Provider value={value}>{children}</MoveiBotContext.Provider>;
}

export function useMoveiBot() {
  const ctx = useContext(MoveiBotContext);
  if (!ctx) {
    throw new Error('useMoveiBot must be used within MoveiBotProvider');
  }
  return ctx;
}
