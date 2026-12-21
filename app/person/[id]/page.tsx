import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Calendar, Film, MapPin } from 'lucide-react';
import { getPersonDetails } from '@/lib/tmdb/client';
import { formatDate, getProfileUrl, getYear } from '@/lib/tmdb/images';
import { getRequestPreferences } from '@/lib/i18n/server';
import { getDictionary } from '@/lib/i18n/dictionaries';
import { MediaCard } from '@/features/catalog/MediaCard';

interface PersonPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PersonPageProps): Promise<Metadata> {
  const { id } = await params;
  const person = await getPersonDetails(id);
  if (!person) return { title: 'Person Not Found' };

  return {
    title: `${person.name}: Filmography & Profile`,
    description:
      person.biography?.slice(0, 160) ||
      `Explore movies, television credits, and biography of ${person.name} on MoveiHub.`,
    alternates: { canonical: `/person/${id}` },
  };
}

export default async function PersonDetailPage({ params }: PersonPageProps) {
  const { id } = await params;
  const [person, { locale }] = await Promise.all([
    getPersonDetails(id),
    getRequestPreferences(),
  ]);
  if (!person) notFound();
  const dict = getDictionary(locale);

  const allCredits = [
    ...(person.combined_credits?.cast ?? []),
    ...(person.combined_credits?.crew ?? []),
  ];

  // Deduplicate by media_type + id while keeping highest-popularity works
  const uniqueMap = new Map<string, (typeof allCredits)[number]>();
  for (const credit of allCredits) {
    const key = `${credit.media_type}:${credit.id}`;
    if (!uniqueMap.has(key)) {
      uniqueMap.set(key, credit);
    }
  }

  const deduped = Array.from(uniqueMap.values());
  const nonTalkGenres = new Set([10767, 10763, 10764]);
  const selfRolePattern = /\b(self|himself|herself|guest|archive footage)\b/i;

  const curatedWorks = deduped.filter((credit) => {
    const genres = credit.genre_ids ?? [];
    if (genres.some((gid) => nonTalkGenres.has(gid))) return false;
    if (credit.character && selfRolePattern.test(credit.character)) return false;
    return Boolean(credit.poster_path);
  });

  const knownForSource = curatedWorks.length >= 4 ? curatedWorks : deduped;
  const knownFor = [...knownForSource]
    .sort((a, b) => {
      const scoreA = (a.vote_count ?? 0) * 0.7 + (a.popularity ?? 0) * 15;
      const scoreB = (b.vote_count ?? 0) * 0.7 + (b.popularity ?? 0) * 15;
      return scoreB - scoreA;
    })
    .slice(0, 12);

  const chronology = [...deduped]
    .filter((c) => c.release_date || c.first_air_date)
    .sort((a, b) => {
      const dateA = a.release_date || a.first_air_date || '';
      const dateB = b.release_date || b.first_air_date || '';
      return dateB.localeCompare(dateA);
    })
    .slice(0, 36);

  return (
    <div className="min-h-screen bg-[#070709] pt-28 pb-16">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <Link
          href="/discover"
          className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-4 text-xs font-semibold text-[#F5F2EB] transition-colors hover:border-[#E5A93C]/50 hover:text-[#E5A93C]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{dict.person.backCatalog}</span>
        </Link>

        <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Portrait & Personal Dossier */}
          <aside className="lg:col-span-4 xl:col-span-3">
            <div className="relative mx-auto aspect-[2/3] w-56 overflow-hidden rounded-2xl bg-[#101015] hairline-strong sm:w-64 lg:w-full">
              <Image
                src={getProfileUrl(person.profile_path, 'h632')}
                alt={person.name}
                width={320}
                height={480}
                priority
                className="h-full w-full object-cover"
              />
            </div>

            <dl className="mt-6 space-y-3 rounded-2xl bg-[#101015] p-5 text-sm hairline">
              <div className="border-b border-white/[0.06] pb-2.5">
                <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#A6A29A]">
                  {dict.person.knownFor}
                </dt>
                <dd className="mt-1 font-semibold text-[#F5F2EB]">
                  {person.known_for_department}
                </dd>
              </div>
              {person.birthday && (
                <div className="border-b border-white/[0.06] pb-2.5">
                  <dt className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-[#A6A29A]">
                    <Calendar className="h-3 w-3 text-[#E5A93C]" aria-hidden="true" />
                    {dict.person.born}
                  </dt>
                  <dd className="mt-1 font-mono text-xs tabular-nums text-[#F5F2EB]">
                    {formatDate(person.birthday, locale)}
                  </dd>
                </div>
              )}
              {person.place_of_birth && (
                <div className="border-b border-white/[0.06] pb-2.5">
                  <dt className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-[#A6A29A]">
                    <MapPin className="h-3 w-3 text-[#E5A93C]" aria-hidden="true" />
                    {dict.person.birthplace}
                  </dt>
                  <dd className="mt-1 text-xs leading-relaxed text-[#F5F2EB]">
                    {person.place_of_birth}
                  </dd>
                </div>
              )}
              <div>
                <dt className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-[#A6A29A]">
                  <Film className="h-3 w-3 text-[#E5A93C]" aria-hidden="true" />
                  {dict.person.totalCredits}
                </dt>
                <dd className="mt-1 font-mono text-xs tabular-nums text-[#E5A93C]">
                  {deduped.length} {dict.person.titlesIndexed}
                </dd>
              </div>
            </dl>
          </aside>

          {/* Biography + Known For + Filmography */}
          <div className="space-y-12 lg:col-span-8 xl:col-span-9">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#E5A93C]">
                {dict.person.artistProfile}
              </p>
              <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-[#F5F2EB] sm:text-5xl">
                {person.name}
              </h1>
              <div className="mt-5 max-w-[72ch] space-y-3 text-sm leading-relaxed text-[#D4D0C8] sm:text-base">
                {person.biography ? (
                  person.biography
                    .split('\n\n')
                    .slice(0, 4)
                    .map((para, idx) => <p key={idx}>{para}</p>)
                ) : (
                  <p className="text-[#A6A29A]">{dict.person.noBio}</p>
                )}
              </div>
            </div>

            {knownFor.length > 0 && (
              <section aria-label={dict.person.signatureWorks}>
                <h2 className="mb-5 text-2xl font-bold text-[#F5F2EB]">{dict.person.signatureWorks}</h2>
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
                  {knownFor.map((credit) => (
                    <MediaCard
                      key={`${credit.media_type}-${credit.id}`}
                      item={credit}
                      forcedType={credit.media_type}
                    />
                  ))}
                </div>
              </section>
            )}

            {chronology.length > 0 && (
              <section aria-label={dict.person.filmographyIndex}>
                <h2 className="mb-5 text-2xl font-bold text-[#F5F2EB]">{dict.person.filmographyIndex}</h2>
                <div className="divide-y divide-white/[0.06] overflow-hidden rounded-2xl bg-[#101015] hairline">
                  {chronology.map((credit) => {
                    const year = getYear(credit.release_date || credit.first_air_date);
                    const role = credit.character || credit.job || dict.common.person;
                    return (
                      <Link
                        key={`list-${credit.media_type}-${credit.id}`}
                        href={`/${credit.media_type}/${credit.id}`}
                        className="flex items-center justify-between gap-4 px-5 py-3.5 transition-colors hover:bg-white/[0.04]"
                      >
                        <div className="flex min-w-0 items-center gap-4">
                          <span className="w-12 shrink-0 font-mono text-xs tabular-nums text-[#E5A93C]">
                            {year || dict.common.tba}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-[#F5F2EB]">
                              {credit.title || credit.name}
                            </p>
                            <p className="truncate text-xs text-[#A6A29A]">{role}</p>
                          </div>
                        </div>
                        <span className="shrink-0 rounded bg-white/5 px-2 py-0.5 font-mono text-[10px] uppercase text-[#A6A29A]">
                          {credit.media_type === 'tv' ? dict.common.series : dict.common.film}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </section>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
