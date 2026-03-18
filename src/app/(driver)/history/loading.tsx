import { SkeletonList } from "@/components/ui";
export default function HistoryLoading() {
  return (
    <div className="min-h-dvh bg-bg-light dark:bg-bg-dark">
      <div className="px-4 pt-4 pb-3 safe-top">
        <div className="h-7 w-32 bg-slate-200 dark:bg-slate-800 rounded-lg animate-pulse mb-4" />
        <div className="flex gap-2 mb-4">{Array.from({length:3}).map((_,i)=>(<div key={i} className="h-9 flex-1 bg-slate-200 dark:bg-slate-800 rounded-lg animate-pulse" />))}</div>
      </div>
      <div className="px-4"><SkeletonList count={5} /></div>
    </div>
  );
}
