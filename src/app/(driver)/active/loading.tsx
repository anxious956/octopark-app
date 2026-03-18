export default function ActiveLoading() {
  return (
    <div className="min-h-dvh bg-bg-light dark:bg-bg-dark flex flex-col items-center justify-center p-6">
      <div className="w-48 h-48 rounded-full bg-slate-200 dark:bg-slate-800 animate-pulse mb-6" />
      <div className="h-6 w-40 bg-slate-200 dark:bg-slate-800 rounded-lg animate-pulse mb-2" />
      <div className="h-4 w-56 bg-slate-200 dark:bg-slate-800 rounded animate-pulse mb-8" />
      <div className="w-full max-w-sm space-y-3">
        <div className="h-12 rounded-xl bg-slate-200 dark:bg-slate-800 animate-pulse" />
        <div className="h-12 rounded-xl bg-slate-200 dark:bg-slate-800 animate-pulse" />
      </div>
    </div>
  );
}
