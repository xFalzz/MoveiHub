import type { Metadata } from 'next';
import { getRequestPreferences } from '@/lib/i18n/server';
import { getDictionary } from '@/lib/i18n/dictionaries';

export const metadata: Metadata = {
  title: 'Terms of Service | MoveiHub',
  description: 'Terms governing use of MoveiHub cinema discovery, Watch Hub, and MoveiBot Concierge.',
  alternates: { canonical: '/legal/terms' },
};

export default async function TermsPage() {
  const { locale } = await getRequestPreferences();
  const dict = getDictionary(locale);

  return (
    <div className="min-h-screen bg-[#070709] pt-28 pb-16">
      <article className="mx-auto max-w-3xl space-y-6 px-4 sm:px-6 lg:px-10">
        <header className="border-b border-white/[0.08] pb-6">
          <h1 className="text-3xl font-extrabold text-[#F5F2EB] sm:text-4xl">
            {dict.legal.termsTitle}
          </h1>
          <p className="mt-2 font-mono text-xs text-[#A6A29A]">{dict.legal.termsDate}</p>
        </header>

        {dict.legal.termsSections.map((sec) => (
          <section key={sec.h} className="space-y-3 text-sm leading-relaxed text-[#D4D0C8]">
            <h2 className="text-lg font-bold text-[#F5F2EB]">{sec.h}</h2>
            <p>{sec.p}</p>
          </section>
        ))}
      </article>
    </div>
  );
}
