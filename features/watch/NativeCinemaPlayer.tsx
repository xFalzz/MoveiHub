'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Loader2,
  Maximize,
  Minimize,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Subtitles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  formatPlaybackTime,
  getSavedProgress,
  savePlaybackProgress,
} from '@/lib/watch/progress';
import { usePreferences } from '@/components/providers/PreferencesProvider';

export interface SubtitleTrackOption {
  lang: string;
  label: string;
  src: string;
}

interface NativeCinemaPlayerProps {
  slug: string;
  title: string;
  posterUrl: string;
  hlsUrl: string | null;
  directMp4Url: string | null;
  subtitles?: SubtitleTrackOption[];
  fallbackYoutubeId?: string | null;
  onFallbackToOfficialEmbed?: () => void;
}

const SPEED_OPTIONS = [0.75, 1, 1.25, 1.5];

export function NativeCinemaPlayer({
  slug,
  title,
  posterUrl,
  hlsUrl,
  directMp4Url,
  subtitles = [],
  fallbackYoutubeId = null,
  onFallbackToOfficialEmbed,
}: NativeCinemaPlayerProps) {
  const { locale } = usePreferences();
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsInstanceRef = useRef<{ destroy: () => void; currentLevel: number } | null>(null);
  const hideControlsTimerRef = useRef<number | null>(null);
  const lastSavedSecRef = useRef<number>(0);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [bufferedEnd, setBufferedEnd] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [activeSubtitle, setActiveSubtitle] = useState<string>('off');
  const [hlsLevels, setHlsLevels] = useState<Array<{ index: number; label: string }>>([]);
  const [activeLevel, setActiveLevel] = useState<number>(-1);
  const [resumePromptSec, setResumePromptSec] = useState<number | null>(null);
  const [streamError, setStreamError] = useState<string | null>(null);
  const [retrySeed, setRetrySeed] = useState(0);

  const labels =
    locale === 'id'
      ? {
          zeroAdBadge: 'MoveiHub Cinema · Tanpa Iklan',
          loading: 'Menyiapkan pemutaran bebas iklan...',
          resumeFrom: 'Lanjutkan dari',
          startOver: 'Mulai dari Awal',
          retry: 'Muat Ulang Stream',
          useAltSource: 'Gunakan Sumber Resmi Alternatif',
          streamErr:
            'Koneksi ke server media sedang lambat atau terputus. Coba muat ulang atau beralih ke sumber resmi alternatif.',
          subOff: 'Nonaktif',
          qualityAuto: 'Otomatis',
          play: 'Putar',
          pause: 'Jeda',
          back10: 'Mundur 10 detik',
          fwd10: 'Maju 10 detik',
          mute: 'Bisukan',
          unmute: 'Aktifkan suara',
          fullscreen: 'Layar penuh',
        }
      : {
          zeroAdBadge: 'MoveiHub Cinema · Ad-Free',
          loading: 'Preparing ad-free stream...',
          resumeFrom: 'Resume from',
          startOver: 'Start Over',
          retry: 'Retry Native Stream',
          useAltSource: 'Switch to Official Alternate Source',
          streamErr:
            'The direct media archive is temporarily slow on your network. Retry or switch to the verified alternate official source.',
          subOff: 'Off',
          qualityAuto: 'Auto',
          play: 'Play',
          pause: 'Pause',
          back10: 'Rewind 10 seconds',
          fwd10: 'Forward 10 seconds',
          mute: 'Mute',
          unmute: 'Unmute',
          fullscreen: 'Toggle fullscreen',
        };

  // Load saved resume progress
  useEffect(() => {
    const saved = getSavedProgress(slug);
    if (saved && saved.positionSec >= 15 && !saved.completed) {
      setResumePromptSec(saved.positionSec);
    } else {
      setResumePromptSec(null);
    }
    lastSavedSecRef.current = 0;
  }, [slug]);

  // Attach HLS or Direct MP4 source cleanly
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    let cancelled = false;
    setStreamError(null);
    setIsBuffering(true);
    setHlsLevels([]);
    setActiveLevel(-1);

    const cleanupHls = () => {
      if (hlsInstanceRef.current) {
        hlsInstanceRef.current.destroy();
        hlsInstanceRef.current = null;
      }
    };

    const startPlayback = async () => {
      try {
        await video.play();
      } catch {
        // Autoplay with sound may be blocked by browser policy; user can press Play cleanly
        setIsBuffering(false);
      }
    };

    if (hlsUrl) {
      if (video.canPlayType('application/vnd.apple.mpegurl')) {
        video.src = hlsUrl;
        void startPlayback();
      } else {
        import('hls.js')
          .then(({ default: Hls }) => {
            if (cancelled || !videoRef.current) return;
            if (!Hls.isSupported()) {
              if (directMp4Url) {
                videoRef.current.src = directMp4Url;
                void startPlayback();
              } else {
                setStreamError(labels.streamErr);
                setIsBuffering(false);
              }
              return;
            }
            const hls = new Hls({
              enableWorker: true,
              lowLatencyMode: false,
              backBufferLength: 60,
            });
            hlsInstanceRef.current = hls;
            hls.loadSource(hlsUrl);
            hls.attachMedia(videoRef.current);
            hls.on(Hls.Events.MANIFEST_PARSED, (_evt, data) => {
              if (cancelled) return;
              const levels = data.levels.map((lvl, idx) => ({
                index: idx,
                label: lvl.height ? `${lvl.height}p` : `L${idx + 1}`,
              }));
              setHlsLevels(levels);
              void startPlayback();
            });
            hls.on(Hls.Events.ERROR, (_evt, data) => {
              if (data.fatal && !cancelled) {
                cleanupHls();
                if (directMp4Url && videoRef.current) {
                  videoRef.current.src = directMp4Url;
                  void startPlayback();
                } else {
                  setStreamError(labels.streamErr);
                  setIsBuffering(false);
                }
              }
            });
          })
          .catch(() => {
            if (!cancelled && directMp4Url && videoRef.current) {
              videoRef.current.src = directMp4Url;
              void startPlayback();
            }
          });
      }
    } else if (directMp4Url) {
      video.src = directMp4Url;
      void startPlayback();
    } else {
      setStreamError(labels.streamErr);
      setIsBuffering(false);
    }

    return () => {
      cancelled = true;
      cleanupHls();
      if (video.currentTime > 5 && video.duration > 0) {
        savePlaybackProgress(slug, video.currentTime, video.duration);
      }
    };
  }, [hlsUrl, directMp4Url, slug, retrySeed, labels.streamErr]);

  // Keep fullscreen state synced
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const revealControls = useCallback(() => {
    setShowControls(true);
    if (hideControlsTimerRef.current) {
      window.clearTimeout(hideControlsTimerRef.current);
    }
    hideControlsTimerRef.current = window.setTimeout(() => {
      if (videoRef.current && !videoRef.current.paused) {
        setShowControls(false);
      }
    }, 3200);
  }, []);

  const togglePlay = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      void video.play().catch(() => {});
    } else {
      video.pause();
    }
    revealControls();
  }, [revealControls]);

  const seekBy = useCallback(
    (deltaSec: number) => {
      const video = videoRef.current;
      if (!video) return;
      const next = Math.max(0, Math.min(video.duration || 0, video.currentTime + deltaSec));
      video.currentTime = next;
      setCurrentTime(next);
      revealControls();
    },
    [revealControls]
  );

  const toggleMute = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setIsMuted(video.muted);
    revealControls();
  }, [revealControls]);

  const toggleFullscreen = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      void el.requestFullscreen?.().catch(() => {});
    } else {
      void document.exitFullscreen?.().catch(() => {});
    }
    revealControls();
  }, [revealControls]);

  // Keyboard shortcuts when player is focused
  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement)?.tagName)) return;
    const key = e.key.toLowerCase();
    if (key === ' ' || key === 'k') {
      e.preventDefault();
      togglePlay();
    } else if (key === 'arrowleft' || key === 'j') {
      e.preventDefault();
      seekBy(-10);
    } else if (key === 'arrowright' || key === 'l') {
      e.preventDefault();
      seekBy(10);
    } else if (key === 'm') {
      e.preventDefault();
      toggleMute();
    } else if (key === 'f') {
      e.preventDefault();
      toggleFullscreen();
    }
  };

  const handleSubtitleChange = (lang: string) => {
    setActiveSubtitle(lang);
    const video = videoRef.current;
    if (!video) return;
    for (let i = 0; i < video.textTracks.length; i++) {
      const track = video.textTracks[i];
      track.mode = lang !== 'off' && track.language === lang ? 'showing' : 'hidden';
    }
  };

  const handleQualityChange = (lvlIndex: number) => {
    setActiveLevel(lvlIndex);
    if (hlsInstanceRef.current) {
      hlsInstanceRef.current.currentLevel = lvlIndex;
    }
  };

  const handleSpeedChange = (nextSpeed: number) => {
    setSpeed(nextSpeed);
    if (videoRef.current) {
      videoRef.current.playbackRate = nextSpeed;
    }
  };

  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;
  const bufferedPct = duration > 0 ? Math.min(100, (bufferedEnd / duration) * 100) : 0;

  return (
    <div
      ref={containerRef}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onMouseMove={revealControls}
      onMouseLeave={() => {
        if (isPlaying) setShowControls(false);
      }}
      aria-label={`${title} native zero-ad cinema player`}
      className="group relative aspect-video w-full select-none overflow-hidden bg-black focus:outline-none"
    >
      <video
        ref={videoRef}
        poster={posterUrl}
        playsInline
        preload="auto"
        crossOrigin={subtitles.length > 0 ? 'anonymous' : undefined}
        onClick={togglePlay}
        onPlay={() => {
          setIsPlaying(true);
          setIsBuffering(false);
          revealControls();
        }}
        onPause={() => {
          setIsPlaying(false);
          setShowControls(true);
          const v = videoRef.current;
          if (v && v.currentTime > 5 && v.duration > 0) {
            savePlaybackProgress(slug, v.currentTime, v.duration);
          }
        }}
        onWaiting={() => setIsBuffering(true)}
        onPlaying={() => setIsBuffering(false)}
        onCanPlay={() => setIsBuffering(false)}
        onLoadedMetadata={(e) => {
          const v = e.currentTarget;
          if (Number.isFinite(v.duration)) setDuration(v.duration);
        }}
        onTimeUpdate={(e) => {
          const v = e.currentTarget;
          setCurrentTime(v.currentTime);
          if (v.buffered.length > 0) {
            setBufferedEnd(v.buffered.end(v.buffered.length - 1));
          }
          if (Math.abs(v.currentTime - lastSavedSecRef.current) >= 5 && v.duration > 0) {
            lastSavedSecRef.current = v.currentTime;
            savePlaybackProgress(slug, v.currentTime, v.duration);
          }
        }}
        onError={() => {
          setIsBuffering(false);
          setStreamError(labels.streamErr);
        }}
        className="h-full w-full cursor-pointer object-contain bg-black"
      >
        {subtitles.map((sub) => (
          <track
            key={sub.lang}
            kind="subtitles"
            srcLang={sub.lang}
            label={sub.label}
            src={sub.src}
          />
        ))}
      </video>

      {/* Top Zero-Ad Native Indicator */}
      <div
        className={`pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between bg-gradient-to-b from-black/80 via-black/30 to-transparent px-4 py-3 transition-opacity duration-200 ${
          showControls || !isPlaying ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <span className="inline-flex items-center gap-1.5 rounded-md bg-[#070709]/90 px-2.5 py-1 font-mono text-[11px] font-semibold text-[#F5F2EB] hairline">
          <span className="h-1.5 w-1.5 rounded-full bg-[#E5A93C]" aria-hidden="true" />
          <span>{labels.zeroAdBadge}</span>
        </span>
      </div>

      {/* Resume Watching Banner */}
      {resumePromptSec !== null && !streamError && (
        <div className="absolute left-4 top-14 z-20 flex flex-wrap items-center gap-2 rounded-lg bg-[#101015]/95 p-2.5 text-xs hairline-gold shadow-xl">
          <button
            type="button"
            onClick={() => {
              if (videoRef.current) {
                videoRef.current.currentTime = resumePromptSec;
                void videoRef.current.play().catch(() => {});
              }
              setResumePromptSec(null);
            }}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-md bg-[#E5A93C] px-3 font-bold text-[#09090B] hover:bg-[#F2BE5C]"
          >
            <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
            <span>
              {labels.resumeFrom} {formatPlaybackTime(resumePromptSec)}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setResumePromptSec(null)}
            className="inline-flex min-h-9 items-center rounded-md px-2.5 font-medium text-[#A6A29A] hover:text-[#F5F2EB]"
          >
            {labels.startOver}
          </button>
        </div>
      )}

      {/* Center Buffering Spinner */}
      {isBuffering && !streamError && (
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2.5 bg-black/35">
          <Loader2 className="h-9 w-9 animate-spin text-[#E5A93C]" aria-hidden="true" />
          <p className="text-xs font-medium text-[#F5F2EB]">{labels.loading}</p>
        </div>
      )}

      {/* Center Play Overlay when Paused */}
      {!isPlaying && !isBuffering && !streamError && (
        <button
          type="button"
          onClick={togglePlay}
          aria-label={labels.play}
          className="absolute inset-0 flex items-center justify-center bg-black/25 transition-colors hover:bg-black/35"
        >
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#E5A93C] text-[#09090B] shadow-2xl transition-transform hover:scale-105">
            <Play className="ml-1 h-7 w-7 fill-current" aria-hidden="true" />
          </span>
        </button>
      )}

      {/* Stream Recovery State */}
      {streamError && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-4 bg-[#070709]/95 px-6 text-center">
          <AlertCircle className="h-10 w-10 text-[#E5A93C]" aria-hidden="true" />
          <p className="max-w-md text-sm leading-relaxed text-[#D4D0C8]">{streamError}</p>
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => setRetrySeed((s) => s + 1)}
              className="inline-flex min-h-11 items-center gap-2 rounded-md bg-[#E5A93C] px-4 text-xs font-bold text-[#09090B] hover:bg-[#F2BE5C]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>{labels.retry}</span>
            </button>
            {fallbackYoutubeId && onFallbackToOfficialEmbed && (
              <button
                type="button"
                onClick={onFallbackToOfficialEmbed}
                className="inline-flex min-h-11 items-center rounded-md border border-white/15 bg-white/[0.04] px-4 text-xs font-semibold text-[#F5F2EB] hover:border-[#E5A93C]/50 hover:text-[#E5A93C]"
              >
                {labels.useAltSource}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Bottom Noir Cinema Controls */}
      {!streamError && (
        <div
          className={`absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/95 via-black/75 to-transparent px-3 pb-3 pt-10 transition-opacity duration-200 sm:px-4 ${
            showControls || !isPlaying ? 'opacity-100' : 'pointer-events-none opacity-0'
          }`}
        >
          {/* Scrubber Bar */}
          <div className="relative mb-2.5 flex items-center">
            <div className="pointer-events-none relative h-1.5 w-full overflow-hidden rounded-full bg-white/20">
              <div
                className="absolute inset-y-0 left-0 bg-white/35"
                style={{ width: `${bufferedPct}%` }}
              />
              <div
                className="absolute inset-y-0 left-0 bg-[#E5A93C]"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <input
              type="range"
              min={0}
              max={duration || 100}
              step={0.5}
              value={currentTime}
              aria-label="Seek timeline"
              onChange={(e) => {
                const next = Number(e.target.value);
                setCurrentTime(next);
                if (videoRef.current) videoRef.current.currentTime = next;
              }}
              className="absolute inset-0 h-5 w-full cursor-pointer opacity-0"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            {/* Left Transport Controls */}
            <div className="flex items-center gap-1 sm:gap-1.5">
              <button
                type="button"
                onClick={togglePlay}
                aria-label={isPlaying ? labels.pause : labels.play}
                className="inline-flex h-10 w-10 items-center justify-center rounded-md text-[#F5F2EB] transition-colors hover:bg-white/10 hover:text-[#E5A93C]"
              >
                {isPlaying ? (
                  <Pause className="h-5 w-5 fill-current" aria-hidden="true" />
                ) : (
                  <Play className="ml-0.5 h-5 w-5 fill-current" aria-hidden="true" />
                )}
              </button>

              <button
                type="button"
                onClick={() => seekBy(-10)}
                aria-label={labels.back10}
                className="inline-flex h-10 w-10 items-center justify-center rounded-md text-[#D4D0C8] transition-colors hover:bg-white/10 hover:text-[#F5F2EB]"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => seekBy(10)}
                aria-label={labels.fwd10}
                className="inline-flex h-10 w-10 items-center justify-center rounded-md text-[#D4D0C8] transition-colors hover:bg-white/10 hover:text-[#F5F2EB]"
              >
                <RotateCw className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={toggleMute}
                aria-label={isMuted ? labels.unmute : labels.mute}
                className="inline-flex h-10 w-10 items-center justify-center rounded-md text-[#D4D0C8] transition-colors hover:bg-white/10 hover:text-[#F5F2EB]"
              >
                {isMuted || volume === 0 ? (
                  <VolumeX className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Volume2 className="h-4 w-4" aria-hidden="true" />
                )}
              </button>

              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={isMuted ? 0 : volume}
                aria-label="Volume"
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setVolume(val);
                  if (videoRef.current) {
                    videoRef.current.volume = val;
                    videoRef.current.muted = val === 0;
                    setIsMuted(val === 0);
                  }
                }}
                className="hidden h-1.5 w-16 cursor-pointer accent-[#E5A93C] sm:block"
              />

              <span className="ml-1 font-mono text-[11px] tabular-nums text-[#D4D0C8]">
                {formatPlaybackTime(currentTime)} / {formatPlaybackTime(duration)}
              </span>
            </div>

            {/* Right Quality, Speed, Subtitles & Fullscreen */}
            <div className="flex items-center gap-1.5">
              {subtitles.length > 0 && (
                <label className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-[#101015]/90 px-2 py-1 text-[11px] text-[#F5F2EB]">
                  <Subtitles className="h-3.5 w-3.5 text-[#E5A93C]" aria-hidden="true" />
                  <select
                    value={activeSubtitle}
                    onChange={(e) => handleSubtitleChange(e.target.value)}
                    aria-label="Subtitles"
                    className="bg-transparent font-mono text-[11px] text-[#F5F2EB] focus:outline-none"
                  >
                    <option value="off" className="bg-[#101015]">
                      {labels.subOff}
                    </option>
                    {subtitles.map((sub) => (
                      <option key={sub.lang} value={sub.lang} className="bg-[#101015]">
                        {sub.label}
                      </option>
                    ))}
                  </select>
                </label>
              )}

              {hlsLevels.length > 1 && (
                <select
                  value={activeLevel}
                  onChange={(e) => handleQualityChange(Number(e.target.value))}
                  aria-label="Video quality"
                  className="h-8 rounded-md border border-white/15 bg-[#101015]/90 px-2 font-mono text-[11px] text-[#F5F2EB]"
                >
                  <option value={-1} className="bg-[#101015]">
                    {labels.qualityAuto}
                  </option>
                  {hlsLevels.map((lvl) => (
                    <option key={lvl.index} value={lvl.index} className="bg-[#101015]">
                      {lvl.label}
                    </option>
                  ))}
                </select>
              )}

              <select
                value={speed}
                onChange={(e) => handleSpeedChange(Number(e.target.value))}
                aria-label="Playback speed"
                className="h-8 rounded-md border border-white/15 bg-[#101015]/90 px-2 font-mono text-[11px] text-[#F5F2EB]"
              >
                {SPEED_OPTIONS.map((sp) => (
                  <option key={sp} value={sp} className="bg-[#101015]">
                    {sp}x
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={toggleFullscreen}
                aria-label={labels.fullscreen}
                className="inline-flex h-10 w-10 items-center justify-center rounded-md text-[#F5F2EB] transition-colors hover:bg-white/10 hover:text-[#E5A93C]"
              >
                {isFullscreen ? (
                  <Minimize className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Maximize className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
