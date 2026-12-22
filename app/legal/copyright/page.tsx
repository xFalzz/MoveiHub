import type { Metadata } from 'next';
import { getRequestPreferences } from '@/lib/i18n/server';
import { LegalDocumentShell } from '@/components/legal/LegalDocumentShell';
import { getCopyrightDocument } from '@/lib/legal/copyright-content';

export const metadata: Metadata = {
  title: 'Copyright Compliance & Takedown Policy | MoveiHub',
  description:
    'MoveiHub four-tier legal licensing matrix, database-enforced CC BY-NC-SA protection, 24-hour Notice-and-Takedown SLA under Indonesian Copyright Law No. 28/2014 & DMCA 17 U.S.C. § 512.',
  alternates: { canonical: '/legal/copyright' },
  openGraph: {
    title: 'Copyright Compliance & Takedown Policy | MoveiHub',
    description:
      '100% legal zero-ad cinema clearance architecture, 24-hour emergency takedown SLA, counter-notification rules, and repeat-infringer safeguards.',
    type: 'article',
    url: '/legal/copyright',
  },
};

export default async function CopyrightPolicyPage() {
  const { locale } = await getRequestPreferences();
  const doc = getCopyrightDocument(locale);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: doc.title,
    description: doc.subtitle,
    inLanguage: locale === 'id' ? 'id-ID' : 'en-US',
    url: 'https://moveihub.vercel.app/legal/copyright',
    dateModified: '2026-12-22',
    publisher: {
      '@type': 'Organization',
      name: 'MoveiHub',
      url: 'https://moveihub.vercel.app',
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <LegalDocumentShell doc={doc} locale={locale} />
    </>
  );
}
