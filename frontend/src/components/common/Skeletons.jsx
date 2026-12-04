// Layout-matched skeleton loaders for desktop and mobile views

export function VehicleCardSkeleton() {
  return (
    <div className="flex animate-pulse items-stretch gap-3 rounded-2xl border border-border-light bg-white p-2.5 shadow-sm lg:flex-col lg:gap-0 lg:overflow-hidden lg:p-0">
      {/* Thumbnail (horizontal on mobile, full-width banner on desktop) */}
      <div className="h-[100px] w-[96px] min-w-[96px] shrink-0 rounded-xl bg-gray-200 min-[360px]:h-[108px] min-[360px]:w-[110px] min-[360px]:min-w-[110px] lg:h-[190px] lg:w-full lg:min-w-0 lg:rounded-none" />

      {/* Content */}
      <div className="flex min-w-0 flex-1 flex-col justify-between gap-1.5 lg:gap-2.5 lg:p-4">
        <div className="h-3 w-20 rounded bg-gray-200 lg:hidden" />

        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="h-4 w-3/4 rounded bg-gray-200" />
            <div className="h-3 w-1/2 rounded bg-gray-100" />
          </div>
          <div className="hidden h-6 w-16 shrink-0 rounded-full bg-gray-100 lg:block" />
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="h-3 w-2/3 rounded bg-gray-100" />
          <div className="hidden h-3 w-14 rounded bg-gray-100 lg:block" />
        </div>

        <div className="mt-1 flex items-center gap-2 lg:mt-0.5 lg:pt-1">
          <div className="h-8 flex-1 rounded-full bg-amber-100/70" />
          <div className="hidden h-9 w-24 rounded-full bg-gray-100 lg:block" />
        </div>
      </div>
    </div>
  );
}

export function VehicleListItemSkeleton() {
  return (
    <div className="flex animate-pulse items-center gap-3 rounded-2xl border border-border-light bg-white px-3 py-2.5 shadow-sm">
      <div className="h-[74px] w-[82px] shrink-0 rounded-lg bg-gray-200" />
      <div className="min-w-0 flex-1 space-y-1.5">
        <div className="h-3.5 w-2/3 rounded bg-gray-200" />
        <div className="h-3 w-20 rounded bg-gray-100" />
        <div className="h-3 w-3/4 rounded bg-gray-100" />
        <div className="h-3 w-1/2 rounded bg-gray-100" />
      </div>
      <div className="h-9 w-9 shrink-0 rounded-full bg-amber-100/80" />
    </div>
  );
}

export function HomeVehiclesSkeleton({ variant = 'desktop' }) {
  if (variant === 'mobile') {
    return (
      <div className="flex flex-col gap-3">
        {[1, 2, 3, 4].map((i) => (
          <VehicleCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex animate-pulse items-center gap-2 overflow-hidden">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-9 w-24 shrink-0 rounded-full bg-gray-200" />
          ))}
        </div>
        <div className="hidden animate-pulse items-center gap-2 lg:flex">
          <div className="h-9 w-9 rounded-full bg-gray-200" />
          <div className="h-9 w-9 rounded-full bg-gray-200" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <VehicleCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}

export function NearbyTemposSkeleton() {
  return (
    <div className="mb-5">
      <div className="flex flex-col gap-3 lg:hidden">
        {[1, 2, 3, 4, 5].map((i) => (
          <VehicleListItemSkeleton key={i} />
        ))}
      </div>
      <div className="hidden lg:grid lg:grid-cols-3 lg:gap-5">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <VehicleCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}

export function TempoDetailsSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="bg-[#111111] px-4 py-6 sm:px-6 lg:py-8">
        <div className="mx-auto max-w-[var(--desktop-container-max-width)] space-y-3">
          <div className="h-3.5 w-48 rounded bg-white/15" />
          <div className="h-8 w-64 rounded-lg bg-white/20" />
          <div className="h-4 w-40 rounded bg-white/10" />
        </div>
      </div>

      <div className="mx-auto max-w-[var(--desktop-container-max-width)] px-4 pt-4 md:pt-6">
        <div className="lg:grid lg:grid-cols-[1.35fr_0.75fr] lg:items-start lg:gap-7">
          <div className="space-y-6">
            <div className="h-[240px] w-full rounded-2xl bg-gray-200 sm:h-[340px]" />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:max-w-3xl">
              <div className="h-20 rounded-2xl border border-border-light bg-white p-4">
                <div className="h-3 w-20 rounded bg-gray-200" />
                <div className="mt-2 h-4 w-32 rounded bg-gray-100" />
              </div>
              <div className="h-20 rounded-2xl border border-border-light bg-white p-4">
                <div className="h-3 w-20 rounded bg-gray-200" />
                <div className="mt-2 h-4 w-28 rounded bg-gray-100" />
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="h-32 rounded-2xl border border-border-light bg-white p-4" />
              <div className="h-32 rounded-2xl border border-border-light bg-white p-4" />
            </div>
          </div>

          <div className="mt-4 rounded-2xl border border-border-light bg-white p-5 shadow-sm lg:mt-0">
            <div className="space-y-4">
              <div className="h-5 w-1/2 rounded bg-gray-200" />
              <div className="h-4 w-3/4 rounded bg-gray-100" />
              <div className="h-4 w-2/3 rounded bg-gray-100" />
              <div className="h-11 w-full rounded-full bg-amber-100/80" />
              <div className="h-11 w-full rounded-full bg-gray-200" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function MyVehiclesSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {[1, 2, 3].map((i) => (
        <div
          key={i}
          className="flex animate-pulse flex-col overflow-hidden rounded-2xl border border-border-light bg-white shadow-sm"
        >
          <div className="h-44 w-full bg-gray-200" />
          <div className="space-y-2.5 p-4">
            <div className="h-5 w-2/3 rounded bg-gray-200" />
            <div className="h-3.5 w-1/2 rounded bg-gray-100" />
            <div className="h-3.5 w-3/4 rounded bg-gray-100" />
            <div className="mt-3 grid grid-cols-2 gap-2.5 border-t border-border-light pt-3">
              <div className="h-9 rounded-full bg-gray-200" />
              <div className="h-9 rounded-full bg-gray-100" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
