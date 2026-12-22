import type { Metadata } from 'next';
import { getRequestPreferences } from '@/lib/i18n/server';
import { LegalDocumentShell } from '@/components/legal/LegalDocumentShell';
import { getPrivacyDocument } from '@/lib/legal/privacy-content';

export const metadata: Metadata = {
  title: 'Privacy Policy | MoveiHub',
  description:
    'MoveiHub Privacy Policy aligned with Indonesian PDP Law No. 27/2022, GDPR, and CCPA — Local-First Vault, zero ad-tech tracking, PWA caching disclosures, and automated retention schedules.',
  alternates: { canonical: '/legal/privacy' },
  openGraph: {
    title: 'Privacy Policy | MoveiHub',
    description:
      'Local-first privacy architecture, zero ad-tech surveillance, automated data retention schedules, and UU PDP / GDPR data subject rights.',
    type: 'article',
    url: '/legal/privacy',
  },
};

export default async function PrivacyPage() {
  const { locale } = await getRequestPreferences();
  const doc = getPrivacyDocument(locale);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: doc.title,
    description: doc.subtitle,
    inLanguage: locale === 'id' ? 'id-ID' : 'en-US',
    url: 'https://moveihub.vercel.app/legal/privacy',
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
