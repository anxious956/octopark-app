export default function PaymentsLoading() {
  return (
    <div className="min-h-dvh bg-bg-light dark:bg-bg-dark pb-24">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white/80 dark:bg-slate-900/80 backdrop-blur-2xl safe-top border-b border-black/5 dark:border-white/5">
        <div className="px-5 pt-4 pb-3">
          <div className="h-7 w-32 bg-slate-200 dark:bg-slate-800 rounded-lg animate-pulse mb-3" />
          <div className="flex gap-1.5">
            <div className="h-8 w-16 rounded-full bg-slate-200 dark:bg-slate-800 animate-pulse" />
            <div className="h-8 w-20 rounded-full bg-slate-200 dark:bg-slate-800 animate-pulse" />
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="px-5 py-4 space-y-3">
        {/* Summary Card */}
        <div className="h-24 rounded-2xl bg-slate-200 dark:bg-slate-800 animate-pulse" />

        {/* Items */}
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-28 rounded-2xl bg-white dark:bg-slate-800 animate-pulse" />
        ))}
      </div>
    </div>
  );
}
