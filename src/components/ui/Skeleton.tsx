export function SkeletonBlock({ className = 'h-4 w-full' }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded-md bg-[#E6E4DE] ${className}`}
      aria-hidden="true"
    />
  );
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading tax calculation results">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="rounded-xl border border-[#E2E5E9] bg-white p-5 space-y-3">
            <SkeletonBlock className="h-3.5 w-28" />
            <SkeletonBlock className="h-8 w-36" />
            <SkeletonBlock className="h-3 w-24" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-xl border border-[#E2E5E9] bg-white p-6 space-y-4">
          <SkeletonBlock className="h-5 w-48" />
          <SkeletonBlock className="h-64 w-full" />
        </div>
        <div className="lg:col-span-5 rounded-xl border border-[#E2E5E9] bg-white p-6 space-y-4">
          <SkeletonBlock className="h-5 w-40" />
          <SkeletonBlock className="h-64 w-full" />
        </div>
      </div>
    </div>
  );
}
