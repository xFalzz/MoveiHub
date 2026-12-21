'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ExternalLink, Film, Loader2, X } from 'lucide-react';
import type { MediaType } from '@/lib/tmdb/types';
import { usePreferences } from '@/components/providers/PreferencesProvider';

interface TrailerVideoItem {
  id: string;
  key: string;
  name: string;
  type: string;
  official: boolean;
}

interface TrailerRequest {
  id: number;
  mediaType: MediaType;
  title: string;
  initialVideoKey?: string | null;
}

interface TrailerContextValue {
  openTrailer: (request: TrailerRequest) => void;
  closeTrailer: () => void;
}

const TrailerContext = createContext<TrailerContextValue | null>(null);

export function TrailerProvider({ children }: { children: React.ReactNode }) {
  const { dict } = usePreferences();
  const [request, setRequest] = useState<TrailerRequest | null>(null);
  const [videos, setVideos] = useState<TrailerVideoItem[]>([]);
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const closeTrailer = useCallback(() => {
    setRequest(null);
    setVideos([]);
    setActiveKey(null);
    setError(null);
  }, []);

  const openTrailer = useCallback((nextReq: TrailerRequest) => {
    setRequest(nextReq);
    setError(null);
    setActiveKey(nextReq.initialVideoKey ?? null);
    setVideos([]);
    setIsLoading(true);

    fetch(`/api/tmdb/trailer?id=${nextReq.id}&type=${nextReq.mediaType}`)
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error('Failed'))))
      .then((data: { primaryKey: string | null; videos: TrailerVideoItem[] }) => {
        setVideos(data.videos ?? []);
        if (!nextReq.initialVideoKey) {
          setActiveKey(data.primaryKey ?? data.videos?.[0]?.key ?? null);
        }
        if (!nextReq.initialVideoKey && !data.primaryKey && (!data.videos || data.videos.length === 0)) {
          setError(dict.detail.noTrailer);
        }
      })
      .catch(() => {
        if (!nextReq.initialVideoKey) {
          setError(dict.detail.trailerError);
        }
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [dict.detail.noTrailer, dict.detail.trailerError]);

  useEffect(() => {
    if (!request) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeTrailer();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [request, closeTrailer]);

  const value = useMemo(
    () => ({ openTrailer, closeTrailer }),
    [openTrailer, closeTrailer]
  );

  return (
    <TrailerContext.Provider value={value}>
      {children}

      <AnimatePresence>
        {request && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-[90] flex items-center justify-center bg-black/88 p-4 backdrop-blur-md sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-label={`Trailer theater for ${request.title}`}
            onClick={closeTrailer}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 8 }}
              transition={{ duration: 0.22, ease: [0.2, 0, 0, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-5xl overflow-hidden rounded-2xl bg-[#101015] hairline-strong shadow-2xl"
            >
              {/* Header */}
              <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
                <div className="min-w-0 pr-4">
                  <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#E5A93C]">
                    {dict.detail.theaterLabel}
                  </p>
                  <h2 className="truncate text-lg font-semibold text-[#F5F2EB] sm:text-xl">
                    {request.title}
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  {activeKey && (
                    <a
                      href={`https://www.youtube.com/watch?v=${activeKey}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-11 items-center gap-1.5 rounded-lg px-3 text-xs font-medium text-[#A6A29A] transition-colors hover:bg-white/5 hover:text-[#F5F2EB]"
                    >
                      <span>YouTube</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={closeTrailer}
                    aria-label="Close trailer modal"
                    className="inline-flex h-11 w-11 items-center justify-center rounded-lg bg-white/5 text-[#F5F2EB] transition-colors hover:bg-white/10"
                  >
                    <X className="h-5 w-5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Player Stage */}
              <div className="relative aspect-video w-full bg-black">
                {activeKey ? (
                  <iframe
                    key={activeKey}
                    src={`https://www.youtube-nocookie.com/embed/${activeKey}?autoplay=1&rel=0&modestbranding=1`}
                    title={`${request.title} trailer`}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="h-full w-full border-0"
                  />
                ) : isLoading ? (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-3 text-[#A6A29A]">
                    <Loader2 className="h-8 w-8 animate-spin text-[#E5A93C]" aria-hidden="true" />
                    <p className="text-sm">{dict.detail.loadingReel}</p>
                  </div>
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-3 px-6 text-center">
                    <Film className="h-10 w-10 text-[#9A968E]" aria-hidden="true" />
                    <p className="max-w-md text-sm text-[#A6A29A]">
                      {error || dict.detail.noTrailer}
                    </p>
                  </div>
                )}
              </div>

              {/* Video Switcher Strip */}
              {videos.length > 1 && (
                <div className="flex items-center gap-2 overflow-x-auto border-t border-white/10 px-5 py-3 no-scrollbar">
                  {videos.map((video) => {
                    const selected = video.key === activeKey;
                    return (
                      <button
                        key={video.id}
                        type="button"
                        onClick={() => setActiveKey(video.key)}
                        className={`shrink-0 rounded-md px-3 py-2 text-xs font-medium transition-colors ${
                          selected
                            ? 'bg-[#E5A93C] text-[#09090B]'
                            : 'bg-white/5 text-[#A6A29A] hover:bg-white/10 hover:text-[#F5F2EB]'
                        }`}
                      >
                        <span className="mr-1.5 font-mono text-[10px] uppercase opacity-75">
                          {video.type}
                        </span>
                        {video.name.length > 32 ? `${video.name.slice(0, 32)}...` : video.name}
                      </button>
                    );
                  })}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </TrailerContext.Provider>
  );
}

export function useTrailer() {
  const ctx = useContext(TrailerContext);
  if (!ctx) {
    throw new Error('useTrailer must be used within TrailerProvider');
  }
  return ctx;
}
