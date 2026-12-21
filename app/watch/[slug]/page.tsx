import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import {
  localizeScreeningFilm,
  SCREENING_CATALOG,
} from '@/lib/watch/catalog';
import {
  getAllPublishedScreeningFilms,
  getPublishedScreeningFilmBySlug,
} from '@/lib/watch/catalog-db';
import { getBackdropUrl } from '@/lib/tmdb/images';
import { getRequestPreferences } from '@/lib/i18n/server';
import { ScreeningTheater } from '@/features/watch/ScreeningTheater';

interface WatchFilmPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ play?: string }>;
}

export function generateStaticParams() {
  return SCREENING_CATALOG.map((film) => ({ slug: film.slug }));
}

export async function generateMetadata({ params }: WatchFilmPageProps): Promise<Metadata> {
  const { slug } = await params;
  const film = await getPublishedScreeningFilmBySlug(slug);
  if (!film) return { title: 'Screening Not Found' };

  const title = `Watch ${film.title} (${film.year}) Free Legal Full Film`;
  const description = `Stream ${film.title} (${film.year}, ${film.runtimeMinutes} min) directed by ${film.director} legally for free in MoveiHub Screening Room (${film.licenseLabelEn}).`;

  return {
    title,
    description,
    alternates: { canonical: `/watch/${film.slug}` },
    openGraph: {
      title: `${title} | MoveiHub`,
      description,
      type: 'video.movie',
      images: [
        {
          url: getBackdropUrl(film.backdropPath, 'w1280'),
          width: 1280,
          height: 720,
          alt: film.title,
        },
      ],
    },
  };
}

export default async function WatchFilmPage({ params, searchParams }: WatchFilmPageProps) {
  const [{ slug }, sp, { locale }, allFilms] = await Promise.all([
    params,
    searchParams,
    getRequestPreferences(),
    getAllPublishedScreeningFilms(),
  ]);

  const film = allFilms.find((item) => item.slug === slug);
  if (!film) notFound();

  const localized = localizeScreeningFilm(film, locale);
  const autoPlay = sp.play === '1';

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'VideoObject',
        name: `${film.title} (${film.year})`,
        description: localized.synopsis,
        thumbnailUrl: getBackdropUrl(film.backdropPath, 'w1280'),
        duration: `PT${film.runtimeMinutes}M`,
        ...(film.directMp4Url ? { contentUrl: film.directMp4Url } : {}),
        ...(film.youtubeId
          ? { embedUrl: `https://www.youtube-nocookie.com/embed/${film.youtubeId}` }
          : {}),
        isAccessibleForFree: true,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: '/' },
          { '@type': 'ListItem', position: 2, name: 'Watch', item: '/watch' },
          { '@type': 'ListItem', position: 3, name: film.title, item: `/watch/${film.slug}` },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ScreeningTheater film={film} allFilms={allFilms} initialAutoPlay={autoPlay} />
    </>
  );
}
