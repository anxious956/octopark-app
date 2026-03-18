"use client";

import { useEffect } from "react";
import { AlertTriangle, RefreshCw, ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";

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
    console.error("Auth error:", error);
  }, [error]);

  return (
    <div className="min-h-dvh bg-gradient-to-b from-white via-slate-50 to-white dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="text-center max-w-sm"
      >
        {/* Error Icon */}
        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
          className="mx-auto w-16 h-16 rounded-2xl bg-red-100 dark:bg-red-900/30 flex items-center justify-center mb-6"
        >
          <AlertTriangle className="w-8 h-8 text-red-600 dark:text-red-400" />
        </motion.div>

        {/* Message */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-6"
        >
          <h2 className="text-[24px] font-bold text-slate-900 dark:text-white mb-2">
            Bir Hata Olustu
          </h2>
          <p className="text-[14px] text-slate-500 dark:text-slate-400">
            Beklenmedik bir hata meydana geldi. Lutfen tekrar deneyin.
          </p>
        </motion.div>

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="flex flex-col gap-3"
        >
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={reset}
            className="w-full h-[52px] rounded-2xl bg-gradient-to-br from-primary to-blue-600 text-white text-[15px] font-semibold flex items-center justify-center gap-2 shadow-lg shadow-primary/30 hover:shadow-xl hover:shadow-primary/40 active:shadow-md active:shadow-primary/25 transition-all duration-200"
          >
            <RefreshCw className="w-5 h-5" />
            Tekrar Dene
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={() => router.back()}
            className="w-full h-[52px] rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-[15px] font-semibold flex items-center justify-center gap-2 hover:bg-slate-50 dark:hover:bg-slate-750 active:bg-slate-100 dark:active:bg-slate-700 transition-all duration-200"
          >
            <ArrowLeft className="w-5 h-5" />
            Geri Don
          </motion.button>
        </motion.div>
      </motion.div>
    </div>
  );
}
