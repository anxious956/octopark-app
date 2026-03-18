"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion, AnimatePresence } from "framer-motion";
import { Lock, ArrowRight, CheckCircle2 } from "lucide-react";
import { toast } from "@/components/ui/toast";
import { supabase, isSupabaseMock } from "@/lib/supabase/client";
import {
  resetPasswordSchema,
  type ResetPasswordFormData,
} from "@/lib/validations/auth";

const containerVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.4,
      ease: [0.23, 1, 0.32, 1] as const,
      staggerChildren: 0.08,
      delayChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
};

export default function ResetPasswordPage() {
  const router = useRouter();
  const [isSuccess, setIsSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema),
  });

  async function onSubmit(data: ResetPasswordFormData) {
    if (isSupabaseMock()) {
      await new Promise((r) => setTimeout(r, 800));
      setIsSuccess(true);
      return;
    }

    const { error } = await supabase.auth.updateUser({
      password: data.password,
    });

    if (error) {
      toast.error("Sifre guncellenirken bir hata olustu.");
      return;
    }

    setIsSuccess(true);
  }

  return (
    <AnimatePresence mode="wait">
      {isSuccess ? (
        <motion.div
          key="success"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          transition={{ duration: 0.3 }}
          className="text-center space-y-5 py-6"
        >
          {/* Success Icon */}
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 20, delay: 0.1 }}
            className="mx-auto h-16 w-16 rounded-full bg-gradient-to-br from-secondary/20 to-secondary/10 dark:from-secondary/30 dark:to-secondary/15 flex items-center justify-center"
          >
            <CheckCircle2 className="h-8 w-8 text-secondary" />
          </motion.div>

          {/* Message */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="space-y-2"
          >
            <h2 className="text-[24px] font-bold text-slate-900 dark:text-white">
              Sifre Guncellendi
            </h2>
            <p className="text-[14px] text-slate-500 dark:text-slate-400 max-w-[300px] mx-auto">
              Sifreniz basariyla guncellendi. Artik yeni sifrenizle giris
              yapabilirsiniz.
            </p>
          </motion.div>

          {/* Action Button */}
          <motion.button
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => router.push("/login")}
            className="w-full h-[52px] rounded-2xl bg-gradient-to-br from-primary to-blue-600 text-white text-[15px] font-semibold flex items-center justify-center gap-2 shadow-lg shadow-primary/30 hover:shadow-xl hover:shadow-primary/40 active:shadow-md active:shadow-primary/25 transition-all duration-200 mt-2"
          >
            <span>Girise Git</span>
            <ArrowRight className="w-5 h-5" />
          </motion.button>
        </motion.div>
      ) : (
        <motion.div
          key="form"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          exit={{ opacity: 0, y: -20 }}
          className="space-y-6"
        >
          {/* Title */}
          <motion.div variants={itemVariants} className="space-y-1.5">
            <h1 className="text-[28px] font-bold text-slate-900 dark:text-white tracking-tight">
              Yeni Sifre Belirle
            </h1>
            <p className="text-[14px] text-slate-500 dark:text-slate-400">
              Hesabiniz icin guclu bir sifre olusturun.
            </p>
          </motion.div>

          {/* Form */}
          <motion.form
            variants={itemVariants}
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-4"
          >
            {/* Password Field */}
            <div className="space-y-2">
              <label className="text-[13px] font-semibold text-slate-700 dark:text-slate-200 pl-1 block">
                Yeni Sifre
              </label>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 dark:text-slate-500 pointer-events-none transition-colors group-focus-within:text-primary" />
                <input
                  type="password"
                  placeholder="En az 8 karakter"
                  autoComplete="new-password"
                  className="w-full h-[52px] pl-12 pr-4 rounded-2xl bg-white dark:bg-white/[0.07] text-[15px] text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 border border-slate-200 dark:border-white/15 focus:border-primary focus:ring-2 focus:ring-primary/20 dark:focus:border-primary dark:focus:ring-primary/30 outline-none transition-all duration-200"
                  {...register("password")}
                />
              </div>
              {errors.password && (
                <motion.p
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-[12px] text-red-500 dark:text-red-400 pl-1 font-medium"
                >
                  {errors.password.message}
                </motion.p>
              )}
              <p className="text-[11px] text-slate-500 dark:text-slate-500 pl-1">
                Buyuk harf, kucuk harf ve rakam icermeli
              </p>
            </div>

            {/* Confirm Password Field */}
            <div className="space-y-2">
              <label className="text-[13px] font-semibold text-slate-700 dark:text-slate-200 pl-1 block">
                Sifre Tekrari
              </label>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 dark:text-slate-500 pointer-events-none transition-colors group-focus-within:text-primary" />
                <input
                  type="password"
                  placeholder="Sifrenizi tekrar girin"
                  autoComplete="new-password"
                  className="w-full h-[52px] pl-12 pr-4 rounded-2xl bg-white dark:bg-white/[0.07] text-[15px] text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 border border-slate-200 dark:border-white/15 focus:border-primary focus:ring-2 focus:ring-primary/20 dark:focus:border-primary dark:focus:ring-primary/30 outline-none transition-all duration-200"
                  {...register("confirmPassword")}
                />
              </div>
              {errors.confirmPassword && (
                <motion.p
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-[12px] text-red-500 dark:text-red-400 pl-1 font-medium"
                >
                  {errors.confirmPassword.message}
                </motion.p>
              )}
            </div>

            {/* Submit Button */}
            <motion.button
              whileTap={{ scale: 0.97 }}
              type="submit"
              disabled={isSubmitting}
              className="w-full h-[52px] rounded-2xl bg-gradient-to-br from-primary to-blue-600 text-white text-[15px] font-semibold flex items-center justify-center gap-2 shadow-lg shadow-primary/30 hover:shadow-xl hover:shadow-primary/40 active:shadow-md active:shadow-primary/25 transition-all duration-200 disabled:opacity-60"
            >
              {isSubmitting ? (
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full"
                />
              ) : (
                <>
                  <span>Sifreyi Guncelle</span>
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </motion.button>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
