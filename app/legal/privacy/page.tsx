import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy Policy | MoveiHub',
  description: 'How MoveiHub handles regional preferences, local vault storage, and MoveiBot interactions.',
  alternates: { canonical: '/legal/privacy' },
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[#070709] pt-28 pb-16">
      <article className="mx-auto max-w-3xl space-y-6 px-4 sm:px-6 lg:px-10">
        <header className="border-b border-white/[0.08] pb-6">
          <h1 className="text-3xl font-extrabold text-[#F5F2EB] sm:text-4xl">
            Privacy Policy
          </h1>
          <p className="mt-2 font-mono text-xs text-[#A6A29A]">
            Effective Date: December 2026 · Aligned with UU PDP (Indonesia) and GDPR principles
          </p>
        </header>

        <section className="space-y-3 text-sm leading-relaxed text-[#D4D0C8]">
          <h2 className="text-lg font-bold text-[#F5F2EB]">1. Data Minimization</h2>
          <p>
            MoveiHub operates without mandatory registration. Your language and streaming region preferences are stored in functional cookies, and your Personal Vault (Watchlist and Taste DNA) is stored locally in your browser.
          </p>
        </section>

        <section className="space-y-3 text-sm leading-relaxed text-[#D4D0C8]">
          <h2 className="text-lg font-bold text-[#F5F2EB]">2. MoveiBot Concierge Interactions</h2>
          <p>
            Messages submitted to MoveiBot are processed securely through MoveiHub&apos;s servers strictly to generate cinema recommendations and verify live catalog availability. Please avoid entering sensitive personal or financial information in chat prompts.
          </p>
        </section>

        <section className="space-y-3 text-sm leading-relaxed text-[#D4D0C8]">
          <h2 className="text-lg font-bold text-[#F5F2EB]">3. Official Video Embeds &amp; External Links</h2>
          <p>
            Official trailers are played in privacy-enhanced mode only when you choose to watch a trailer. External streaming links route you to licensed third-party platforms governed by their respective privacy policies.
          </p>
        </section>

        <section className="space-y-3 text-sm leading-relaxed text-[#D4D0C8]">
          <h2 className="text-lg font-bold text-[#F5F2EB]">4. Your Control</h2>
          <p>
            You may export or remove your saved Vault data at any time directly from your browser or the Vault page.
          </p>
        </section>
      </article>
    </div>
  );
}
