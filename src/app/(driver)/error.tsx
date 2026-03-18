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
    <div className="min-h-dvh bg-bg-light dark:bg-bg-dark flex items-center justify-center p-6">
      <div className="text-center max-w-sm">
        <div className="mx-auto w-16 h-16 rounded-2xl bg-danger/10 dark:bg-danger/20 flex items-center justify-center mb-5">
          <AlertTriangle className="w-8 h-8 text-danger" />
        </div>
        <h2 className="text-xl font-bold text-text-primary dark:text-text-dark-primary mb-2">
          Bir Hata Olustu
        </h2>
        <p className="text-sm text-text-secondary dark:text-text-dark-secondary mb-6">
          Beklenmedik bir hata meydana geldi. Lutfen tekrar deneyin.
        </p>
        <div className="flex flex-col gap-3">
          <Button
            variant="primary"
            fullWidth
            size="lg"
            onClick={reset}
            leftIcon={<RefreshCw className="w-4 h-4" />}
          >
            Tekrar Dene
          </Button>
          <Button
            variant="ghost"
            fullWidth
            size="lg"
            onClick={() => router.back()}
            leftIcon={<ArrowLeft className="w-4 h-4" />}
          >
            Geri Don
          </Button>
        </div>
      </div>
    </div>
  );
}
