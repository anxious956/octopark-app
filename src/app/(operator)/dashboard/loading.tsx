export default function DashboardLoading() {
  return (
    <div className="min-h-dvh bg-slate-50 dark:bg-slate-950">
      {/* Header Skeleton */}
      <div className="sticky top-0 z-10 bg-white/50 dark:bg-slate-900/50 backdrop-blur-lg border-b border-slate-200 dark:border-slate-800">
        <div className="px-5 pt-6 pb-4">
          <div className="flex items-center justify-between">
            <div className="space-y-2 flex-1">
              <div className="h-3 w-16 bg-slate-200 dark:bg-slate-800 rounded animate-pulse" />
              <div className="h-7 w-40 bg-slate-200 dark:bg-slate-800 rounded animate-pulse" />
            </div>
            <div className="w-12 h-12 rounded-full bg-slate-200 dark:bg-slate-800 animate-pulse" />
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="px-5 py-5">
        {/* KPI Skeletons */}
        <div className="grid grid-cols-2 gap-3 mb-5">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-32 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 animate-pulse"
            />
          ))}
        </div>

        {/* Chart Skeleton */}
        <div className="mb-5 h-64 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 animate-pulse" />

        {/* Reservations Skeleton */}
        <div className="pb-8">
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 animate-pulse">
            <div className="h-6 w-40 bg-slate-200 dark:bg-slate-800 rounded mb-4" />
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="h-16 bg-slate-100 dark:bg-slate-800 rounded-lg"
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
