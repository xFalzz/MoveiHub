import type { Metadata } from 'next';
import Link from 'next/link';
import { ShieldCheck } from 'lucide-react';
import { getRequestPreferences } from '@/lib/i18n/server';

export const metadata: Metadata = {
  title: 'Copyright Compliance & Takedown Policy',
  description:
    'MoveiHub\'s 100% legal licensing tiers, UU Hak Cipta & DMCA notice-and-takedown procedure, non-commercial Creative Commons protection, and zero-ad cinema commitment.',
  alternates: { canonical: '/legal/copyright' },
};

export default async function CopyrightPolicyPage() {
  const { locale } = await getRequestPreferences();

  const content =
    locale === 'id'
      ? {
          badge: 'Tata Kelola Hak Cipta & Kepatuhan Hukum',
          title: 'Kebijakan Hak Cipta & Notice-and-Takedown',
          date: 'Berlaku sejak: Desember 2026 · Selaras dengan UU Hak Cipta No. 28/2014 (Indonesia) & DMCA',
          sections: [
            {
              h: '1. Komitmen 100% Legal & Zero-Ad',
              p: 'MoveiHub hanya menayangkan karya sinema yang telah terverifikasi secara hukum ke dalam empat jalur lisensi: (1) Karya Domain Publik terverifikasi, (2) Lisensi Creative Commons (CC0, CC BY, serta CC BY-NC-SA khusus kanal gratis non-komersial), (3) Rilis resmi gratis dari studio pemegang hak, dan (4) Lisensi langsung tertulis bersama sineas independen atau distributor. MoveiHub tidak pernah menyediakan tautan bajakan maupun menayangkan iklan di atas karya kreator.',
            },
            {
              h: '2. Pemisahan Ketat Lisensi Non-Komersial (CC BY-NC-SA)',
              p: 'Setiap film berlisensi Creative Commons Non-Komersial (CC BY-NC-SA) dikunci secara otomatis pada sistem otorisasi server agar hanya tersedia di kanal gratis tanpa paywall, tanpa sewa TVOD, dan tanpa monetisasi iklan apa pun.',
            },
            {
              h: '3. Prosedur Notice-and-Takedown (SLA 24 Jam)',
              p: 'Apabila Anda merupakan pemegang hak cipta atau kuasa resmi yang menemukan indikasi kesalahan status lisensi, kesalahan wilayah tayang, atau keberatan atas suatu materi di MoveiHub, Anda dapat mengajukan pemberitahuan tertulis dengan menyertakan: (a) identitas pemegang hak cipta, (b) URL spesifik di MoveiHub, (c) bukti kepemilikan hak atau surat kuasa, serta (d) pernyataan iktikad baik. Tim kepatuhan MoveiHub akan menonaktifkan akses stream terkait dalam maksimal 24 jam selama proses verifikasi.',
            },
            {
              h: '4. Kemitraan Lisensi Resmi Kreator',
              p: 'Sineas, rumah produksi, dan distributor yang ingin menayangkan karya secara resmi di MoveiHub dapat mengajukan langsung melalui Portal Kreator dengan perjanjian non-eksklusif.',
            },
          ],
          ctaCreator: 'Buka Portal Kreator',
          ctaWatch: 'Kembali ke Ruang Tayang',
        }
      : {
          badge: 'Copyright & Licensing Governance',
          title: 'Copyright Compliance & Takedown Policy',
          date: 'Effective Date: December 2026 · Aligned with Indonesian Copyright Law No. 28/2014 & DMCA',
          sections: [
            {
              h: '1. 100% Legal & Zero-Ad Commitment',
              p: 'MoveiHub exclusively streams motion pictures verified under four lawful clearance tracks: (1) Verified Public Domain works, (2) Creative Commons open licenses (CC0, CC BY, and CC BY-NC-SA strictly isolated to our free non-commercial tier), (3) Official free studio releases, and (4) Direct written non-exclusive agreements with independent filmmakers and distributors. MoveiHub never hosts unauthorized copies or injects ads over creator works.',
            },
            {
              h: '2. Strict Non-Commercial License Isolation (CC BY-NC-SA)',
              p: 'Titles distributed under Creative Commons Attribution-NonCommercial-ShareAlike (CC BY-NC-SA) are enforced at our server authorization layer to remain permanently free-tier only, never behind subscriptions, TVOD paywalls, or advertising.',
            },
            {
              h: '3. Notice-and-Takedown Procedure (24-Hour SLA)',
              p: 'If you are a copyright owner or authorized agent who believes a title or metadata entry on MoveiHub reflects an inaccurate license status or territorial restriction, submit a formal notice containing: (a) your legal contact details, (b) the exact MoveiHub URL(s), (c) proof of ownership or authorization, and (d) a good-faith statement. MoveiHub disables stream playback within 24 hours upon verified notice while completing audit review.',
            },
            {
              h: '4. Official Creator Partnerships',
              p: 'Filmmakers, production houses, and rights holders seeking official distribution on MoveiHub may submit works directly through our Creator Portal under non-exclusive terms.',
            },
          ],
          ctaCreator: 'Open Creator Portal',
          ctaWatch: 'Back to Screening Room',
        };

  return (
    <div className="min-h-screen bg-[#070709] pt-28 pb-16">
      <article className="mx-auto max-w-3xl space-y-6 px-4 sm:px-6 lg:px-10">
        <p className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-[#E5A93C]">
          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          <span>{content.badge}</span>
        </p>
        <h1 className="text-3xl font-extrabold text-[#F5F2EB] sm:text-4xl">{content.title}</h1>
        <p className="text-xs text-[#A6A29A]">{content.date}</p>

        <div className="space-y-6 border-t border-white/[0.08] pt-6 text-sm leading-relaxed text-[#D4D0C8]">
          {content.sections.map((section) => (
            <section key={section.h}>
              <h2 className="text-base font-bold text-[#F5F2EB]">{section.h}</h2>
              <p className="mt-2">{section.p}</p>
            </section>
          ))}
        </div>

        <div className="flex flex-wrap gap-3 border-t border-white/[0.08] pt-6">
          <Link
            href="/creators"
            className="inline-flex min-h-11 items-center rounded-md bg-[#E5A93C] px-5 text-xs font-bold text-[#09090B] hover:bg-[#F2BE5C]"
          >
            {content.ctaCreator}
          </Link>
          <Link
            href="/watch"
            className="inline-flex min-h-11 items-center rounded-md border border-white/15 bg-white/[0.04] px-5 text-xs font-semibold text-[#F5F2EB] hover:border-[#E5A93C]/50 hover:text-[#E5A93C]"
          >
            {content.ctaWatch}
          </Link>
        </div>
      </article>
    </div>
  );
}
