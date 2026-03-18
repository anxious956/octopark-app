"use client";

import { useEffect } from "react";
import { AlertTriangle, RefreshCw, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui";
import { useRouter } from "next/navigation";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const router = useRouter();

  useEffect(() => {
    // Log error for monitoring
  }, [error]);

  return (
    <div className="min-h-dvh bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-6">
      <div className="text-center max-w-sm">
        <div className="mx-auto w-16 h-16 rounded-2xl bg-red-100 dark:bg-red-950 flex items-center justify-center mb-5">
          <AlertTriangle className="w-8 h-8 text-red-600 dark:text-red-400" />
        </div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
          Bir Hata Olustu
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 mb-6">
          Beklenmedik bir hata meydana geldi. Lutfen tekrar deneyin.
        </p>
        <div className="flex flex-col gap-3">
          <Button
            onClick={reset}
            className="w-full gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Tekrar Dene
          </Button>
          <Button
            variant="outline"
            onClick={() => router.back()}
            className="w-full gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Geri Don
          </Button>
        </div>
      </div>
    </div>
  );
}
