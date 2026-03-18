export default function SettingsLoading() {
  return (
    <div className="min-h-dvh bg-slate-50 dark:bg-slate-950">
      <div className="sticky top-0 z-10 bg-white/50 dark:bg-slate-900/50 backdrop-blur-lg border-b border-slate-200 dark:border-slate-800">
        <div className="px-5 pt-6 pb-4">
          <div className="h-8 w-32 bg-slate-200 dark:bg-slate-800 rounded animate-pulse" />
        </div>
      </div>
      <div className="px-5 py-5">
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="h-20 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 animate-pulse"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
