"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion, AnimatePresence } from "framer-motion";
import {
  Mail,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import { toast } from "@/components/ui/toast";
import { supabase, isSupabaseMock } from "@/lib/supabase/client";
import {
  forgotPasswordSchema,
  type ForgotPasswordFormData,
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

export default function ForgotPasswordPage() {
  const [isEmailSent, setIsEmailSent] = useState(false);

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  async function onSubmit(data: ForgotPasswordFormData) {
    if (isSupabaseMock()) {
      await new Promise((r) => setTimeout(r, 800));
      setIsEmailSent(true);
      return;
    }

    const { error } = await supabase.auth.resetPasswordForEmail(data.email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });

    if (error) {
      toast.error("Bir hata olustu. Lutfen tekrar deneyin.");
      return;
    }

    setIsEmailSent(true);
  }

  return (
    <AnimatePresence mode="wait">
      {!isEmailSent ? (
        <motion.div
          key="form"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          exit={{ opacity: 0, y: -20 }}
          className="space-y-6"
        >
          {/* Back Button */}
          <motion.div variants={itemVariants}>
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 text-[14px] text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors group"
            >
              <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
              <span>Girise Don</span>
            </Link>
          </motion.div>

          {/* Title */}
          <motion.div variants={itemVariants} className="space-y-1.5">
            <h1 className="text-[28px] font-bold text-slate-900 dark:text-white tracking-tight">
              Sifremi Unuttum
            </h1>
            <p className="text-[14px] text-slate-500 dark:text-slate-400">
              E-posta adresinizi girin, size sifre sifirlama baglantisi
              gonderelim.
            </p>
          </motion.div>

          {/* Form */}
          <motion.form
            variants={itemVariants}
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-5"
          >
            {/* Email Field */}
            <div className="space-y-2">
              <label className="text-[13px] font-semibold text-slate-700 dark:text-slate-200 pl-1 block">
                E-posta Adresi
              </label>
              <div className="relative group">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 dark:text-slate-500 pointer-events-none transition-colors group-focus-within:text-primary" />
                <input
                  type="email"
                  placeholder="you@example.com"
                  autoComplete="email"
                  className="w-full h-[52px] pl-12 pr-4 rounded-2xl bg-white dark:bg-white/[0.07] text-[15px] text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 border border-slate-200 dark:border-white/15 focus:border-primary focus:ring-2 focus:ring-primary/20 dark:focus:border-primary dark:focus:ring-primary/30 outline-none transition-all duration-200"
                  {...register("email")}
                />
              </div>
              {errors.email && (
                <motion.p
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-[12px] text-red-500 dark:text-red-400 pl-1 font-medium"
                >
                  {errors.email.message}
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
                  <span>Sifirlama Baglantisi Gonder</span>
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </motion.button>
          </motion.form>
        </motion.div>
      ) : (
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
              E-posta Gonderildi
            </h2>
            <p className="text-[14px] text-slate-500 dark:text-slate-400 max-w-[300px] mx-auto leading-relaxed">
              <span className="font-semibold text-slate-700 dark:text-slate-300">
                {getValues("email")}
              </span>
              {" "}
              adresine sifra sifirlama baglantisi gonderdik. Lutfen e-posta
              kutunuzu kontrol edin.
            </p>
          </motion.div>

          {/* Action Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="pt-2 space-y-3"
          >
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={() => setIsEmailSent(false)}
              className="w-full h-[52px] rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-[15px] font-semibold hover:bg-slate-50 dark:hover:bg-slate-750 active:bg-slate-100 dark:active:bg-slate-700 transition-all duration-200"
            >
              Tekrar Gonder
            </motion.button>
            <Link href="/login" className="block">
              <motion.button
                whileTap={{ scale: 0.97 }}
                className="w-full h-[52px] rounded-2xl text-slate-600 dark:text-slate-400 text-[15px] font-semibold hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800 transition-all duration-200"
              >
                Girise Don
              </motion.button>
            </Link>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
