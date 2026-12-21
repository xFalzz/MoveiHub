'use client';

import { useState } from 'react';
import { AlertCircle, CheckCircle2, Film, Loader2, ShieldCheck } from 'lucide-react';
import { usePreferences } from '@/components/providers/PreferencesProvider';

interface SubmissionResult {
  referenceId: string;
  persisted: boolean;
  status: string;
}

export function CreatorSubmissionForm() {
  const { locale } = usePreferences();

  const [creatorEmail, setCreatorEmail] = useState('');
  const [studioName, setStudioName] = useState('');
  const [filmTitle, setFilmTitle] = useState('');
  const [releaseYear, setReleaseYear] = useState('2025');
  const [runtimeMinutes, setRuntimeMinutes] = useState('15');
  const [country, setCountry] = useState(locale === 'id' ? 'Indonesia' : '');
  const [genre, setGenre] = useState('');
  const [screenerUrl, setScreenerUrl] = useState('');
  const [synopsis, setSynopsis] = useState('');
  const [licensePreference, setLicensePreference] = useState<
    'DIRECT_NON_EXCLUSIVE' | 'CC_BY' | 'STUDIO_FREE'
  >('DIRECT_NON_EXCLUSIVE');
  const [rightsDeclarationAccepted, setRightsDeclarationAccepted] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [result, setResult] = useState<SubmissionResult | null>(null);

  const t =
    locale === 'id'
      ? {
          heading: 'Formulir Pendaftaran Film Kreator',
          sub: 'Kirimkan tautan screener pribadi (HTTPS) untuk kurasi Ruang Tayang 0% Iklan MoveiHub.',
          email: 'Email Resmi Kreator / Studio',
          studio: 'Nama Studio / Rumah Produksi / Sutradara',
          title: 'Judul Film',
          year: 'Tahun Rilis',
          runtime: 'Durasi (menit)',
          country: 'Negara Produksi',
          genre: 'Genre Utama',
          screener: 'Tautan Screener Pribadi (HTTPS: Vimeo, Google Drive, atau Frame.io)',
          license: 'Model Lisensi Pilihan',
          licenseDirect: 'Lisensi Langsung Non-Eksklusif (Bagi Hasil 70% Kreator / 30% Platform)',
          licenseStudio: 'Penayangan Gratis Resmi Studio (Promosi & Portofolio)',
          licenseCc: 'Creative Commons CC BY 4.0 (Terbuka dengan Atribusi Penuh)',
          synopsis: 'Sinopsis Singkat & Riwayat Festival (minimal 20 karakter)',
          declaration:
            'Saya menyatakan secara sah bahwa saya adalah pemegang hak cipta atau perwakilan resmi atas film ini, seluruh musik dan arsip di dalamnya telah memiliki izin tayang, dan saya menyetujui peninjauan kurasi non-eksklusif MoveiHub.',
          submit: 'Kirim Pendaftaran Film',
          submitting: 'Mengirim pendaftaran...',
          successTitle: 'Pendaftaran Film Berhasil Diterima',
          successBody:
            'Tim kurasi MoveiHub akan meninjau screener Anda dalam 5 hingga 7 hari kerja. Simpan nomor referensi berikut untuk korespondensi.',
          refLabel: 'Nomor Referensi',
          submitAnother: 'Daftarkan Judul Lain',
          networkErr: 'Gagal terhubung ke server. Periksa koneksi Anda dan coba kirim ulang.',
        }
      : {
          heading: 'Filmmaker & Studio Submission Form',
          sub: 'Submit a private HTTPS screener link for MoveiHub Zero-Ad Screening Room curation.',
          email: 'Official Creator or Studio Email',
          studio: 'Studio, Production House, or Director Name',
          title: 'Film Title',
          year: 'Release Year',
          runtime: 'Runtime (minutes)',
          country: 'Country of Production',
          genre: 'Primary Genre',
          screener: 'Private Screener Link (HTTPS: Vimeo, Google Drive, or Frame.io)',
          license: 'Preferred Licensing Model',
          licenseDirect: 'Direct Non-Exclusive License (70% Creator / 30% Platform Net Share)',
          licenseStudio: 'Official Free Studio Screening (Audience Reach & Showcase)',
          licenseCc: 'Creative Commons CC BY 4.0 (Open License with Full Attribution)',
          synopsis: 'Short Synopsis & Festival Laurels (at least 20 characters)',
          declaration:
            'I legally certify that I own or represent the full exhibition rights to this film, all music and archival assets are cleared, and I consent to MoveiHub\'s non-exclusive editorial review.',
          submit: 'Submit Film for Review',
          submitting: 'Submitting screening package...',
          successTitle: 'Submission Received',
          successBody:
            'MoveiHub\'s curation team reviews incoming screeners within 5 to 7 business days. Keep this reference code for follow-up correspondence.',
          refLabel: 'Reference ID',
          submitAnother: 'Submit Another Film',
          networkErr: 'Network interruption. Your entries have been preserved; please try again.',
        };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setFieldErrors({});
    setSubmitting(true);

    try {
      const res = await fetch('/api/creators/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          creatorEmail,
          studioName,
          filmTitle,
          releaseYear: Number(releaseYear),
          runtimeMinutes: Number(runtimeMinutes),
          country,
          genre,
          screenerUrl,
          synopsis,
          licensePreference,
          rightsDeclarationAccepted,
        }),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        referenceId?: string;
        persisted?: boolean;
        status?: string;
        error?: string;
        fieldErrors?: Record<string, string[]>;
      };

      if (!res.ok || !data.ok || !data.referenceId) {
        setErrorMsg(data.error || t.networkErr);
        if (data.fieldErrors) setFieldErrors(data.fieldErrors);
        setSubmitting(false);
        return;
      }

      setResult({
        referenceId: data.referenceId,
        persisted: Boolean(data.persisted),
        status: data.status ?? 'RECEIVED',
      });
      setSubmitting(false);
    } catch {
      setErrorMsg(t.networkErr);
      setSubmitting(false);
    }
  }

  if (result) {
    return (
      <div
        role="status"
        className="space-y-5 rounded-2xl bg-[#101015] p-8 text-center hairline-gold"
      >
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#10B981]/15 text-[#10B981]">
          <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
        </div>
        <h2 className="text-2xl font-bold text-[#F5F2EB]">{t.successTitle}</h2>
        <p className="mx-auto max-w-lg text-sm leading-relaxed text-[#A6A29A]">{t.successBody}</p>
        <div className="mx-auto inline-flex flex-col items-center rounded-xl bg-[#070709] px-6 py-4 hairline">
          <span className="font-mono text-[11px] uppercase tracking-wider text-[#9A968E]">
            {t.refLabel}
          </span>
          <span className="mt-1 font-mono text-xl font-bold tracking-wider text-[#E5A93C]">
            {result.referenceId}
          </span>
        </div>
        <div>
          <button
            type="button"
            onClick={() => {
              setResult(null);
              setFilmTitle('');
              setScreenerUrl('');
              setSynopsis('');
              setRightsDeclarationAccepted(false);
            }}
            className="inline-flex min-h-11 items-center rounded-md border border-white/15 bg-white/[0.04] px-5 text-xs font-semibold text-[#F5F2EB] hover:border-[#E5A93C]/50 hover:text-[#E5A93C]"
          >
            {t.submitAnother}
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-6 rounded-2xl bg-[#101015] p-6 hairline sm:p-8"
    >
      <div>
        <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#E5A93C]">
          <Film className="h-4 w-4" aria-hidden="true" />
          <span>MoveiHub Screening Submission</span>
        </div>
        <h2 className="mt-1.5 text-2xl font-bold text-[#F5F2EB]">{t.heading}</h2>
        <p className="mt-1 text-sm text-[#A6A29A]">{t.sub}</p>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-[#D9465F]/40 bg-[#D9465F]/10 p-4 text-xs text-[#F5F2EB]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#D9465F]" aria-hidden="true" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="creator-email" className="block text-xs font-semibold text-[#F5F2EB]">
            {t.email} *
          </label>
          <input
            id="creator-email"
            type="email"
            required
            autoComplete="email"
            value={creatorEmail}
            onChange={(e) => setCreatorEmail(e.target.value)}
            placeholder="producer@studio.com"
            className="mt-1.5 h-11 w-full rounded-md border border-white/15 bg-[#070709] px-3.5 text-sm text-[#F5F2EB] placeholder-[#9A968E] focus:border-[#E5A93C] focus:outline-none"
          />
          {fieldErrors.creatorEmail && (
            <p className="mt-1 text-xs text-[#D9465F]">{fieldErrors.creatorEmail[0]}</p>
          )}
        </div>

        <div>
          <label htmlFor="studio-name" className="block text-xs font-semibold text-[#F5F2EB]">
            {t.studio} *
          </label>
          <input
            id="studio-name"
            type="text"
            required
            autoComplete="organization"
            value={studioName}
            onChange={(e) => setStudioName(e.target.value)}
            placeholder="Nusantara Picture House"
            className="mt-1.5 h-11 w-full rounded-md border border-white/15 bg-[#070709] px-3.5 text-sm text-[#F5F2EB] placeholder-[#9A968E] focus:border-[#E5A93C] focus:outline-none"
          />
          {fieldErrors.studioName && (
            <p className="mt-1 text-xs text-[#D9465F]">{fieldErrors.studioName[0]}</p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="film-title" className="block text-xs font-semibold text-[#F5F2EB]">
            {t.title} *
          </label>
          <input
            id="film-title"
            type="text"
            required
            value={filmTitle}
            onChange={(e) => setFilmTitle(e.target.value)}
            placeholder="Midnight Projection"
            className="mt-1.5 h-11 w-full rounded-md border border-white/15 bg-[#070709] px-3.5 text-sm text-[#F5F2EB] placeholder-[#9A968E] focus:border-[#E5A93C] focus:outline-none"
          />
          {fieldErrors.filmTitle && (
            <p className="mt-1 text-xs text-[#D9465F]">{fieldErrors.filmTitle[0]}</p>
          )}
        </div>

        <div>
          <label htmlFor="release-year" className="block text-xs font-semibold text-[#F5F2EB]">
            {t.year} *
          </label>
          <input
            id="release-year"
            type="number"
            inputMode="numeric"
            min={1900}
            max={2030}
            required
            value={releaseYear}
            onChange={(e) => setReleaseYear(e.target.value)}
            className="mt-1.5 h-11 w-full rounded-md border border-white/15 bg-[#070709] px-3.5 font-mono text-sm tabular-nums text-[#F5F2EB] focus:border-[#E5A93C] focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="runtime-min" className="block text-xs font-semibold text-[#F5F2EB]">
            {t.runtime} *
          </label>
          <input
            id="runtime-min"
            type="number"
            inputMode="numeric"
            min={1}
            max={400}
            required
            value={runtimeMinutes}
            onChange={(e) => setRuntimeMinutes(e.target.value)}
            className="mt-1.5 h-11 w-full rounded-md border border-white/15 bg-[#070709] px-3.5 font-mono text-sm tabular-nums text-[#F5F2EB] focus:border-[#E5A93C] focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="country" className="block text-xs font-semibold text-[#F5F2EB]">
            {t.country} *
          </label>
          <input
            id="country"
            type="text"
            required
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            placeholder="Indonesia"
            className="mt-1.5 h-11 w-full rounded-md border border-white/15 bg-[#070709] px-3.5 text-sm text-[#F5F2EB] placeholder-[#9A968E] focus:border-[#E5A93C] focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="genre" className="block text-xs font-semibold text-[#F5F2EB]">
            {t.genre} *
          </label>
          <input
            id="genre"
            type="text"
            required
            value={genre}
            onChange={(e) => setGenre(e.target.value)}
            placeholder="Drama, Thriller, Documentary"
            className="mt-1.5 h-11 w-full rounded-md border border-white/15 bg-[#070709] px-3.5 text-sm text-[#F5F2EB] placeholder-[#9A968E] focus:border-[#E5A93C] focus:outline-none"
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="screener-url" className="block text-xs font-semibold text-[#F5F2EB]">
            {t.screener} *
          </label>
          <input
            id="screener-url"
            type="url"
            required
            value={screenerUrl}
            onChange={(e) => setScreenerUrl(e.target.value)}
            placeholder="https://vimeo.com/..."
            className="mt-1.5 h-11 w-full rounded-md border border-white/15 bg-[#070709] px-3.5 text-sm text-[#F5F2EB] placeholder-[#9A968E] focus:border-[#E5A93C] focus:outline-none"
          />
          {fieldErrors.screenerUrl && (
            <p className="mt-1 text-xs text-[#D9465F]">{fieldErrors.screenerUrl[0]}</p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="license-pref" className="block text-xs font-semibold text-[#F5F2EB]">
            {t.license}
          </label>
          <select
            id="license-pref"
            value={licensePreference}
            onChange={(e) =>
              setLicensePreference(
                e.target.value as 'DIRECT_NON_EXCLUSIVE' | 'CC_BY' | 'STUDIO_FREE'
              )
            }
            className="mt-1.5 h-11 w-full rounded-md border border-white/15 bg-[#070709] px-3.5 text-sm text-[#F5F2EB] focus:border-[#E5A93C] focus:outline-none"
          >
            <option value="DIRECT_NON_EXCLUSIVE">{t.licenseDirect}</option>
            <option value="STUDIO_FREE">{t.licenseStudio}</option>
            <option value="CC_BY">{t.licenseCc}</option>
          </select>
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="synopsis" className="block text-xs font-semibold text-[#F5F2EB]">
            {t.synopsis} *
          </label>
          <textarea
            id="synopsis"
            rows={4}
            required
            minLength={20}
            maxLength={1500}
            value={synopsis}
            onChange={(e) => setSynopsis(e.target.value)}
            className="mt-1.5 w-full rounded-md border border-white/15 bg-[#070709] p-3.5 text-sm leading-relaxed text-[#F5F2EB] placeholder-[#9A968E] focus:border-[#E5A93C] focus:outline-none"
          />
          {fieldErrors.synopsis && (
            <p className="mt-1 text-xs text-[#D9465F]">{fieldErrors.synopsis[0]}</p>
          )}
        </div>
      </div>

      <label className="flex cursor-pointer items-start gap-3 rounded-xl bg-[#070709] p-4 hairline">
        <input
          type="checkbox"
          checked={rightsDeclarationAccepted}
          onChange={(e) => setRightsDeclarationAccepted(e.target.checked)}
          className="mt-0.5 h-5 w-5 shrink-0 accent-[#E5A93C]"
        />
        <span className="text-xs leading-relaxed text-[#D4D0C8]">{t.declaration}</span>
      </label>

      <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
        <p className="inline-flex items-center gap-1.5 text-xs text-[#A6A29A]">
          <ShieldCheck className="h-4 w-4 text-[#E5A93C]" aria-hidden="true" />
          <span>
            {locale === 'id'
              ? 'Penayangan 100% Bebas Iklan · Hak Cipta Tetap Milik Kreator'
              : '100% Ad-Free Screening · Creators Retain Full Copyright'}
          </span>
        </p>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex min-h-12 items-center gap-2 rounded-md bg-[#E5A93C] px-6 text-sm font-bold text-[#09090B] transition-colors hover:bg-[#F2BE5C] disabled:opacity-50"
        >
          {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          <span>{submitting ? t.submitting : t.submit}</span>
        </button>
      </div>
    </form>
  );
}
