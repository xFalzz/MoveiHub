export default function GlobalLoading() {
  return (
    <div className="min-h-screen bg-[#070709] pt-20">
      {/* Dimension-matched Hero Skeleton */}
      <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10">
        <div className="skeleton-shimmer h-[56vh] w-full rounded-2xl hairline" />
        <div className="mt-14 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="space-y-2.5">
              <div className="skeleton-shimmer aspect-[2/3] w-full rounded-[10px] hairline" />
              <div className="skeleton-shimmer h-3.5 w-3/4 rounded" />
              <div className="skeleton-shimmer h-3 w-1/3 rounded" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
