import type { Metadata } from 'next';
import {
  getAdminSession,
  getAllowedAdminEmails,
  isAdminPasscodeConfigured,
} from '@/lib/admin/auth';
import { getPrismaClient } from '@/lib/db/prisma';
import { getServerEnv } from '@/lib/env';
import { SCREENING_CATALOG } from '@/lib/watch/catalog';
import { getAllPublishedScreeningFilms } from '@/lib/watch/catalog-db';
import { AdminLoginForm } from '@/features/admin/AdminLoginForm';
import {
  AdminStudioWorkspace,
  type AdminCreatorSubmission,
  type AdminDbAsset,
} from '@/features/admin/AdminStudioWorkspace';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Admin Studio',
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const session = await getAdminSession();

  if (!session) {
    return (
      <AdminLoginForm
        passcodeConfigured={isAdminPasscodeConfigured()}
        allowedEmails={getAllowedAdminEmails()}
      />
    );
  }

  const prisma = getPrismaClient();
  const { bunnyCdnHost } = getServerEnv();
  const [publishedAll, dbAssetsRaw, dbSubmissionsRaw] = await Promise.all([
    getAllPublishedScreeningFilms(),
    prisma
      ? prisma.screeningAsset.findMany({
          include: { license: true, subtitleTracks: true },
          orderBy: [{ updatedAt: 'desc' }],
        })
      : Promise.resolve([]),
    prisma
      ? prisma.creatorSubmission.findMany({
          orderBy: [{ createdAt: 'desc' }],
          take: 100,
        })
      : Promise.resolve([]),
  ]);

  const initialAssets: AdminDbAsset[] = dbAssetsRaw.map((a) => ({
    id: a.id,
    slug: a.slug,
    tmdbId: a.tmdbId,
    title: a.title,
    releaseYear: a.releaseYear,
    runtimeSec: a.runtimeSec,
    director: a.director,
    strand: a.strand,
    countryEn: a.countryEn,
    countryId: a.countryId,
    posterPath: a.posterPath,
    backdropPath: a.backdropPath,
    rating: a.rating,
    genresEn: a.genresEn,
    genresId: a.genresId,
    synopsisEn: a.synopsisEn,
    synopsisId: a.synopsisId,
    curatorNoteEn: a.curatorNoteEn,
    curatorNoteId: a.curatorNoteId,
    moodTags: a.moodTags,
    featured: a.featured,
    hlsMasterPath: a.hlsMasterPath,
    directMp4Url: a.directMp4Url,
    youtubeId: a.youtubeId,
    archiveUrl: a.archiveUrl,
    providerAssetId: a.providerAssetId,
    accessTier: a.accessTier,
    status: a.status,
    license: a.license
      ? {
          licenseType: a.license.licenseType,
          isCommercialAllowed: a.license.isCommercialAllowed,
          rightsHolderName: a.license.rightsHolderName,
          allowedTerritories: a.license.allowedTerritories,
          verifiedBy: a.license.verifiedBy,
        }
      : null,
    subtitleTracks: a.subtitleTracks.map((t) => ({
      langCode: t.langCode,
      label: t.label,
      vttUrl: t.vttUrl,
    })),
  }));

  const initialSubmissions: AdminCreatorSubmission[] = dbSubmissionsRaw.map((s) => ({
    id: s.id,
    creatorEmail: s.creatorEmail,
    studioName: s.studioName,
    filmTitle: s.filmTitle,
    releaseYear: s.releaseYear,
    runtimeMinutes: s.runtimeMinutes,
    country: s.country,
    genre: s.genre,
    screenerUrl: s.screenerUrl,
    synopsis: s.synopsis,
    licensePreference: s.licensePreference,
    reviewStatus: s.reviewStatus,
    reviewerNotes: s.reviewerNotes,
    createdAt: s.createdAt.toISOString(),
  }));

  return (
    <AdminStudioWorkspace
      adminEmail={session.email}
      bunnyCdnHost={bunnyCdnHost}
      initialAssets={initialAssets}
      initialSubmissions={initialSubmissions}
      builtInCatalog={SCREENING_CATALOG}
      totalPublishedCount={publishedAll.length}
    />
  );
}
