import type { Metadata } from 'next';
import { getRequestPreferences } from '@/lib/i18n/server';
import { LegalDocumentShell } from '@/components/legal/LegalDocumentShell';
import { getTermsDocument } from '@/lib/legal/terms-content';

export const metadata: Metadata = {
  title: 'Terms of Service | MoveiHub',
  description:
    'MoveiHub Terms of Service governing Global Cinema Intelligence, the 100% legal Zero-Ad Screening Room, MoveiBot Concierge, 70/30 Creator Portal partnerships, and MIT developer SDK/CLI.',
  alternates: { canonical: '/legal/terms' },
  openGraph: {
    title: 'Terms of Service | MoveiHub',
    description:
      'Platform terms of use, 100% legal zero-ad streaming standards, acceptable use guardrails, and 70/30 independent creator revenue framework.',
    type: 'article',
    url: '/legal/terms',
  },
};

export default async function TermsPage() {
  const { locale } = await getRequestPreferences();
  const doc = getTermsDocument(locale);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: doc.title,
    description: doc.subtitle,
    inLanguage: locale === 'id' ? 'id-ID' : 'en-US',
    url: 'https://moveihub.vercel.app/legal/terms',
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
