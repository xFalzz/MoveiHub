export interface SavedPlaybackProgress {
  slug: string;
  positionSec: number;
  durationSec: number;
  updatedAt: string;
  completed: boolean;
}

const PROGRESS_STORAGE_KEY = 'moveihub:playback:v1';

export function readAllPlaybackProgress(): Record<string, SavedPlaybackProgress> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, SavedPlaybackProgress>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function getSavedProgress(slug: string): SavedPlaybackProgress | null {
  const all = readAllPlaybackProgress();
  return all[slug] ?? null;
}

export function savePlaybackProgress(
  slug: string,
  positionSec: number,
  durationSec: number
): void {
  if (typeof window === 'undefined' || !Number.isFinite(positionSec) || positionSec < 0) return;
  try {
    const all = readAllPlaybackProgress();
    const safeDuration = Number.isFinite(durationSec) && durationSec > 0 ? durationSec : 0;
    const completed = safeDuration > 0 && positionSec / safeDuration >= 0.92;
    all[slug] = {
      slug,
      positionSec: Math.floor(positionSec),
      durationSec: Math.floor(safeDuration),
      updatedAt: new Date().toISOString(),
      completed,
    };
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(all));
  } catch {
    // Ignore quota errors
  }
}

export function clearPlaybackProgress(slug: string): void {
  if (typeof window === 'undefined') return;
  try {
    const all = readAllPlaybackProgress();
    delete all[slug];
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(all));
  } catch {
    // Ignore storage errors
  }
}

export function formatPlaybackTime(totalSeconds: number): string {
  if (!Number.isFinite(totalSeconds) || totalSeconds < 0) return '0:00';
  const secs = Math.floor(totalSeconds);
  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  const s = secs % 60;
  if (h > 0) {
    return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  return `${m}:${String(s).padStart(2, '0')}`;
}
