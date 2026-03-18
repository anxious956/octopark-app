export default function NotificationsLoading() {
  return (
    <div className="min-h-dvh bg-bg-light dark:bg-bg-dark pb-24">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white/80 dark:bg-slate-900/80 backdrop-blur-2xl safe-top border-b border-black/5 dark:border-white/5">
        <div className="px-5 pt-4 pb-3">
          <div className="flex items-center justify-between gap-3 mb-3">
            <div className="h-7 w-40 bg-slate-200 dark:bg-slate-800 rounded-lg animate-pulse" />
            <div className="h-7 w-10 bg-slate-200 dark:bg-slate-800 rounded-full animate-pulse" />
          </div>
          <div className="h-10 bg-slate-200 dark:bg-slate-800 rounded-lg animate-pulse" />
        </div>
      </div>

      {/* Items */}
      <div className="px-5 py-4 space-y-2">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-24 rounded-2xl bg-white dark:bg-slate-800 animate-pulse" />
        ))}
      </div>
    </div>
  );
}
