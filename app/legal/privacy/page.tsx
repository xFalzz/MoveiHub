import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy Policy — MoveiHub',
  description: 'How MoveiHub handles preferences, local watchlist storage, and AI prompts.',
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[#070709] pt-28 pb-16">
      <article className="mx-auto max-w-3xl space-y-6 px-4 sm:px-6 lg:px-10">
        <header className="border-b border-white/[0.08] pb-6">
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#E5A93C]">
            Legal &amp; Privacy
          </p>
          <h1 className="mt-2 text-3xl font-extrabold text-[#F5F2EB] sm:text-4xl">
            Privacy Policy
          </h1>
          <p className="mt-2 font-mono text-xs text-[#A6A29A]">
            Effective Date: December 2026 • Designed for UU PDP (Indonesia) &amp; GDPR alignment
          </p>
        </header>

        <section className="space-y-3 text-sm leading-relaxed text-[#D4D0C8]">
          <h2 className="text-lg font-bold text-[#F5F2EB]">1. Data Minimization</h2>
          <p>
            MoveiHub operates without mandatory registration. Your language and streaming region choices are stored in first-party functional cookies (<code className="font-mono text-xs text-[#E5A93C]">moveihub_locale</code> and <code className="font-mono text-xs text-[#E5A93C]">moveihub_region</code>), and your Watchlist is stored locally in your browser&apos;s <code className="font-mono text-xs text-[#E5A93C]">localStorage</code>.
          </p>
        </section>

        <section className="space-y-3 text-sm leading-relaxed text-[#D4D0C8]">
          <h2 className="text-lg font-bold text-[#F5F2EB]">2. MoveiBot AI Prompts</h2>
          <p>
            Messages sent to MoveiBot are forwarded securely through MoveiHub&apos;s server endpoints to our configured AI model provider (Google Gemini or OpenAI) strictly to generate film recommendations and lookup live TMDB metadata. Please avoid entering sensitive personal information into chat prompts.
          </p>
        </section>

        <section className="space-y-3 text-sm leading-relaxed text-[#D4D0C8]">
          <h2 className="text-lg font-bold text-[#F5F2EB]">3. Third-Party Services &amp; Embeds</h2>
          <p>
            Trailers are embedded via <code className="font-mono text-xs text-[#E5A93C]">youtube-nocookie.com</code> privacy-enhanced mode only when you click to play a trailer. External streaming links direct you to third-party licensed OTT services governed by their respective privacy policies.
          </p>
        </section>

        <section className="space-y-3 text-sm leading-relaxed text-[#D4D0C8]">
          <h2 className="text-lg font-bold text-[#F5F2EB]">4. Your Control</h2>
          <p>
            You can export or clear your Watchlist data at any time from your browser or the Watchlist page. When optional MoveiHub accounts launch in Phase 3, full account deletion and data export controls will be available directly inside account settings.
          </p>
        </section>
      </article>
    </div>
  );
}
