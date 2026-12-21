'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport } from 'ai';
import {
  AlertCircle,
  Bookmark,
  Check,
  ExternalLink,
  Film,
  Loader2,
  Play,
  RotateCcw,
  Send,
  Star,
  Trash2,
  Tv,
} from 'lucide-react';
import { getPosterUrl } from '@/lib/tmdb/images';
import type { AgentCardItem } from '@/lib/ai/tools';
import { usePreferences } from '@/components/providers/PreferencesProvider';
import { useWatchlist } from '@/features/watchlist/WatchlistContext';
import { useTrailer } from '@/features/catalog/TrailerContext';
import { useMoveiBot } from '@/features/ai-agents/MoveiBotContext';
import { ConciergeMark } from '@/components/brand/MoveiHubLogo';

interface WatchProvidersToolOutput {
  id: number;
  mediaType: 'movie' | 'tv';
  title: string;
  region: string;
  link: string | null;
  stream: string[];
  free: string[];
  rent: string[];
  buy: string[];
}

interface CatalogToolOutput {
  titles?: AgentCardItem[];
}

function ChatCinemaCard({ item }: { item: AgentCardItem }) {
  const { locale, dict } = usePreferences();
  const { isInWatchlist, toggleWatchlist } = useWatchlist();
  const { openTrailer } = useTrailer();
  const saved = isInWatchlist(item.id, item.mediaType);

  return (
    <div className="flex items-center gap-3 rounded-[10px] bg-[#0B0B0F] p-2.5 hairline transition-colors hover:border-[#E5A93C]/45">
      <Link
        href={item.freeWatchSlug ? `/watch/${item.freeWatchSlug}?play=1` : `/${item.mediaType}/${item.id}`}
        className="relative h-16 w-11 shrink-0 overflow-hidden rounded-[6px] bg-[#181820]"
      >
        <Image
          src={getPosterUrl(item.posterPath, 'w185')}
          alt={item.title}
          fill
          sizes="44px"
          className="object-cover"
        />
      </Link>

      <div className="min-w-0 flex-1">
        <Link
          href={item.freeWatchSlug ? `/watch/${item.freeWatchSlug}?play=1` : `/${item.mediaType}/${item.id}`}
          className="line-clamp-1 text-xs font-bold text-[#F5F2EB] transition-colors hover:text-[#E5A93C] sm:text-sm"
        >
          {item.title}
        </Link>
        <div className="mt-0.5 flex flex-wrap items-center gap-2 font-mono text-[11px] tabular-nums text-[#A6A29A]">
          <span>{item.year || dict.common.tba}</span>
          <span>·</span>
          <span className="uppercase">
            {item.mediaType === 'tv' ? dict.common.series : dict.common.film}
          </span>
          {item.rating > 0 && (
            <span className="inline-flex items-center gap-0.5 text-[#F5F2EB]">
              <Star className="h-3 w-3 fill-[#E5A93C] text-[#E5A93C]" aria-hidden="true" />
              {item.rating.toFixed(1)}
            </span>
          )}
          {item.zeroAdNative && (
            <span className="rounded bg-[#E5A93C]/15 px-1.5 py-0.5 text-[10px] font-semibold text-[#E5A93C]">
              {locale === 'id' ? 'Tanpa Iklan' : 'Ad-Free'}
            </span>
          )}
        </div>
        {item.overview && (
          <p className="mt-1 line-clamp-1 text-xs text-[#9A968E]">{item.overview}</p>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        {item.freeWatchSlug ? (
          <Link
            href={`/watch/${item.freeWatchSlug}?play=1`}
            aria-label={`${dict.home.watchNow}: ${item.title}`}
            className="inline-flex h-11 items-center gap-1.5 rounded-md bg-[#E5A93C] px-3 text-xs font-bold text-[#09090B] transition-colors hover:bg-[#F2BE5C]"
          >
            <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
            <span className="hidden sm:inline">{dict.home.watchNow}</span>
          </Link>
        ) : (
          <button
            type="button"
            onClick={() =>
              openTrailer({
                id: item.id,
                mediaType: item.mediaType,
                title: item.title,
              })
            }
            aria-label={`Play trailer for ${item.title}`}
            className="inline-flex h-11 w-11 items-center justify-center rounded-md bg-[#E5A93C] text-[#09090B] transition-colors hover:bg-[#F2BE5C]"
          >
            <Play className="ml-0.5 h-4 w-4 fill-current" aria-hidden="true" />
          </button>
        )}
        <button
          type="button"
          onClick={() =>
            toggleWatchlist({
              id: item.id,
              mediaType: item.mediaType,
              title: item.title,
              posterPath: item.posterPath,
              releaseYear: item.year,
              rating: item.rating,
            })
          }
          aria-label={saved ? `Remove ${item.title} from Vault` : `Save ${item.title} to Vault`}
          className={`inline-flex h-11 w-11 items-center justify-center rounded-md border transition-colors ${
            saved
              ? 'border-[#E5A93C]/50 bg-[#E5A93C]/15 text-[#E5A93C]'
              : 'border-white/10 bg-white/[0.04] text-[#F5F2EB] hover:border-white/25'
          }`}
        >
          {saved ? (
            <Check className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Bookmark className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>
    </div>
  );
}

function ProvidersCard({ output }: { output: WatchProvidersToolOutput }) {
  const { dict } = usePreferences();
  const hasProviders =
    output.stream.length > 0 ||
    output.free.length > 0 ||
    output.rent.length > 0 ||
    output.buy.length > 0;

  return (
    <div className="rounded-[10px] bg-[#0B0B0F] p-3.5 text-xs hairline">
      <div className="flex items-center justify-between gap-2">
        <p className="inline-flex items-center gap-1.5 font-semibold text-[#F5F2EB]">
          <Tv className="h-3.5 w-3.5 text-[#E5A93C]" aria-hidden="true" />
          <span>
            {output.title} ({output.region})
          </span>
        </p>
        {output.link && (
          <a
            href={output.link}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs font-medium text-[#E5A93C] hover:underline"
          >
            <span>JustWatch</span>
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
        )}
      </div>

      {hasProviders ? (
        <div className="mt-2.5 space-y-1.5 text-xs text-[#A6A29A]">
          {output.stream.length > 0 && (
            <p>
              <strong className="text-[#F5F2EB]">{dict.detail.stream}:</strong>{' '}
              {output.stream.join(', ')}
            </p>
          )}
          {output.free.length > 0 && (
            <p>
              <strong className="text-[#F5F2EB]">{dict.detail.free}:</strong>{' '}
              {output.free.join(', ')}
            </p>
          )}
          {output.rent.length > 0 && (
            <p>
              <strong className="text-[#F5F2EB]">{dict.detail.rent}:</strong>{' '}
              {output.rent.join(', ')}
            </p>
          )}
          {output.buy.length > 0 && (
            <p>
              <strong className="text-[#F5F2EB]">{dict.detail.buy}:</strong>{' '}
              {output.buy.join(', ')}
            </p>
          )}
        </div>
      ) : (
        <p className="mt-2 text-xs text-[#A6A29A]">{dict.detail.noProviders}</p>
      )}
    </div>
  );
}

export function MoveiBotChatCore({ compact = false }: { compact?: boolean }) {
  const { region, locale, dict } = usePreferences();
  const { activeTitle, pendingPrompt, consumePendingPrompt } = useMoveiBot();
  const [input, setInput] = useState('');
  const [isAvailable, setIsAvailable] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);

  const contextRef = useRef({ region, locale, activeTitle });
  contextRef.current = { region, locale, activeTitle };

  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api: '/api/ai/concierge',
        body: () => ({
          region: contextRef.current.region,
          locale: contextRef.current.locale,
          activeTitle: contextRef.current.activeTitle,
        }),
      }),
    []
  );

  const { messages, sendMessage, status, error, setMessages, regenerate } = useChat({
    transport,
  });

  const isBusy = status === 'submitted' || status === 'streaming';

  useEffect(() => {
    fetch('/api/ai/status')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { available?: boolean } | null) => {
        if (data && typeof data.available === 'boolean') {
          setIsAvailable(data.available);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (pendingPrompt && !isBusy) {
      const promptToSend = pendingPrompt;
      consumePendingPrompt();
      sendMessage({ text: promptToSend });
    }
  }, [pendingPrompt, isBusy, consumePendingPrompt, sendMessage]);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: 'smooth',
    });
  }, [messages, status]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isBusy) return;
    setInput('');
    sendMessage({ text: trimmed });
  };

  return (
    <div className="flex h-full flex-col">
      {/* Proprietary Status Strip (Zero Engine Disclosure) */}
      <div className="flex items-center justify-between gap-2 border-b border-white/[0.08] bg-[#0B0B0F] px-4 py-2.5 text-xs">
        <div className="flex items-center gap-2 text-[#A6A29A]">
          <span
            className={`h-2 w-2 rounded-full ${isAvailable ? 'bg-[#10B981]' : 'bg-[#E5A93C]'}`}
            aria-hidden="true"
          />
          <span className="font-medium text-[#F5F2EB]">
            {isAvailable ? dict.ai.statusActive : dict.ai.statusStandby}
          </span>
          <span className="hidden text-[#9A968E] sm:inline">
            · {dict.nav.regionLabel} {region}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {activeTitle && (
            <span className="hidden max-w-[180px] truncate rounded-md bg-[#E5A93C]/15 px-2 py-0.5 text-xs text-[#E5A93C] sm:inline">
              {dict.ai.viewingPrefix} {activeTitle.title}
            </span>
          )}
          {messages.length > 0 && (
            <button
              type="button"
              onClick={() => setMessages([])}
              aria-label={dict.common.clear}
              className="inline-flex h-10 items-center gap-1 rounded-md px-2.5 text-[#A6A29A] transition-colors hover:bg-white/5 hover:text-[#F5F2EB]"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{dict.common.clear}</span>
            </button>
          )}
        </div>
      </div>

      {/* Messages Feed */}
      <div
        ref={scrollRef}
        className={`flex-1 space-y-5 overflow-y-auto px-4 py-5 ${compact ? 'min-h-[320px]' : 'min-h-[460px]'}`}
      >
        {messages.length === 0 ? (
          <div className="mx-auto max-w-xl space-y-5 py-6 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-[10px] bg-[#E5A93C]/15 text-[#E5A93C]">
              <ConciergeMark className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-[#F5F2EB]">{dict.ai.welcomeTitle}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#A6A29A]">
                {dict.ai.welcomeBody} ({region})
              </p>
            </div>

            <div className="grid grid-cols-1 gap-2 text-left sm:grid-cols-2">
              {dict.home.starterPrompts.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => sendMessage({ text: q })}
                  className="min-h-12 rounded-[10px] bg-[#181820] px-3.5 py-3 text-xs leading-snug text-[#F5F2EB] hairline transition-colors hover:border-[#E5A93C]/50 hover:text-[#E5A93C]"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((message) => {
            const isUser = message.role === 'user';
            return (
              <div
                key={message.id}
                className={`flex flex-col gap-1.5 ${isUser ? 'items-end' : 'items-start'}`}
              >
                <span className="text-xs font-medium text-[#9A968E]">
                  {isUser ? dict.ai.you : 'MoveiBot'}
                </span>

                <div
                  className={`max-w-[92%] space-y-3 rounded-2xl px-4 py-3 text-sm leading-relaxed sm:max-w-[84%] ${
                    isUser
                      ? 'bg-[#E5A93C] font-medium text-[#09090B]'
                      : 'bg-[#181820] text-[#F5F2EB] hairline'
                  }`}
                >
                  {message.parts.map((part, partIndex) => {
                    if (part.type === 'text') {
                      if (!part.text.trim()) return null;
                      return (
                        <div key={`${message.id}-t-${partIndex}`} className="whitespace-pre-wrap">
                          {part.text}
                        </div>
                      );
                    }

                    if (
                      part.type === 'tool-searchCatalog' ||
                      part.type === 'tool-discoverCatalog' ||
                      part.type === 'tool-getTrendingCatalog' ||
                      part.type === 'tool-searchScreeningRoom'
                    ) {
                      const toolPart = part as {
                        state?: string;
                        output?: CatalogToolOutput;
                      };
                      if (toolPart.state === 'output-available' && toolPart.output?.titles?.length) {
                        return (
                          <div key={`${message.id}-cards-${partIndex}`} className="space-y-2 pt-1">
                            {toolPart.output.titles.map((card) => (
                              <ChatCinemaCard key={`${card.mediaType}-${card.id}`} item={card} />
                            ))}
                          </div>
                        );
                      }
                      if (toolPart.state !== 'output-available') {
                        return (
                          <div
                            key={`${message.id}-load-${partIndex}`}
                            className="inline-flex items-center gap-2 rounded-md bg-[#0B0B0F] px-3 py-1.5 text-xs text-[#E5A93C]"
                          >
                            <Film className="h-3.5 w-3.5 animate-pulse" aria-hidden="true" />
                            <span>{dict.ai.searchingCatalog}</span>
                          </div>
                        );
                      }
                    }

                    if (part.type === 'tool-getWatchProviders') {
                      const toolPart = part as {
                        state?: string;
                        output?: WatchProvidersToolOutput;
                      };
                      if (toolPart.state === 'output-available' && toolPart.output) {
                        return (
                          <ProvidersCard
                            key={`${message.id}-prov-${partIndex}`}
                            output={toolPart.output}
                          />
                        );
                      }
                      return (
                        <div
                          key={`${message.id}-prov-load-${partIndex}`}
                          className="inline-flex items-center gap-2 rounded-md bg-[#0B0B0F] px-3 py-1.5 text-xs text-[#E5A93C]"
                        >
                          <Tv className="h-3.5 w-3.5 animate-pulse" aria-hidden="true" />
                          <span>{dict.ai.verifyingPlatforms}</span>
                        </div>
                      );
                    }

                    if (part.type === 'tool-getTitleDetails') {
                      const toolPart = part as { state?: string };
                      if (toolPart.state !== 'output-available') {
                        return (
                          <div
                            key={`${message.id}-det-load-${partIndex}`}
                            className="inline-flex items-center gap-2 rounded-md bg-[#0B0B0F] px-3 py-1.5 text-xs text-[#E5A93C]"
                          >
                            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                            <span>{dict.ai.inspectingDossier}</span>
                          </div>
                        );
                      }
                    }

                    return null;
                  })}
                </div>
              </div>
            );
          })
        )}

        {isBusy && (
          <div className="flex items-center gap-2 text-xs text-[#A6A29A]">
            <Loader2 className="h-4 w-4 animate-spin text-[#E5A93C]" aria-hidden="true" />
            <span>{dict.ai.curating}</span>
          </div>
        )}

        {error && (
          <div className="flex items-start justify-between gap-3 rounded-[10px] border border-[#D9465F]/40 bg-[#D9465F]/10 p-3.5 text-xs text-[#F5F2EB]">
            <div className="flex items-start gap-2">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#D9465F]" aria-hidden="true" />
              <span>{dict.ai.errorText}</span>
            </div>
            <button
              type="button"
              onClick={() => regenerate()}
              className="inline-flex min-h-9 shrink-0 items-center gap-1 rounded-md bg-white/10 px-3 font-semibold hover:bg-white/20"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>{dict.common.retry}</span>
            </button>
          </div>
        )}
      </div>

      {/* Composer */}
      <form
        onSubmit={handleSubmit}
        className="border-t border-white/[0.08] bg-[#0B0B0F] p-3 sm:p-4"
      >
        <div className="flex items-center gap-2">
          <label
            htmlFor={compact ? 'moveibot-drawer-input' : 'moveibot-studio-input'}
            className="sr-only"
          >
            {dict.ai.placeholder}
          </label>
          <input
            id={compact ? 'moveibot-drawer-input' : 'moveibot-studio-input'}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={dict.ai.placeholder}
            disabled={isBusy}
            maxLength={800}
            className="h-12 flex-1 rounded-md border border-white/15 bg-[#101015] px-4 text-sm text-[#F5F2EB] placeholder-[#9A968E] focus:border-[#E5A93C] focus:outline-none disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={isBusy || !input.trim()}
            aria-label="Send message to MoveiBot"
            className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-md bg-[#E5A93C] text-[#09090B] transition-colors hover:bg-[#F2BE5C] disabled:opacity-40"
          >
            {isBusy ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Send className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
