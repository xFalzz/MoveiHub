import type { Metadata } from 'next';
import { getRequestPreferences } from '@/lib/i18n/server';
import { getDictionary } from '@/lib/i18n/dictionaries';

export const metadata: Metadata = {
  title: 'Privacy Policy | MoveiHub',
  description: 'How MoveiHub handles regional preferences, local vault storage, and MoveiBot interactions.',
  alternates: { canonical: '/legal/privacy' },
};

export default async function PrivacyPage() {
  const { locale } = await getRequestPreferences();
  const dict = getDictionary(locale);

  return (
    <div className="min-h-screen bg-[#070709] pt-28 pb-16">
      <article className="mx-auto max-w-3xl space-y-6 px-4 sm:px-6 lg:px-10">
        <header className="border-b border-white/[0.08] pb-6">
          <h1 className="text-3xl font-extrabold text-[#F5F2EB] sm:text-4xl">
            {dict.legal.privacyTitle}
          </h1>
          <p className="mt-2 font-mono text-xs text-[#A6A29A]">{dict.legal.privacyDate}</p>
        </header>

        {dict.legal.privacySections.map((sec) => (
          <section key={sec.h} className="space-y-3 text-sm leading-relaxed text-[#D4D0C8]">
            <h2 className="text-lg font-bold text-[#F5F2EB]">{sec.h}</h2>
            <p>{sec.p}</p>
          </section>
        ))}
      </article>
    </div>
  );
}
