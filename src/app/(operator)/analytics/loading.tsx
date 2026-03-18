export default function AnalyticsLoading() {
  return (
    <div className="min-h-dvh bg-slate-50 dark:bg-slate-950">
      <div className="sticky top-0 z-10 bg-white/50 dark:bg-slate-900/50 backdrop-blur-lg border-b border-slate-200 dark:border-slate-800">
        <div className="px-5 pt-6 pb-4">
          <div className="h-8 w-32 bg-slate-200 dark:bg-slate-800 rounded animate-pulse mb-4" />
          <div className="h-10 w-full bg-slate-200 dark:bg-slate-800 rounded-lg animate-pulse" />
        </div>
      </div>
      <div className="px-5 py-5">
        <div className="mb-5 h-80 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 animate-pulse" />
        <div className="mb-5 h-80 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 animate-pulse" />
        <div className="grid grid-cols-2 gap-3">
          {Array.from({ length: 2 }).map((_, i) => (
            <div
              key={i}
              className="h-24 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 animate-pulse"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
