'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  CheckCircle2,
  Database,
  ExternalLink,
  Film,
  Inbox,
  Loader2,
  LogOut,
  Plus,
  Search,
  Trash2,
  Tv,
} from 'lucide-react';
import type { ScreeningFilm } from '@/lib/watch/catalog';

export interface AdminDbAsset {
  id: string;
  slug: string;
  tmdbId: number;
  title: string;
  releaseYear: number;
  runtimeSec: number;
  director: string;
  strand: string;
  countryEn: string;
  countryId: string;
  posterPath: string;
  backdropPath: string;
  rating: number;
  genresEn: string[];
  genresId: string[];
  synopsisEn: string;
  synopsisId: string;
  curatorNoteEn: string;
  curatorNoteId: string;
  moodTags: string[];
  featured: boolean;
  hlsMasterPath: string | null;
  directMp4Url: string | null;
  youtubeId: string | null;
  archiveUrl: string | null;
  providerAssetId: string | null;
  accessTier: 'FREE' | 'PRO' | 'TVOD';
  status: 'DRAFT' | 'PUBLISHED' | 'TAKEDOWN';
  license: {
    licenseType: string;
    isCommercialAllowed: boolean;
    rightsHolderName: string;
    allowedTerritories: string[];
    verifiedBy: string | null;
  } | null;
  subtitleTracks: Array<{
    langCode: string;
    label: string;
    vttUrl: string;
  }>;
}

export interface AdminCreatorSubmission {
  id: string;
  creatorEmail: string;
  studioName: string;
  filmTitle: string;
  releaseYear: number;
  runtimeMinutes: number;
  country: string;
  genre: string;
  screenerUrl: string;
  synopsis: string;
  licensePreference: string;
  reviewStatus: 'PENDING' | 'UNDER_REVIEW' | 'APPROVED' | 'REJECTED';
  reviewerNotes: string | null;
  createdAt: string;
}

interface TmdbSearchMatch {
  id: number;
  title: string;
  year: string;
  rating: number;
}

const STRAND_OPTIONS = [
  { value: 'indonesian', label: 'Indonesian Cinema' },
  { value: 'scifi', label: 'Sci-Fi & Cyberpunk' },
  { value: 'modern_horror', label: 'Modern Horror' },
  { value: 'festival', label: 'Festival & Oscar' },
  { value: 'animation', label: 'Modern Animation' },
  { value: 'documentary', label: 'Documentaries' },
  { value: 'classics', label: 'Classic Features' },
  { value: 'vintage_animation', label: 'Golden Age Cartoons' },
];

const LICENSE_OPTIONS = [
  { value: 'DIRECT_NON_EXCLUSIVE', label: 'Direct Creator License (Non-Exclusive)' },
  { value: 'STUDIO_FREE', label: 'Official Studio Free Release' },
  { value: 'CC_BY', label: 'Creative Commons CC BY 4.0' },
  { value: 'CC0', label: 'CC0 Public Domain Dedication' },
  { value: 'PUBLIC_DOMAIN', label: 'Verified Public Domain' },
  { value: 'CC_BY_NC_SA', label: 'CC BY-NC-SA (Strictly Non-Commercial Free)' },
];

const MOOD_OPTIONS = ['short', 'warm', 'suspense', 'midnight', 'scifi', 'heritage'];

export function AdminStudioWorkspace({
  adminEmail,
  bunnyCdnHost,
  initialAssets,
  initialSubmissions,
  builtInCatalog,
  totalPublishedCount,
}: {
  adminEmail: string;
  bunnyCdnHost: string;
  initialAssets: AdminDbAsset[];
  initialSubmissions: AdminCreatorSubmission[];
  builtInCatalog: ScreeningFilm[];
  totalPublishedCount: number;
}) {
  const [activeTab, setActiveTab] = useState<'catalog' | 'submissions'>('catalog');
  const [assets, setAssets] = useState<AdminDbAsset[]>(initialAssets);
  const [submissions, setSubmissions] = useState<AdminCreatorSubmission[]>(initialSubmissions);

  // TMDB Lookup
  const [tmdbQuery, setTmdbQuery] = useState('');
  const [tmdbMatches, setTmdbMatches] = useState<TmdbSearchMatch[]>([]);
  const [lookupBusy, setLookupBusy] = useState(false);

  // Asset Editor Form State
  const [slug, setSlug] = useState('');
  const [tmdbId, setTmdbId] = useState('');
  const [title, setTitle] = useState('');
  const [releaseYear, setReleaseYear] = useState('2024');
  const [runtimeMinutes, setRuntimeMinutes] = useState('15');
  const [director, setDirector] = useState('');
  const [strand, setStrand] = useState('indonesian');
  const [countryEn, setCountryEn] = useState('Indonesia');
  const [countryId, setCountryId] = useState('Indonesia');
  const [posterPath, setPosterPath] = useState('');
  const [backdropPath, setBackdropPath] = useState('');
  const [rating, setRating] = useState('7.2');
  const [genresText, setGenresText] = useState('Drama');
  const [synopsisEn, setSynopsisEn] = useState('');
  const [synopsisId, setSynopsisId] = useState('');
  const [curatorNoteEn, setCuratorNoteEn] = useState('');
  const [curatorNoteId, setCuratorNoteId] = useState('');
  const [moodTags, setMoodTags] = useState<string[]>(['short', 'warm']);
  const [featured, setFeatured] = useState(false);
  const [bunnyVideoGuid, setBunnyVideoGuid] = useState('');
  const [directMp4Url, setDirectMp4Url] = useState('');
  const [youtubeId, setYoutubeId] = useState('');
  const [licenseType, setLicenseType] = useState('DIRECT_NON_EXCLUSIVE');
  const [rightsHolderName, setRightsHolderName] = useState('');
  const [allowedTerritories, setAllowedTerritories] = useState('GLOBAL');
  const [status, setStatus] = useState<'PUBLISHED' | 'DRAFT' | 'TAKEDOWN'>('PUBLISHED');
  const [subtitles, setSubtitles] = useState<Array<{ langCode: string; label: string; vttUrl: string }>>([]);

  const [saving, setSaving] = useState(false);
  const [banner, setBanner] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  async function handleSignOut() {
    await fetch('/api/admin/auth/logout', { method: 'POST' });
    window.location.reload();
  }

  async function runTmdbSearch() {
    const q = tmdbQuery.trim();
    if (!q) return;
    setLookupBusy(true);
    setBanner(null);
    try {
      if (/^\d+$/.test(q)) {
        await fillFromTmdbId(Number(q));
        setTmdbMatches([]);
      } else {
        const res = await fetch(`/api/admin/tmdb-lookup?q=${encodeURIComponent(q)}`);
        const data = (await res.json()) as { matches?: TmdbSearchMatch[]; error?: string };
        if (!res.ok) throw new Error(data.error || 'TMDB lookup failed');
        setTmdbMatches(data.matches ?? []);
      }
    } catch (err) {
      setBanner({ type: 'err', text: err instanceof Error ? err.message : 'TMDB lookup failed.' });
    } finally {
      setLookupBusy(false);
    }
  }

  async function fillFromTmdbId(id: number) {
    setLookupBusy(true);
    try {
      const res = await fetch(`/api/admin/tmdb-lookup?id=${id}`);
      const data = (await res.json()) as {
        tmdbId?: number;
        slug?: string;
        title?: string;
        releaseYear?: number;
        runtimeMinutes?: number;
        director?: string;
        countryEn?: string;
        countryId?: string;
        posterPath?: string;
        backdropPath?: string;
        rating?: number;
        genresEn?: string[];
        synopsisEn?: string;
        error?: string;
      };
      if (!res.ok || !data.tmdbId) throw new Error(data.error || 'TMDB ID not found.');
      setTmdbId(String(data.tmdbId));
      setSlug(data.slug || '');
      setTitle(data.title || '');
      setReleaseYear(String(data.releaseYear || 2024));
      setRuntimeMinutes(String(data.runtimeMinutes || 15));
      setDirector(data.director || '');
      setCountryEn(data.countryEn || 'International');
      setCountryId(data.countryId || 'Internasional');
      setPosterPath(data.posterPath || '');
      setBackdropPath(data.backdropPath || '');
      setRating(String(data.rating ?? 7.0));
      setGenresText((data.genresEn ?? []).join(', ') || 'Drama');
      setSynopsisEn(data.synopsisEn || '');
      setTmdbMatches([]);
      setBanner({ type: 'ok', text: `Auto-filled metadata for "${data.title}" (TMDB #${data.tmdbId}).` });
    } catch (err) {
      setBanner({ type: 'err', text: err instanceof Error ? err.message : 'Lookup failed.' });
    } finally {
      setLookupBusy(false);
    }
  }

  function loadBuiltInIntoForm(selectedSlug: string) {
    const f = builtInCatalog.find((item) => item.slug === selectedSlug);
    if (!f) return;
    setSlug(f.slug);
    setTmdbId(String(f.tmdbId));
    setTitle(f.title);
    setReleaseYear(String(f.year));
    setRuntimeMinutes(String(f.runtimeMinutes));
    setDirector(f.director);
    setStrand(f.category);
    setCountryEn(f.countryEn);
    setCountryId(f.countryId);
    setPosterPath(f.posterPath);
    setBackdropPath(f.backdropPath);
    setRating(String(f.rating));
    setGenresText(f.genresEn.join(', '));
    setSynopsisEn(f.synopsisEn);
    setSynopsisId(f.synopsisId);
    setCuratorNoteEn(f.curatorNoteEn);
    setCuratorNoteId(f.curatorNoteId);
    setMoodTags(f.moodTags);
    setFeatured(Boolean(f.featured));
    setBunnyVideoGuid(f.hlsPath ?? '');
    setDirectMp4Url(f.directMp4Url ?? '');
    setYoutubeId(f.youtubeId ?? '');
    setRightsHolderName(f.rightsHolder);
    setLicenseType(
      f.licenseType === 'public_domain'
        ? 'PUBLIC_DOMAIN'
        : f.licenseType === 'cc_zero'
          ? 'CC0'
          : f.licenseType === 'cc_by'
            ? 'CC_BY'
            : f.licenseType === 'cc_by_nc_sa'
              ? 'CC_BY_NC_SA'
              : 'STUDIO_FREE'
    );
    setStatus('PUBLISHED');
    setSubtitles(
      (f.subtitles ?? []).map((s) => ({ langCode: s.lang, label: s.label, vttUrl: s.src }))
    );
    setBanner({
      type: 'ok',
      text: `Loaded "${f.title}" into editor. Paste a Bunny Stream Video GUID or subtitles and save to override live.`,
    });
  }

  function loadDbAssetIntoForm(a: AdminDbAsset) {
    setSlug(a.slug);
    setTmdbId(String(a.tmdbId));
    setTitle(a.title);
    setReleaseYear(String(a.releaseYear));
    setRuntimeMinutes(String(Math.max(1, Math.round(a.runtimeSec / 60))));
    setDirector(a.director);
    setStrand(a.strand);
    setCountryEn(a.countryEn);
    setCountryId(a.countryId);
    setPosterPath(a.posterPath);
    setBackdropPath(a.backdropPath);
    setRating(String(a.rating));
    setGenresText(a.genresEn.join(', '));
    setSynopsisEn(a.synopsisEn);
    setSynopsisId(a.synopsisId);
    setCuratorNoteEn(a.curatorNoteEn);
    setCuratorNoteId(a.curatorNoteId);
    setMoodTags(a.moodTags);
    setFeatured(a.featured);
    setBunnyVideoGuid(a.providerAssetId || a.hlsMasterPath || '');
    setDirectMp4Url(a.directMp4Url || '');
    setYoutubeId(a.youtubeId || '');
    setRightsHolderName(a.license?.rightsHolderName || '');
    setLicenseType(a.license?.licenseType || 'DIRECT_NON_EXCLUSIVE');
    setAllowedTerritories((a.license?.allowedTerritories ?? ['GLOBAL']).join(', '));
    setStatus(a.status);
    setSubtitles(a.subtitleTracks);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function promoteSubmissionToCatalog(sub: AdminCreatorSubmission) {
    const cleanSlug = `${sub.filmTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}-${sub.releaseYear}`;
    setSlug(cleanSlug);
    setTitle(sub.filmTitle);
    setReleaseYear(String(sub.releaseYear));
    setRuntimeMinutes(String(sub.runtimeMinutes));
    setDirector(sub.studioName);
    setCountryEn(sub.country);
    setCountryId(sub.country);
    setGenresText(sub.genre);
    setSynopsisEn(sub.synopsis);
    setSynopsisId(sub.synopsis);
    setRightsHolderName(sub.studioName);
    setLicenseType(sub.licensePreference || 'DIRECT_NON_EXCLUSIVE');
    setStrand(sub.country.toLowerCase().includes('indonesia') ? 'indonesian' : 'festival');
    setStatus('DRAFT');
    setActiveTab('catalog');
    setBanner({
      type: 'ok',
      text: `Promoted "${sub.filmTitle}" to catalog form. Add TMDB ID + Bunny Stream Video GUID, then Publish.`,
    });
  }

  async function handleSaveAsset(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setBanner(null);

    try {
      const genres = genresText
        .split(',')
        .map((g) => g.trim())
        .filter(Boolean);
      const territories = allowedTerritories
        .split(',')
        .map((t) => t.trim().toUpperCase())
        .filter(Boolean);

      const res = await fetch('/api/admin/catalog', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slug,
          tmdbId: Number(tmdbId),
          title,
          releaseYear: Number(releaseYear),
          runtimeMinutes: Number(runtimeMinutes),
          director,
          strand,
          countryEn,
          countryId,
          posterPath,
          backdropPath,
          rating: Number(rating),
          genresEn: genres,
          genresId: genres,
          synopsisEn,
          synopsisId: synopsisId || synopsisEn,
          curatorNoteEn,
          curatorNoteId: curatorNoteId || curatorNoteEn,
          moodTags,
          featured,
          bunnyVideoGuid,
          directMp4Url,
          youtubeId,
          licenseType,
          rightsHolderName,
          allowedTerritories: territories.length > 0 ? territories : ['GLOBAL'],
          status,
          subtitles: subtitles.filter((s) => s.langCode && s.label && s.vttUrl),
        }),
      });

      const data = (await res.json()) as { ok?: boolean; asset?: AdminDbAsset; error?: string };
      if (!res.ok || !data.ok || !data.asset) {
        throw new Error(data.error || 'Failed to save film asset.');
      }

      setAssets((prev) => {
        const filtered = prev.filter((item) => item.id !== data.asset!.id);
        return [data.asset!, ...filtered];
      });
      setBanner({
        type: 'ok',
        text: `Saved "${data.asset.title}" to Catalog Database (${data.asset.status}). Live immediately at /watch/${data.asset.slug}`,
      });
    } catch (err) {
      setBanner({ type: 'err', text: err instanceof Error ? err.message : 'Save error.' });
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleStatus(asset: AdminDbAsset, nextStatus: 'PUBLISHED' | 'DRAFT' | 'TAKEDOWN') {
    const res = await fetch(`/api/admin/catalog/${asset.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: nextStatus }),
    });
    const data = (await res.json()) as { ok?: boolean; asset?: AdminDbAsset };
    if (res.ok && data.asset) {
      setAssets((prev) => prev.map((item) => (item.id === asset.id ? data.asset! : item)));
    }
  }

  async function handleDeleteAsset(asset: AdminDbAsset) {
    if (!window.confirm(`Delete "${asset.title}" from Catalog Database?`)) return;
    const res = await fetch(`/api/admin/catalog/${asset.id}`, { method: 'DELETE' });
    if (res.ok) {
      setAssets((prev) => prev.filter((item) => item.id !== asset.id));
      setBanner({ type: 'ok', text: `Deleted "${asset.title}" from database.` });
    }
  }

  async function handleUpdateSubmissionStatus(
    sub: AdminCreatorSubmission,
    reviewStatus: 'PENDING' | 'UNDER_REVIEW' | 'APPROVED' | 'REJECTED'
  ) {
    const res = await fetch('/api/admin/submissions', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: sub.id, reviewStatus }),
    });
    const data = (await res.json()) as { ok?: boolean; submission?: AdminCreatorSubmission };
    if (res.ok && data.submission) {
      setSubmissions((prev) =>
        prev.map((item) => (item.id === sub.id ? { ...item, reviewStatus } : item))
      );
    }
  }

  const pendingSubsCount = submissions.filter((s) => s.reviewStatus === 'PENDING').length;

  return (
    <div className="min-h-screen bg-[#070709] pt-24 pb-20">
      <div className="mx-auto max-w-[1440px] space-y-8 px-4 sm:px-6 lg:px-10">
        {/* Top Studio Header */}
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-6">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#E5A93C]">
              MoveiHub Admin Studio · Cloud Catalog & Bunny Stream
            </p>
            <h1 className="mt-1.5 text-3xl font-extrabold tracking-tight text-[#F5F2EB]">
              Screening Catalog & Creator Operations
            </h1>
            <p className="mt-1 font-mono text-xs text-[#A6A29A]">
              Signed in as <span className="text-[#F5F2EB]">{adminEmail}</span> · Bunny CDN:{' '}
              <span className="text-[#E5A93C]">{bunnyCdnHost || 'Not configured'}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/watch"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-md border border-white/15 bg-[#101015] px-4 text-xs font-semibold text-[#F5F2EB] hover:border-[#E5A93C]/50 hover:text-[#E5A93C]"
            >
              <span>View Live Screening Room</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-md border border-white/15 bg-white/[0.04] px-4 text-xs font-semibold text-[#A6A29A] hover:text-[#F5F2EB]"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </header>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl bg-[#101015] p-5 hairline">
            <p className="flex items-center gap-2 font-mono text-xs text-[#A6A29A]">
              <Film className="h-4 w-4 text-[#E5A93C]" aria-hidden="true" />
              <span>Live Screening Catalog</span>
            </p>
            <p className="mt-2 font-mono text-3xl font-bold tabular-nums text-[#F5F2EB]">
              {totalPublishedCount}
            </p>
          </div>

          <div className="rounded-xl bg-[#101015] p-5 hairline">
            <p className="flex items-center gap-2 font-mono text-xs text-[#A6A29A]">
              <Database className="h-4 w-4 text-[#E5A93C]" aria-hidden="true" />
              <span>Cloud DB Managed Assets</span>
            </p>
            <p className="mt-2 font-mono text-3xl font-bold tabular-nums text-[#F5F2EB]">
              {assets.length}
            </p>
          </div>

          <div className="rounded-xl bg-[#101015] p-5 hairline">
            <p className="flex items-center gap-2 font-mono text-xs text-[#A6A29A]">
              <Inbox className="h-4 w-4 text-[#E5A93C]" aria-hidden="true" />
              <span>Pending Creator Submissions</span>
            </p>
            <p className="mt-2 font-mono text-3xl font-bold tabular-nums text-[#E5A93C]">
              {pendingSubsCount}
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div role="tablist" className="flex flex-wrap gap-2">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'catalog'}
            onClick={() => setActiveTab('catalog')}
            className={`inline-flex min-h-11 items-center gap-2 rounded-md px-4 text-xs font-semibold ${
              activeTab === 'catalog'
                ? 'bg-[#E5A93C] text-[#09090B]'
                : 'border border-white/10 bg-[#101015] text-[#A6A29A] hover:text-[#F5F2EB]'
            }`}
          >
            <Tv className="h-4 w-4" aria-hidden="true" />
            <span>Catalog & Bunny Stream Manager ({assets.length})</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'submissions'}
            onClick={() => setActiveTab('submissions')}
            className={`inline-flex min-h-11 items-center gap-2 rounded-md px-4 text-xs font-semibold ${
              activeTab === 'submissions'
                ? 'bg-[#E5A93C] text-[#09090B]'
                : 'border border-white/10 bg-[#101015] text-[#A6A29A] hover:text-[#F5F2EB]'
            }`}
          >
            <Inbox className="h-4 w-4" aria-hidden="true" />
            <span>Creator Submissions ({submissions.length})</span>
          </button>
        </div>

        {/* Status Banner */}
        {banner && (
          <div
            role="status"
            className={`flex items-start gap-2.5 rounded-xl p-4 text-xs ${
              banner.type === 'ok'
                ? 'border border-[#E5A93C]/40 bg-[#E5A93C]/10 text-[#F5F2EB]'
                : 'border border-[#D9465F]/40 bg-[#D9465F]/10 text-[#F5F2EB]'
            }`}
          >
            {banner.type === 'ok' ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#E5A93C]" aria-hidden="true" />
            ) : (
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#D9465F]" aria-hidden="true" />
            )}
            <span>{banner.text}</span>
          </div>
        )}

        {/* TAB 1: CATALOG MANAGER */}
        {activeTab === 'catalog' && (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Editor Form */}
            <div className="space-y-6 rounded-2xl bg-[#101015] p-6 hairline lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
                <div>
                  <h2 className="text-lg font-bold text-[#F5F2EB]">
                    Publish or Upgrade Film in Cloud DB
                  </h2>
                  <p className="text-xs text-[#A6A29A]">
                    Auto-fill from TMDB, paste your Bunny Stream Video GUID, and publish live in
                    seconds.
                  </p>
                </div>

                <select
                  aria-label="Load existing built-in film to attach Bunny HLS"
                  defaultValue=""
                  onChange={(e) => {
                    if (e.target.value) loadBuiltInIntoForm(e.target.value);
                  }}
                  className="h-10 max-w-[230px] rounded-md border border-white/15 bg-[#070709] px-3 text-xs text-[#D4D0C8]"
                >
                  <option value="">Attach Bunny to built-in film...</option>
                  {builtInCatalog.map((f) => (
                    <option key={f.slug} value={f.slug}>
                      {f.title} ({f.year})
                    </option>
                  ))}
                </select>
              </div>

              {/* 1-Click TMDB Lookup */}
              <div className="space-y-2.5 rounded-xl bg-[#070709] p-4 hairline">
                <label htmlFor="tmdb-lookup" className="block text-xs font-semibold text-[#E5A93C]">
                  1-Click TMDB Auto-Fill (Enter TMDB ID or Film Title)
                </label>
                <div className="flex gap-2">
                  <input
                    id="tmdb-lookup"
                    type="text"
                    value={tmdbQuery}
                    onChange={(e) => setTmdbQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        void runTmdbSearch();
                      }
                    }}
                    placeholder="e.g. 589739 or Hair Love"
                    className="h-11 flex-1 rounded-md border border-white/15 bg-[#101015] px-3.5 text-sm text-[#F5F2EB] placeholder-[#9A968E] focus:border-[#E5A93C] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={runTmdbSearch}
                    disabled={lookupBusy}
                    className="inline-flex h-11 items-center gap-1.5 rounded-md bg-[#E5A93C] px-4 text-xs font-bold text-[#09090B] hover:bg-[#F2BE5C] disabled:opacity-50"
                  >
                    {lookupBusy ? (
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <Search className="h-4 w-4" aria-hidden="true" />
                    )}
                    <span>Lookup</span>
                  </button>
                </div>

                {tmdbMatches.length > 0 && (
                  <div className="grid grid-cols-1 gap-1.5 pt-2 sm:grid-cols-2">
                    {tmdbMatches.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => void fillFromTmdbId(m.id)}
                        className="flex items-center justify-between rounded-md bg-[#101015] px-3 py-2 text-left text-xs text-[#F5F2EB] hairline hover:border-[#E5A93C]/50"
                      >
                        <span className="truncate font-semibold">
                          {m.title} ({m.year || 'N/A'})
                        </span>
                        <span className="ml-2 shrink-0 font-mono text-[10px] text-[#E5A93C]">
                          #{m.id}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <form onSubmit={handleSaveAsset} className="space-y-5">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="f-title" className="block text-xs font-semibold text-[#F5F2EB]">
                      Film Title *
                    </label>
                    <input
                      id="f-title"
                      required
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="mt-1 h-11 w-full rounded-md border border-white/15 bg-[#070709] px-3 text-sm text-[#F5F2EB]"
                    />
                  </div>
                  <div>
                    <label htmlFor="f-slug" className="block text-xs font-semibold text-[#F5F2EB]">
                      URL Slug * (lowercase-hyphens)
                    </label>
                    <input
                      id="f-slug"
                      required
                      value={slug}
                      onChange={(e) => setSlug(e.target.value)}
                      placeholder="my-modern-film-2025"
                      className="mt-1 h-11 w-full rounded-md border border-white/15 bg-[#070709] px-3 font-mono text-xs text-[#F5F2EB]"
                    />
                  </div>

                  <div>
                    <label htmlFor="f-tmdb" className="block text-xs font-semibold text-[#F5F2EB]">
                      TMDB ID *
                    </label>
                    <input
                      id="f-tmdb"
                      type="number"
                      required
                      value={tmdbId}
                      onChange={(e) => setTmdbId(e.target.value)}
                      className="mt-1 h-11 w-full rounded-md border border-white/15 bg-[#070709] px-3 font-mono text-sm tabular-nums text-[#F5F2EB]"
                    />
                  </div>
                  <div>
                    <label htmlFor="f-director" className="block text-xs font-semibold text-[#F5F2EB]">
                      Director *
                    </label>
                    <input
                      id="f-director"
                      required
                      value={director}
                      onChange={(e) => setDirector(e.target.value)}
                      className="mt-1 h-11 w-full rounded-md border border-white/15 bg-[#070709] px-3 text-sm text-[#F5F2EB]"
                    />
                  </div>

                  <div>
                    <label htmlFor="f-year" className="block text-xs font-semibold text-[#F5F2EB]">
                      Year *
                    </label>
                    <input
                      id="f-year"
                      type="number"
                      required
                      value={releaseYear}
                      onChange={(e) => setReleaseYear(e.target.value)}
                      className="mt-1 h-11 w-full rounded-md border border-white/15 bg-[#070709] px-3 font-mono text-sm tabular-nums text-[#F5F2EB]"
                    />
                  </div>
                  <div>
                    <label htmlFor="f-rt" className="block text-xs font-semibold text-[#F5F2EB]">
                      Runtime (min) *
                    </label>
                    <input
                      id="f-rt"
                      type="number"
                      required
                      value={runtimeMinutes}
                      onChange={(e) => setRuntimeMinutes(e.target.value)}
                      className="mt-1 h-11 w-full rounded-md border border-white/15 bg-[#070709] px-3 font-mono text-sm tabular-nums text-[#F5F2EB]"
                    />
                  </div>

                  <div>
                    <label htmlFor="f-strand" className="block text-xs font-semibold text-[#F5F2EB]">
                      Category Strand *
                    </label>
                    <select
                      id="f-strand"
                      value={strand}
                      onChange={(e) => setStrand(e.target.value)}
                      className="mt-1 h-11 w-full rounded-md border border-white/15 bg-[#070709] px-3 text-sm text-[#F5F2EB]"
                    >
                      {STRAND_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="f-rating" className="block text-xs font-semibold text-[#F5F2EB]">
                      TMDB Score (0-10)
                    </label>
                    <input
                      id="f-rating"
                      type="number"
                      step="0.1"
                      min="0"
                      max="10"
                      value={rating}
                      onChange={(e) => setRating(e.target.value)}
                      className="mt-1 h-11 w-full rounded-md border border-white/15 bg-[#070709] px-3 font-mono text-sm tabular-nums text-[#F5F2EB]"
                    />
                  </div>
                </div>

                {/* Playback Sources */}
                <div className="space-y-3 rounded-xl bg-[#070709] p-4 hairline">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-[#E5A93C]">
                    Playback Sources (Priority: Bunny HLS -&gt; Direct MP4 -&gt; Official YouTube)
                  </p>
                  <div>
                    <label htmlFor="f-bunny" className="block text-xs font-semibold text-[#F5F2EB]">
                      Bunny Stream Video GUID or HLS Path (100% Native Ad-Free Adaptive 1080p)
                    </label>
                    <input
                      id="f-bunny"
                      value={bunnyVideoGuid}
                      onChange={(e) => setBunnyVideoGuid(e.target.value)}
                      placeholder="e.g. 548789ea-d0d7-4f12-9a11-123456789abc"
                      className="mt-1 h-11 w-full rounded-md border border-white/15 bg-[#101015] px-3 font-mono text-xs text-[#F5F2EB]"
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label htmlFor="f-mp4" className="block text-xs font-semibold text-[#F5F2EB]">
                        Direct HTTPS MP4 URL (Optional)
                      </label>
                      <input
                        id="f-mp4"
                        value={directMp4Url}
                        onChange={(e) => setDirectMp4Url(e.target.value)}
                        placeholder="https://..."
                        className="mt-1 h-11 w-full rounded-md border border-white/15 bg-[#101015] px-3 font-mono text-xs text-[#F5F2EB]"
                      />
                    </div>
                    <div>
                      <label htmlFor="f-yt" className="block text-xs font-semibold text-[#F5F2EB]">
                        Official YouTube ID or URL (Optional)
                      </label>
                      <input
                        id="f-yt"
                        value={youtubeId}
                        onChange={(e) => setYoutubeId(e.target.value)}
                        placeholder="e.g. kNw8V_Fkw28"
                        className="mt-1 h-11 w-full rounded-md border border-white/15 bg-[#101015] px-3 font-mono text-xs text-[#F5F2EB]"
                      />
                    </div>
                  </div>
                </div>

                {/* Subtitles Builder */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#F5F2EB]">
                      WebVTT Subtitles (.vtt URLs)
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setSubtitles((prev) => [
                          ...prev,
                          { langCode: 'id', label: 'Bahasa Indonesia', vttUrl: '' },
                        ])
                      }
                      className="inline-flex h-9 items-center gap-1 rounded-md border border-white/15 px-3 text-xs font-semibold text-[#E5A93C] hover:border-[#E5A93C]/50"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Add Subtitle</span>
                    </button>
                  </div>
                  {subtitles.map((sub, idx) => (
                    <div key={idx} className="grid grid-cols-12 gap-2">
                      <input
                        value={sub.langCode}
                        onChange={(e) =>
                          setSubtitles((prev) =>
                            prev.map((s, i) => (i === idx ? { ...s, langCode: e.target.value } : s))
                          )
                        }
                        placeholder="id"
                        className="col-span-2 h-10 rounded-md border border-white/15 bg-[#070709] px-2 font-mono text-xs text-[#F5F2EB]"
                      />
                      <input
                        value={sub.label}
                        onChange={(e) =>
                          setSubtitles((prev) =>
                            prev.map((s, i) => (i === idx ? { ...s, label: e.target.value } : s))
                          )
                        }
                        placeholder="Bahasa Indonesia"
                        className="col-span-3 h-10 rounded-md border border-white/15 bg-[#070709] px-2 text-xs text-[#F5F2EB]"
                      />
                      <input
                        value={sub.vttUrl}
                        onChange={(e) =>
                          setSubtitles((prev) =>
                            prev.map((s, i) => (i === idx ? { ...s, vttUrl: e.target.value } : s))
                          )
                        }
                        placeholder="https://vz-...b-cdn.net/.../id.vtt"
                        className="col-span-6 h-10 rounded-md border border-white/15 bg-[#070709] px-2 font-mono text-xs text-[#F5F2EB]"
                      />
                      <button
                        type="button"
                        aria-label="Remove subtitle"
                        onClick={() => setSubtitles((prev) => prev.filter((_, i) => i !== idx))}
                        className="col-span-1 inline-flex h-10 items-center justify-center rounded-md border border-white/15 text-[#A6A29A] hover:text-[#D9465F]"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>

                {/* Rights & Metadata */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="f-lic" className="block text-xs font-semibold text-[#F5F2EB]">
                      License Category *
                    </label>
                    <select
                      id="f-lic"
                      value={licenseType}
                      onChange={(e) => setLicenseType(e.target.value)}
                      className="mt-1 h-11 w-full rounded-md border border-white/15 bg-[#070709] px-3 text-xs text-[#F5F2EB]"
                    >
                      {LICENSE_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="f-holder" className="block text-xs font-semibold text-[#F5F2EB]">
                      Rights Holder / Studio *
                    </label>
                    <input
                      id="f-holder"
                      required
                      value={rightsHolderName}
                      onChange={(e) => setRightsHolderName(e.target.value)}
                      placeholder="Studio or Filmmaker Name"
                      className="mt-1 h-11 w-full rounded-md border border-white/15 bg-[#070709] px-3 text-sm text-[#F5F2EB]"
                    />
                  </div>
                  <div>
                    <label htmlFor="f-poster" className="block text-xs font-semibold text-[#F5F2EB]">
                      TMDB Poster Path
                    </label>
                    <input
                      id="f-poster"
                      value={posterPath}
                      onChange={(e) => setPosterPath(e.target.value)}
                      placeholder="/poster.jpg"
                      className="mt-1 h-11 w-full rounded-md border border-white/15 bg-[#070709] px-3 font-mono text-xs text-[#F5F2EB]"
                    />
                  </div>
                  <div>
                    <label htmlFor="f-backdrop" className="block text-xs font-semibold text-[#F5F2EB]">
                      TMDB Backdrop Path
                    </label>
                    <input
                      id="f-backdrop"
                      value={backdropPath}
                      onChange={(e) => setBackdropPath(e.target.value)}
                      placeholder="/backdrop.jpg"
                      className="mt-1 h-11 w-full rounded-md border border-white/15 bg-[#070709] px-3 font-mono text-xs text-[#F5F2EB]"
                    />
                  </div>
                  <div>
                    <label htmlFor="f-genres" className="block text-xs font-semibold text-[#F5F2EB]">
                      Genres (comma separated)
                    </label>
                    <input
                      id="f-genres"
                      value={genresText}
                      onChange={(e) => setGenresText(e.target.value)}
                      className="mt-1 h-11 w-full rounded-md border border-white/15 bg-[#070709] px-3 text-sm text-[#F5F2EB]"
                    />
                  </div>
                  <div>
                    <label htmlFor="f-status" className="block text-xs font-semibold text-[#F5F2EB]">
                      Publish Status
                    </label>
                    <select
                      id="f-status"
                      value={status}
                      onChange={(e) => setStatus(e.target.value as 'PUBLISHED' | 'DRAFT' | 'TAKEDOWN')}
                      className="mt-1 h-11 w-full rounded-md border border-white/15 bg-[#070709] px-3 text-sm text-[#F5F2EB]"
                    >
                      <option value="PUBLISHED">PUBLISHED (Live on /watch)</option>
                      <option value="DRAFT">DRAFT (Hidden)</option>
                      <option value="TAKEDOWN">TAKEDOWN (Blocked)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="f-syn-en" className="block text-xs font-semibold text-[#F5F2EB]">
                    Synopsis (English)
                  </label>
                  <textarea
                    id="f-syn-en"
                    rows={2}
                    value={synopsisEn}
                    onChange={(e) => setSynopsisEn(e.target.value)}
                    className="mt-1 w-full rounded-md border border-white/15 bg-[#070709] p-3 text-xs text-[#F5F2EB]"
                  />
                </div>
                <div>
                  <label htmlFor="f-syn-id" className="block text-xs font-semibold text-[#F5F2EB]">
                    Sinopsis (Bahasa Indonesia)
                  </label>
                  <textarea
                    id="f-syn-id"
                    rows={2}
                    value={synopsisId}
                    onChange={(e) => setSynopsisId(e.target.value)}
                    className="mt-1 w-full rounded-md border border-white/15 bg-[#070709] p-3 text-xs text-[#F5F2EB]"
                  />
                </div>

                {/* Mood Tags + Featured */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {MOOD_OPTIONS.map((tag) => {
                      const active = moodTags.includes(tag);
                      return (
                        <button
                          key={tag}
                          type="button"
                          onClick={() =>
                            setMoodTags((prev) =>
                              prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
                            )
                          }
                          className={`rounded-full px-3 py-1 font-mono text-[11px] ${
                            active
                              ? 'bg-[#E5A93C] font-bold text-[#09090B]'
                              : 'bg-[#070709] text-[#A6A29A] hairline'
                          }`}
                        >
                          #{tag}
                        </button>
                      );
                    })}
                  </div>

                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#F5F2EB]">
                    <input
                      type="checkbox"
                      checked={featured}
                      onChange={(e) => setFeatured(e.target.checked)}
                      className="h-4 w-4 accent-[#E5A93C]"
                    />
                    <span>Feature on Homepage</span>
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-md bg-[#E5A93C] px-6 text-sm font-bold text-[#09090B] hover:bg-[#F2BE5C] disabled:opacity-50"
                >
                  {saving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                  <span>{saving ? 'Saving to Cloud DB...' : 'Save & Publish Film Asset'}</span>
                </button>
              </form>
            </div>

            {/* Right: Live Neon DB Assets List */}
            <div className="space-y-4 lg:col-span-5">
              <h2 className="text-lg font-bold text-[#F5F2EB]">
                Cloud DB Screening Assets ({assets.length})
              </h2>

              {assets.length === 0 ? (
                <div className="rounded-2xl bg-[#101015] p-8 text-center text-xs text-[#A6A29A] hairline">
                  No custom films saved in Cloud DB yet. Use the form on the left to add a new modern
                  film or attach a Bunny Stream Video GUID to any built-in title.
                </div>
              ) : (
                <div className="space-y-3">
                  {assets.map((asset) => (
                    <div
                      key={asset.id}
                      className="space-y-3 rounded-xl bg-[#101015] p-4 hairline"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-bold text-[#F5F2EB]">
                            {asset.title}{' '}
                            <span className="font-mono text-xs font-normal text-[#A6A29A]">
                              ({asset.releaseYear})
                            </span>
                          </p>
                          <p className="font-mono text-[11px] text-[#9A968E]">
                            /{asset.slug} · {asset.strand} ·{' '}
                            {asset.hlsMasterPath
                              ? 'Bunny HLS'
                              : asset.directMp4Url
                                ? 'Direct MP4'
                                : 'Official Studio'}
                          </p>
                        </div>
                        <span
                          className={`rounded px-2 py-0.5 font-mono text-[10px] font-bold ${
                            asset.status === 'PUBLISHED'
                              ? 'bg-[#E5A93C]/20 text-[#E5A93C]'
                              : asset.status === 'TAKEDOWN'
                                ? 'bg-[#D9465F]/20 text-[#D9465F]'
                                : 'bg-white/10 text-[#A6A29A]'
                          }`}
                        >
                          {asset.status}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => loadDbAssetIntoForm(asset)}
                          className="rounded-md border border-white/15 px-3 py-1.5 text-xs font-semibold text-[#F5F2EB] hover:border-[#E5A93C]/50 hover:text-[#E5A93C]"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleToggleStatus(
                              asset,
                              asset.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED'
                            )
                          }
                          className="rounded-md border border-white/15 px-3 py-1.5 text-xs font-semibold text-[#A6A29A] hover:text-[#F5F2EB]"
                        >
                          {asset.status === 'PUBLISHED' ? 'Unpublish' : 'Publish'}
                        </button>
                        <Link
                          href={`/watch/${asset.slug}`}
                          className="rounded-md border border-white/15 px-3 py-1.5 text-xs font-semibold text-[#E5A93C] hover:underline"
                        >
                          Preview
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDeleteAsset(asset)}
                          className="ml-auto rounded-md border border-[#D9465F]/30 px-2.5 py-1.5 text-xs text-[#D9465F] hover:bg-[#D9465F]/10"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: CREATOR SUBMISSIONS QUEUE */}
        {activeTab === 'submissions' && (
          <div className="space-y-4">
            {submissions.length === 0 ? (
              <div className="rounded-2xl bg-[#101015] p-10 text-center text-sm text-[#A6A29A] hairline">
                No filmmaker submissions received yet. Share{' '}
                <code className="text-[#E5A93C]">https://moveihub.vercel.app/creators</code> with
                indie filmmakers to populate this queue.
              </div>
            ) : (
              submissions.map((sub) => (
                <article
                  key={sub.id}
                  className="space-y-4 rounded-2xl bg-[#101015] p-6 hairline"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="font-mono text-xs text-[#E5A93C]">
                        {sub.studioName} · {sub.creatorEmail}
                      </p>
                      <h3 className="mt-1 text-xl font-bold text-[#F5F2EB]">
                        {sub.filmTitle} ({sub.releaseYear})
                      </h3>
                      <p className="mt-1 font-mono text-xs text-[#A6A29A]">
                        {sub.runtimeMinutes} min · {sub.country} · {sub.genre} ·{' '}
                        {sub.licensePreference}
                      </p>
                    </div>
                    <span className="rounded-md bg-white/10 px-3 py-1 font-mono text-xs font-bold text-[#F5F2EB]">
                      {sub.reviewStatus}
                    </span>
                  </div>

                  <p className="max-w-3xl text-sm leading-relaxed text-[#D4D0C8]">{sub.synopsis}</p>

                  <div className="flex flex-wrap items-center gap-2.5 border-t border-white/[0.08] pt-4">
                    <a
                      href={sub.screenerUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-10 items-center gap-1.5 rounded-md border border-white/15 px-3.5 text-xs font-semibold text-[#E5A93C] hover:border-[#E5A93C]/50"
                    >
                      <span>Open Private Screener</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>

                    <button
                      type="button"
                      onClick={() => promoteSubmissionToCatalog(sub)}
                      className="inline-flex min-h-10 items-center rounded-md bg-[#E5A93C] px-3.5 text-xs font-bold text-[#09090B] hover:bg-[#F2BE5C]"
                    >
                      Promote to Catalog Form
                    </button>

                    {(['UNDER_REVIEW', 'APPROVED', 'REJECTED'] as const).map((nextSt) => (
                      <button
                        key={nextSt}
                        type="button"
                        onClick={() => handleUpdateSubmissionStatus(sub, nextSt)}
                        className={`inline-flex min-h-10 items-center rounded-md border px-3 text-xs font-semibold ${
                          sub.reviewStatus === nextSt
                            ? 'border-[#E5A93C] bg-[#E5A93C]/15 text-[#E5A93C]'
                            : 'border-white/15 text-[#A6A29A] hover:text-[#F5F2EB]'
                        }`}
                      >
                        {nextSt}
                      </button>
                    ))}
                  </div>
                </article>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
