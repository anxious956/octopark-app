"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { type ReactNode } from "react";
import { Zap } from "lucide-react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh flex flex-col bg-gradient-to-b from-slate-50 to-white dark:from-slate-900 dark:to-slate-950">
      {/* Ambient background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-32 left-1/4 w-[400px] h-[400px] bg-blue-500/5 dark:bg-blue-500/10 rounded-full blur-3xl" />
        <div className="absolute top-1/2 -right-32 w-[300px] h-[300px] bg-emerald-500/5 dark:bg-emerald-500/10 rounded-full blur-3xl" />
      </div>

      {/* Scrollable content */}
      <div className="relative z-10 flex-1 overflow-y-auto">
        {/* Top safe area */}
        <div className="safe-top" />

        {/* Logo */}
        <div className="flex items-center justify-center pt-12 pb-8 px-6">
          <Link
            href="/"
            className="flex flex-col items-center gap-3 active:opacity-70 transition-opacity"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.4 }}
              className="relative w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/25"
            >
              <Zap className="w-7 h-7 text-white fill-white" />
              <div className="absolute -bottom-1 -right-1 h-3.5 w-3.5 rounded-full bg-emerald-500 border-[2.5px] border-slate-50 dark:border-slate-900" />
            </motion.div>
            <motion.span
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight"
            >
              Octo<span className="text-blue-500">Park</span>
            </motion.span>
          </Link>
        </div>

        {/* Form content */}
        <div className="px-6 pb-12">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.15 }}
            className="w-full max-w-sm mx-auto"
          >
            {children}
          </motion.div>
        </div>
      </div>

      {/* Footer */}
      <div className="py-4 text-center text-[11px] text-slate-400 dark:text-slate-600 safe-bottom relative z-10">
        OctoPark &copy; {new Date().getFullYear()}
      </div>
    </div>
  );
}
