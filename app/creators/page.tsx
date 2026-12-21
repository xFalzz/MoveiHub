import type { Metadata } from 'next';
import Link from 'next/link';
import { Award, Film, Percent, ShieldCheck } from 'lucide-react';
import { getRequestPreferences } from '@/lib/i18n/server';
import { CreatorSubmissionForm } from '@/features/creators/CreatorSubmissionForm';

export const metadata: Metadata = {
  title: 'MoveiHub Creator Portal | Submit Independent & Festival Films',
  description:
    'Screen your independent film, short, or documentary inside MoveiHub\'s 100% zero-ad cinema player with non-exclusive licensing and transparent 70/30 revenue sharing.',
  alternates: { canonical: '/creators' },
};

export default async function CreatorsPage() {
  const { locale } = await getRequestPreferences();

  const copy =
    locale === 'id'
      ? {
          eyebrow: 'Portal Kreator & Studio Independen',
          title: 'Tayangkan Karya Anda di Ruang Bioskop 0% Iklan.',
          lead: 'MoveiHub membuka kemitraan lisensi langsung non-eksklusif bagi sineas independen, komunitas film kampus, festival sinema Indonesia, dan distributor internasional. Hak cipta sepenuhnya tetap milik Anda.',
          pillars: [
            {
              icon: ShieldCheck,
              title: 'Pengalaman 0% Iklan',
              body: 'Karya Anda diputar penuh tanpa jeda iklan pre-roll, mid-roll, atau pop-up yang merusak atmosfer sinematik.',
            },
            {
              icon: Percent,
              title: 'Bagi Hasil Adil 70 / 30',
              body: 'Untuk katalog TVOD & MoveiHub Pro, 70% pendapatan bersih diberikan langsung kepada pemegang hak cipta.',
            },
            {
              icon: Award,
              title: 'Lisensi Non-Eksklusif',
              body: 'Anda tetap bebas memutar film di festival, bioskop alternatif, maupun platform streaming resmi lainnya.',
            },
          ],
          policyLink: 'Baca Kebijakan Hak Cipta & Takedown',
        }
      : {
          eyebrow: 'Independent Filmmaker & Studio Portal',
          title: 'Screen Your Cinema Inside a Zero-Ad Theater.',
          lead: 'MoveiHub partners directly with independent directors, film schools, festival programmers, and international rights holders through non-exclusive agreements. Creators always retain 100% ownership of their copyright.',
          pillars: [
            {
              icon: ShieldCheck,
              title: 'Zero-Ad Cinema Standard',
              body: 'Your film plays end-to-end inside our native cinema player with zero pre-roll, mid-roll, or disruptive pop-up ads.',
            },
            {
              icon: Percent,
              title: 'Transparent 70 / 30 Share',
              body: 'Across upcoming TVOD rentals and MoveiHub Pro member streams, 70% of net revenue goes directly to rights holders.',
            },
            {
              icon: Award,
              title: 'Strictly Non-Exclusive',
              body: 'Keep full freedom to screen your work at festivals, theaters, and other licensed platforms worldwide.',
            },
          ],
          policyLink: 'Read Copyright & Takedown Governance',
        };

  return (
    <div className="min-h-screen bg-[#070709] pt-28 pb-16">
      <div className="mx-auto max-w-5xl space-y-12 px-4 sm:px-6 lg:px-10">
        <header className="max-w-3xl space-y-4">
          <p className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-[#E5A93C]">
            <Film className="h-4 w-4" aria-hidden="true" />
            <span>{copy.eyebrow}</span>
          </p>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#F5F2EB] sm:text-5xl">
            {copy.title}
          </h1>
          <p className="text-sm leading-relaxed text-[#A6A29A] sm:text-base">{copy.lead}</p>
        </header>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {copy.pillars.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div key={pillar.title} className="rounded-xl bg-[#101015] p-5 hairline">
                <Icon className="h-5 w-5 text-[#E5A93C]" aria-hidden="true" />
                <h2 className="mt-3 text-base font-bold text-[#F5F2EB]">{pillar.title}</h2>
                <p className="mt-1.5 text-xs leading-relaxed text-[#A6A29A]">{pillar.body}</p>
              </div>
            );
          })}
        </div>

        <CreatorSubmissionForm />

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-6 text-xs text-[#9A968E]">
          <span>MoveiHub Legal & Editorial Compliance</span>
          <Link href="/legal/copyright" className="font-semibold text-[#E5A93C] hover:underline">
            {copy.policyLink} →
          </Link>
        </div>
      </div>
    </div>
  );
}
