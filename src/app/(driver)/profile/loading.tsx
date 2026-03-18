export default function ProfileLoading() {
  return (
    <div className="min-h-dvh bg-bg-light dark:bg-bg-dark pb-24">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white/80 dark:bg-slate-900/80 backdrop-blur-2xl safe-top border-b border-black/5 dark:border-white/5 px-5 pt-4 pb-3">
        <div className="h-7 w-24 bg-slate-200 dark:bg-slate-800 rounded-lg animate-pulse" />
      </div>

      {/* User Card */}
      <div className="px-5 pt-4 pb-2">
        <div className="flex items-center gap-3.5 px-4 py-4 rounded-2xl bg-white dark:bg-slate-800/60 border border-black/5 dark:border-white/5">
          <div className="w-14 h-14 rounded-full bg-slate-200 dark:bg-slate-700 animate-pulse flex-shrink-0" />
          <div className="flex-1 space-y-2">
            <div className="h-5 w-32 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
            <div className="h-3.5 w-40 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
            <div className="h-4 w-20 bg-slate-200 dark:bg-slate-700 rounded animate-pulse mt-2" />
          </div>
        </div>
      </div>

      {/* Sections */}
      <div className="px-5 pt-4 pb-8 space-y-5">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i}>
            <div className="h-4 w-20 bg-slate-200 dark:bg-slate-800 rounded animate-pulse mb-2" />
            <div className="rounded-2xl bg-white dark:bg-slate-800/50 border border-black/5 dark:border-white/5 overflow-hidden">
              {Array.from({ length: 3 }).map((_, j) => (
                <div key={j} className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-100 dark:border-slate-700/30 last:border-0">
                  <div className="w-8 h-8 rounded-xl bg-slate-200 dark:bg-slate-700 animate-pulse flex-shrink-0" />
                  <div className="flex-1 space-y-1.5">
                    <div className="h-4 w-28 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
                    <div className="h-3 w-40 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}

        {/* Logout Button */}
        <div className="h-12 bg-slate-200 dark:bg-slate-800 rounded-2xl animate-pulse" />
      </div>
    </div>
  );
}
