"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { Mail, Lock, ArrowRight, Chrome, Eye, EyeOff } from "lucide-react";
import { toast } from "@/components/ui/toast";
import { supabase } from "@/lib/supabase/client";
import { isMockMode, mockSignIn } from "@/lib/supabase/mock-auth";
import { useAuthStore } from "@/stores/auth-store";
import { loginSchema, type LoginFormData } from "@/lib/validations/auth";
import type { Profile } from "@/types";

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

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const setUser = useAuthStore((s) => s.setUser);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  function getRedirectPath(role: string): string {
    const redirect = searchParams.get("redirect");
    if (redirect && redirect.startsWith("/")) return redirect;
    return role === "operator" ? "/dashboard" : "/map";
  }

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  async function onSubmit(data: LoginFormData) {
    if (isMockMode()) {
      const { profile, error } = await mockSignIn({
        email: data.email,
        password: data.password,
      });
      if (error) {
        toast.error(error);
        return;
      }
      if (profile) {
        setUser(profile);
        toast.success("Giris basarili!");
        const target = getRedirectPath(profile.role);
        window.location.href = target;
      }
      return;
    }

    const { data: authData, error } = await supabase.auth.signInWithPassword({
      email: data.email,
      password: data.password,
    });

    if (error) {
      toast.error(
        error.message === "Invalid login credentials"
          ? "E-posta veya sifre hatali"
          : error.message
      );
      return;
    }

    if (authData.user) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", authData.user.id)
        .single();

      if (profile) {
        const profileWithEmail: Profile = {
          ...(profile as Profile),
          email: authData.user.email ?? undefined,
        };
        setUser(profileWithEmail);
        toast.success("Giris basarili!");
        const target = getRedirectPath(profile.role);
        window.location.href = target;
      }
    }
  }

  async function handleGoogleLogin() {
    setIsGoogleLoading(true);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/api/auth/callback`,
      },
    });
    if (error) {
      toast.error("Google giris hatasi");
      setIsGoogleLoading(false);
    }
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      {/* Title */}
      <motion.div variants={itemVariants} className="space-y-1.5">
        <h1 className="text-[28px] font-bold text-slate-900 dark:text-white tracking-tight leading-tight">
          Tekrar Hosgeldiniz
        </h1>
        <p className="text-[14px] text-slate-500 dark:text-slate-400">
          Hesabiniza giris yapin
        </p>
      </motion.div>

      {/* Google Login Button */}
      <motion.button
        variants={itemVariants}
        whileTap={{ scale: 0.97 }}
        onClick={handleGoogleLogin}
        disabled={isGoogleLoading}
        className="w-full h-[52px] rounded-2xl bg-white dark:bg-white/10 border border-slate-200 dark:border-white/20 flex items-center justify-center gap-3 text-[15px] font-semibold text-slate-900 dark:text-white shadow-sm hover:bg-slate-50 dark:hover:bg-white/15 active:bg-slate-100 dark:active:bg-white/20 transition-all duration-200 disabled:opacity-60"
      >
        {isGoogleLoading ? (
          <div className="w-5 h-5 border-2 border-slate-300 dark:border-white/30 border-t-slate-900 dark:border-t-white rounded-full animate-spin" />
        ) : (
          <Chrome className="w-5 h-5 text-slate-600 dark:text-white/70" />
        )}
        Google ile Giris Yap
      </motion.button>

      {/* Divider */}
      <motion.div variants={itemVariants} className="relative py-2">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full h-px bg-gradient-to-r from-transparent via-slate-300 dark:via-white/20 to-transparent" />
        </div>
        <div className="relative flex justify-center">
          <span className="bg-slate-50 dark:bg-slate-900 px-4 text-[12px] text-slate-400 dark:text-slate-500 font-medium">
            veya e-posta ile
          </span>
        </div>
      </motion.div>

      {/* Login Form */}
      <motion.form
        variants={itemVariants}
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-4"
      >
        {/* Email Field */}
        <div className="space-y-1.5">
          <label className="text-[13px] font-semibold text-slate-700 dark:text-slate-200 pl-1 block">
            E-posta
          </label>
          <div className="relative group">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 dark:text-slate-500 pointer-events-none transition-colors group-focus-within:text-primary" />
            <input
              type="email"
              placeholder="ornek@email.com"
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

        {/* Password Field */}
        <div className="space-y-1.5">
          <label className="text-[13px] font-semibold text-slate-700 dark:text-slate-200 pl-1 block">
            Sifre
          </label>
          <div className="relative group">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 dark:text-slate-500 pointer-events-none transition-colors group-focus-within:text-primary" />
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Sifrenizi girin"
              autoComplete="current-password"
              className="w-full h-[52px] pl-12 pr-12 rounded-2xl bg-white dark:bg-white/[0.07] text-[15px] text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 border border-slate-200 dark:border-white/15 focus:border-primary focus:ring-2 focus:ring-primary/20 dark:focus:border-primary dark:focus:ring-primary/30 outline-none transition-all duration-200"
              {...register("password")}
            />
            <motion.button
              type="button"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center rounded-xl hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
              aria-label={showPassword ? "Sifreyi gizle" : "Sifreyi goster"}
            >
              {showPassword ? (
                <EyeOff className="w-5 h-5 text-slate-400 dark:text-slate-400" />
              ) : (
                <Eye className="w-5 h-5 text-slate-400 dark:text-slate-400" />
              )}
            </motion.button>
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
        </div>

        {/* Forgot Password Link */}
        <div className="flex justify-end">
          <Link
            href="/forgot-password"
            className="text-[13px] text-primary font-semibold hover:text-blue-700 active:opacity-70 transition-all"
          >
            Sifremi Unuttum
          </Link>
        </div>

        {/* Submit Button */}
        <motion.button
          whileTap={{ scale: 0.97 }}
          type="submit"
          disabled={isSubmitting}
          className="w-full h-[52px] rounded-2xl bg-gradient-to-r from-primary to-blue-600 text-white text-[15px] font-semibold flex items-center justify-center gap-2 shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 active:shadow-md transition-all duration-200 disabled:opacity-60"
        >
          {isSubmitting ? (
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
              className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full"
            />
          ) : (
            <>
              <span>Giris Yap</span>
              <ArrowRight className="w-5 h-5" />
            </>
          )}
        </motion.button>
      </motion.form>

      {/* Sign Up Link */}
      <motion.p
        variants={itemVariants}
        className="text-center text-[14px] text-slate-600 dark:text-slate-400"
      >
        Hesabiniz yok mu?{" "}
        <Link
          href="/register"
          className="text-primary font-semibold hover:text-blue-700 active:opacity-70 transition-all"
        >
          Kayit Olun
        </Link>
      </motion.p>
    </motion.div>
  );
}
