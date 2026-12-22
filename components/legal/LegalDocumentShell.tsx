import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  FileText,
  Mail,
  Scale,
  ShieldCheck,
} from 'lucide-react';
import type { Locale } from '@/lib/i18n/dictionaries';

export interface LegalTable {
  caption?: string;
  headers: string[];
  rows: string[][];
}

export interface LegalCallout {
  tone: 'gold' | 'crimson' | 'neutral';
  title: string;
  body: string;
}

export interface LegalSection {
  id: string;
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  table?: LegalTable;
  callout?: LegalCallout;
}

export interface LegalDocumentData {
  slug: 'privacy' | 'terms' | 'copyright';
  eyebrow: string;
  title: string;
  subtitle: string;
  effectiveDate: string;
  version: string;
  jurisdiction: string;
  executiveSummaryTitle: string;
  executiveSummary: string;
  highlights: { label: string; value: string }[];
  sections: LegalSection[];
  contactCard: {
    title: string;
    body: string;
    emailLabel: string;
    email: string;
    slaNote: string;
  };
}

interface LegalDocumentShellProps {
  doc: LegalDocumentData;
  locale: Locale;
}

export function LegalDocumentShell({ doc, locale }: LegalDocumentShellProps) {
  const navItems: { slug: LegalDocumentData['slug']; href: string; label: string }[] =
    locale === 'id'
      ? [
          { slug: 'privacy', href: '/legal/privacy', label: 'Kebijakan Privasi' },
          { slug: 'terms', href: '/legal/terms', label: 'Ketentuan Layanan' },
          { slug: 'copyright', href: '/legal/copyright', label: 'Hak Cipta & Takedown' },
        ]
      : [
          { slug: 'privacy', href: '/legal/privacy', label: 'Privacy Policy' },
          { slug: 'terms', href: '/legal/terms', label: 'Terms of Service' },
          { slug: 'copyright', href: '/legal/copyright', label: 'Copyright & Takedown' },
        ];

  const Icon =
    doc.slug === 'privacy' ? ShieldCheck : doc.slug === 'terms' ? Scale : FileText;

  const tocLabel = locale === 'id' ? 'Daftar Isi Dokumen' : 'On This Page';
  const homeLabel = locale === 'id' ? 'Beranda' : 'Home';
  const legalLabel = locale === 'id' ? 'Pusat Legal' : 'Legal Center';
  const ctaWatch = locale === 'id' ? 'Buka Ruang Tayang' : 'Open Screening Room';
  const ctaCreators = locale === 'id' ? 'Portal Kreator' : 'Creator Portal';

  return (
    <div className="min-h-screen bg-[#070709] pt-24 pb-24 sm:pt-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-10">
        {/* Breadcrumb + Cross-Document Switcher */}
        <div
          data-no-print="true"
          className="mb-8 flex flex-col gap-4 border-b border-white/[0.08] pb-5 sm:flex-row sm:items-center sm:justify-between"
        >
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 font-mono text-xs text-[#A6A29A]">
            <Link href="/" className="transition-colors hover:text-[#E5A93C]">
              {homeLabel}
            </Link>
            <span aria-hidden="true">/</span>
            <span>{legalLabel}</span>
            <span aria-hidden="true">/</span>
            <span className="text-[#F5F2EB]">{doc.title}</span>
          </nav>

          <div className="flex flex-wrap gap-2" role="navigation" aria-label="Legal documents">
            {navItems.map((item) => {
              const active = item.slug === doc.slug;
              return (
                <Link
                  key={item.slug}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={`inline-flex min-h-9 items-center rounded-full px-3.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'border border-[#E5A93C]/50 bg-[#E5A93C]/15 text-[#E5A93C]'
                      : 'border border-white/[0.1] bg-white/[0.03] text-[#C9C5BC] hover:border-white/25 hover:text-[#F5F2EB]'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>

        {/* Document Hero Header */}
        <header className="rounded-2xl border border-white/[0.08] bg-gradient-to-br from-[#0F1014] via-[#0B0C10] to-[#08090C] p-6 sm:p-8 lg:p-10">
          <p className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-[#E5A93C]">
            <Icon className="h-4 w-4" aria-hidden="true" />
            <span>{doc.eyebrow}</span>
          </p>

          <h1 className="mt-3 font-serif text-3xl font-bold tracking-tight text-[#F5F2EB] sm:text-4xl lg:text-5xl">
            {doc.title}
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[#C9C5BC] sm:text-base">
            {doc.subtitle}
          </p>

          {/* Metadata Strip */}
          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 border-t border-white/[0.08] pt-5 font-mono text-xs text-[#A6A29A]">
            <span>{doc.effectiveDate}</span>
            <span aria-hidden="true" className="hidden sm:inline">
              ·
            </span>
            <span>{doc.version}</span>
            <span aria-hidden="true" className="hidden sm:inline">
              ·
            </span>
            <span className="text-[#E5A93C]/90">{doc.jurisdiction}</span>
          </div>

          {/* Executive Key Guarantees Strip */}
          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {doc.highlights.map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-white/[0.07] bg-black/35 px-4 py-3"
              >
                <p className="font-mono text-[11px] uppercase tracking-wider text-[#9A968E]">
                  {item.label}
                </p>
                <p className="mt-1 text-sm font-semibold text-[#F5F2EB]">{item.value}</p>
              </div>
            ))}
          </div>
        </header>

        {/* Executive Summary Box */}
        <section className="mt-6 rounded-xl border border-[#E5A93C]/25 bg-[#E5A93C]/[0.06] p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#E5A93C]" aria-hidden="true" />
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wider text-[#E5A93C]">
                {doc.executiveSummaryTitle}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[#E4E0D8]">
                {doc.executiveSummary}
              </p>
            </div>
          </div>
        </section>

        {/* Mobile Quick Jump TOC */}
        <details
          data-no-print="true"
          className="mt-6 rounded-xl border border-white/[0.08] bg-[#0F1014] p-4 lg:hidden"
        >
          <summary className="cursor-pointer font-mono text-xs font-semibold uppercase tracking-wider text-[#E5A93C]">
            {tocLabel} ({doc.sections.length})
          </summary>
          <ol className="mt-3 space-y-2 border-t border-white/[0.06] pt-3 text-xs text-[#C9C5BC]">
            {doc.sections.map((sec) => (
              <li key={sec.id}>
                <a href={`#${sec.id}`} className="block py-1 hover:text-[#E5A93C]">
                  {sec.heading}
                </a>
              </li>
            ))}
          </ol>
        </details>

        {/* Main 2-Column Legal Layout */}
        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-[260px_minmax(0,1fr)]">
          {/* Desktop Sticky TOC */}
          <aside data-no-print="true" className="hidden lg:block">
            <div className="sticky top-28 rounded-xl border border-white/[0.08] bg-[#0F1014] p-5">
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#E5A93C]">
                {tocLabel}
              </p>
              <nav aria-label="Document sections" className="mt-4">
                <ol className="space-y-2 text-xs leading-snug text-[#A6A29A]">
                  {doc.sections.map((sec) => (
                    <li key={sec.id}>
                      <a
                        href={`#${sec.id}`}
                        className="block rounded-md px-2 py-1.5 transition-colors hover:bg-white/[0.04] hover:text-[#F5F2EB]"
                      >
                        {sec.heading}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            </div>
          </aside>

          {/* Main Clauses Column */}
          <article className="space-y-10">
            {doc.sections.map((sec) => (
              <section
                key={sec.id}
                id={sec.id}
                className="scroll-mt-28 space-y-4 border-b border-white/[0.07] pb-9 last:border-b-0"
              >
                <h2 className="font-serif text-xl font-bold text-[#F5F2EB] sm:text-2xl">
                  {sec.heading}
                </h2>

                {sec.paragraphs.map((paragraph, idx) => (
                  <p key={idx} className="text-sm leading-7 text-[#D4D0C8] sm:text-[15px]">
                    {paragraph}
                  </p>
                ))}

                {sec.bullets && sec.bullets.length > 0 && (
                  <ul className="space-y-2.5 pl-1 text-sm leading-6 text-[#D4D0C8]">
                    {sec.bullets.map((bullet, idx) => (
                      <li key={idx} className="flex items-start gap-3">
                        <span
                          aria-hidden="true"
                          className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#E5A93C]"
                        />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {sec.table && (
                  <div className="mt-4 overflow-x-auto rounded-xl border border-white/[0.08] bg-[#0F1014]">
                    <table className="w-full min-w-[540px] border-collapse text-left text-xs sm:text-sm">
                      {sec.table.caption && (
                        <caption className="border-b border-white/[0.06] px-4 py-2.5 text-left font-mono text-[11px] uppercase tracking-wider text-[#A6A29A]">
                          {sec.table.caption}
                        </caption>
                      )}
                      <thead>
                        <tr className="border-b border-white/[0.08] bg-white/[0.02]">
                          {sec.table.headers.map((header) => (
                            <th
                              key={header}
                              className="px-4 py-3 font-mono text-[11px] font-bold uppercase tracking-wider text-[#E5A93C]"
                            >
                              {header}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/[0.06] text-[#D4D0C8]">
                        {sec.table.rows.map((row, rIdx) => (
                          <tr key={rIdx} className="hover:bg-white/[0.02]">
                            {row.map((cell, cIdx) => (
                              <td
                                key={cIdx}
                                className={`px-4 py-3 align-top leading-relaxed ${
                                  cIdx === 0 ? 'font-semibold text-[#F5F2EB]' : ''
                                }`}
                              >
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {sec.callout && (
                  <div
                    className={`rounded-xl border p-4 sm:p-5 ${
                      sec.callout.tone === 'crimson'
                        ? 'border-[#D94848]/35 bg-[#D94848]/[0.08]'
                        : sec.callout.tone === 'gold'
                          ? 'border-[#E5A93C]/30 bg-[#E5A93C]/[0.07]'
                          : 'border-white/[0.1] bg-[#0F1014]'
                    }`}
                  >
                    <p
                      className={`font-mono text-xs font-bold uppercase tracking-wider ${
                        sec.callout.tone === 'crimson'
                          ? 'text-[#F28B8B]'
                          : sec.callout.tone === 'gold'
                            ? 'text-[#E5A93C]'
                            : 'text-[#F5F2EB]'
                      }`}
                    >
                      {sec.callout.title}
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#E4E0D8]">
                      {sec.callout.body}
                    </p>
                  </div>
                )}
              </section>
            ))}

            {/* Dedicated Contact & Legal Action Card */}
            <section className="rounded-2xl border border-white/[0.1] bg-[#0F1014] p-6 sm:p-8">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                <div className="space-y-2">
                  <h2 className="font-serif text-xl font-bold text-[#F5F2EB]">
                    {doc.contactCard.title}
                  </h2>
                  <p className="max-w-2xl text-sm leading-relaxed text-[#C9C5BC]">
                    {doc.contactCard.body}
                  </p>
                  <p className="font-mono text-xs text-[#A6A29A]">{doc.contactCard.slaNote}</p>
                </div>

                <a
                  href={`mailto:${doc.contactCard.email}`}
                  className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-lg bg-[#E5A93C] px-5 text-xs font-bold text-[#070709] transition-colors hover:bg-[#F2BE5C]"
                >
                  <Mail className="h-4 w-4" aria-hidden="true" />
                  <span>{doc.contactCard.emailLabel}</span>
                </a>
              </div>

              <div
                data-no-print="true"
                className="mt-6 flex flex-wrap gap-3 border-t border-white/[0.08] pt-5"
              >
                <Link
                  href="/watch"
                  className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-white/15 bg-white/[0.04] px-4 text-xs font-semibold text-[#F5F2EB] transition-colors hover:border-[#E5A93C]/50 hover:text-[#E5A93C]"
                >
                  <span>{ctaWatch}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                <Link
                  href="/creators"
                  className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-white/15 bg-white/[0.04] px-4 text-xs font-semibold text-[#F5F2EB] transition-colors hover:border-[#E5A93C]/50 hover:text-[#E5A93C]"
                >
                  <span>{ctaCreators}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </section>
          </article>
        </div>
      </div>
    </div>
  );
}
