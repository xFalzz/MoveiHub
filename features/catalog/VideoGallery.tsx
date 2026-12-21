'use client';

import Image from 'next/image';
import { Play } from 'lucide-react';
import type { MediaType, TmdbVideo } from '@/lib/tmdb/types';
import { useTrailer } from '@/features/catalog/TrailerContext';

export function VideoGallery({
  id,
  mediaType,
  title,
  videos,
}: {
  id: number;
  mediaType: MediaType;
  title: string;
  videos: TmdbVideo[];
}) {
  const { openTrailer } = useTrailer();
  const youtubeVideos = videos.filter((v) => v.site === 'YouTube').slice(0, 6);

  if (youtubeVideos.length === 0) return null;

  return (
    <section aria-label="Official trailers and clips" className="space-y-5">
      <div>
        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#E5A93C]">
          Official Reels
        </p>
        <h2 className="mt-1 text-2xl font-bold text-[#F5F2EB]">Trailers &amp; Featurettes</h2>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {youtubeVideos.map((video) => (
          <button
            key={video.id}
            type="button"
            onClick={() =>
              openTrailer({
                id,
                mediaType,
                title: `${title} — ${video.name}`,
                initialVideoKey: video.key,
              })
            }
            className="group overflow-hidden rounded-xl bg-[#101015] text-left hairline transition-colors hover:border-[#E5A93C]/50"
          >
            <div className="relative aspect-video w-full overflow-hidden bg-black">
              <Image
                src={`https://img.youtube.com/vi/${video.key}/hqdefault.jpg`}
                alt={video.name}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-black/35 transition-colors group-hover:bg-black/15" />
              <span className="absolute left-3 top-3 rounded bg-black/80 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#E5A93C]">
                {video.type}
              </span>
              <span className="absolute inset-0 flex items-center justify-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#E5A93C] text-[#09090B] shadow-xl transition-transform group-hover:scale-110">
                  <Play className="ml-0.5 h-5 w-5 fill-current" aria-hidden="true" />
                </span>
              </span>
            </div>
            <div className="p-3.5">
              <p className="line-clamp-1 text-sm font-semibold text-[#F5F2EB] transition-colors group-hover:text-[#E5A93C]">
                {video.name}
              </p>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
