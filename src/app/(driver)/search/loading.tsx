import { SkeletonList } from "@/components/ui";
export default function SearchLoading() {
  return (
    <div className="min-h-dvh bg-bg-light dark:bg-bg-dark">
      <div className="px-4 pt-4 pb-3 safe-top">
        <div className="h-7 w-40 bg-slate-200 dark:bg-slate-800 rounded-lg animate-pulse mb-3" />
        <div className="h-11 bg-slate-200 dark:bg-slate-800 rounded-xl animate-pulse mb-3" />
        <div className="flex gap-2">{Array.from({length:4}).map((_,i)=>(<div key={i} className="h-8 w-16 bg-slate-200 dark:bg-slate-800 rounded-full animate-pulse" />))}</div>
      </div>
      <div className="px-4 py-3"><SkeletonList count={6} /></div>
    </div>
  );
}
