"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import {
  Mail,
  Lock,
  User,
  Phone,
  ArrowRight,
  Car,
  Building2,
  Check,
  Chrome,
} from "lucide-react";
import { toast } from "@/components/ui/toast";
import { supabase } from "@/lib/supabase/client";
import { isMockMode, mockSignUp } from "@/lib/supabase/mock-auth";
import { useAuthStore } from "@/stores/auth-store";
import { registerSchema, type RegisterFormData } from "@/lib/validations/auth";
import type { Profile } from "@/types";

const roles = [
  {
    value: "driver" as const,
    label: "Surucu",
    description: "Park yeri bul ve rezerve et",
    icon: Car,
  },
  {
    value: "operator" as const,
    label: "Isletmeci",
    description: "Park alanlarini yonet",
    icon: Building2,
  },
];

const containerVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.4,
      ease: [0.23, 1, 0.32, 1] as const,
      staggerChildren: 0.06,
      delayChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
};

export default function RegisterPage() {
  const setUser = useAuthStore((s) => s.setUser);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      role: "driver",
    },
  });

  const selectedRole = watch("role");

  async function onSubmit(data: RegisterFormData) {
    if (isMockMode()) {
      const { profile, error } = await mockSignUp({
        email: data.email,
        password: data.password,
        full_name: data.full_name,
        phone: data.phone,
        role: data.role,
      });
      if (error) {
        toast.error(error);
        return;
      }
      if (profile) {
        setUser(profile);
        toast.success("Hesabiniz olusturuldu!");
        window.location.href = data.role === "operator" ? "/dashboard" : "/map";
      }
      return;
    }

    const { data: authData, error: signUpError } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        data: {
          full_name: data.full_name,
          role: data.role,
        },
      },
    });

    if (signUpError) {
      toast.error(
        signUpError.message.includes("already registered")
          ? "Bu e-posta adresi zaten kayitli"
          : signUpError.message
      );
      return;
    }

    if (authData.user) {
      const { error: profileError } = await supabase.from("profiles").insert({
        id: authData.user.id,
        role: data.role,
        full_name: data.full_name,
        phone: data.phone || null,
      });

      if (profileError) {
        toast.error("Profil olusturulurken hata olustu");
        return;
      }

      const profile: Profile = {
        id: authData.user.id,
        role: data.role,
        full_name: data.full_name,
        phone: data.phone || null,
        avatar_url: null,
        preferred_language: "tr",
        notification_preferences: { push: true, email: true, sms: false },
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      setUser(profile);
      toast.success("Hesabiniz olusturuldu!");
      window.location.href = data.role === "operator" ? "/dashboard" : "/map";
    }
  }

  async function handleGoogleRegister() {
    setIsGoogleLoading(true);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/api/auth/callback`,
      },
    });
    if (error) {
      toast.error("Google kayit hatasi");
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
      <motion.div variants={itemVariants} className="text-center space-y-1.5">
        <h1 className="text-[28px] font-bold text-slate-900 dark:text-white tracking-tight">
          Hesap Olusturun
        </h1>
        <p className="text-[14px] text-slate-500 dark:text-slate-400">
          Akilli park deneyiminin bir parcasi ol
        </p>
      </motion.div>

      {/* Role Selection */}
      <motion.div variants={itemVariants} className="grid grid-cols-2 gap-3">
        {roles.map((role) => {
          const Icon = role.icon;
          const isSelected = selectedRole === role.value;
          return (
            <motion.button
              key={role.value}
              type="button"
              whileTap={{ scale: 0.95 }}
              onClick={() => setValue("role", role.value, { shouldValidate: true })}
              className={`relative flex flex-col items-center gap-2.5 p-4 rounded-xl border-2 transition-all duration-200 cursor-pointer ${
                isSelected
                  ? "border-primary/60 bg-primary/8 dark:bg-primary/12 shadow-lg shadow-primary/15"
                  : "border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600"
              }`}
            >
              {isSelected && (
                <motion.div
                  layoutId="role-check"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute top-2 right-2 h-5 w-5 rounded-full bg-gradient-to-br from-primary to-blue-600 flex items-center justify-center shadow-md"
                >
                  <Check className="h-3 w-3 text-white" />
                </motion.div>
              )}
              <motion.div
                animate={{
                  scale: isSelected ? 1.1 : 1,
                  rotate: isSelected ? 0 : 0,
                }}
                className={`h-10 w-10 rounded-xl flex items-center justify-center transition-all duration-200 ${
                  isSelected
                    ? "bg-gradient-to-br from-primary to-blue-600 text-white shadow-lg shadow-primary/30"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
                }`}
              >
                <Icon className="h-5 w-5" />
              </motion.div>
              <div className="text-center">
                <p
                  className={`text-sm font-semibold transition-colors ${
                    isSelected
                      ? "text-primary"
                      : "text-slate-700 dark:text-slate-300"
                  }`}
                >
                  {role.label}
                </p>
                <p className="text-[12px] text-slate-500 dark:text-slate-500 mt-0.5">
                  {role.description}
                </p>
              </div>
            </motion.button>
          );
        })}
      </motion.div>

      {/* Google Register */}
      <motion.button
        variants={itemVariants}
        whileTap={{ scale: 0.97 }}
        onClick={handleGoogleRegister}
        disabled={isGoogleLoading}
        className="w-full h-[52px] rounded-2xl bg-white dark:bg-white/10 border border-slate-200 dark:border-white/20 flex items-center justify-center gap-3 text-[15px] font-semibold text-slate-900 dark:text-white shadow-sm hover:bg-slate-50 dark:hover:bg-slate-750 active:bg-slate-100 dark:active:bg-slate-700 transition-all duration-200 disabled:opacity-60"
      >
        {isGoogleLoading ? (
          <div className="w-5 h-5 border-2 border-slate-300 dark:border-white/30 border-t-slate-900 dark:border-t-white rounded-full animate-spin" />
        ) : (
          <Chrome className="w-5 h-5 text-slate-600 dark:text-white/70" />
        )}
        Google ile Kayit Ol
      </motion.button>

      {/* Divider */}
      <motion.div variants={itemVariants} className="relative py-3">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full h-px bg-gradient-to-r from-transparent via-slate-300 dark:via-white/20 to-transparent" />
        </div>
        <div className="relative flex justify-center">
          <span className="bg-white dark:bg-slate-900 px-3 text-[12px] text-slate-500 dark:text-slate-400 font-medium">
            veya e-posta ile
          </span>
        </div>
      </motion.div>

      {/* Register Form */}
      <motion.form
        variants={itemVariants}
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-3.5"
      >
        {/* Name Field */}
        <div className="space-y-2">
          <label className="text-[13px] font-semibold text-slate-700 dark:text-slate-200 pl-1 block">
            Ad Soyad
          </label>
          <div className="relative group">
            <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 dark:text-slate-500 pointer-events-none transition-colors group-focus-within:text-primary" />
            <input
              type="text"
              placeholder="Adiniz Soyadiniz"
              autoComplete="name"
              className="w-full h-[52px] pl-12 pr-4 rounded-2xl bg-white dark:bg-white/[0.07] text-[15px] text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 border border-slate-200 dark:border-white/15 focus:border-primary focus:ring-2 focus:ring-primary/20 dark:focus:border-primary dark:focus:ring-primary/30 outline-none transition-all duration-200"
              {...register("full_name")}
            />
          </div>
          {errors.full_name && (
            <motion.p
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-[12px] text-red-500 dark:text-red-400 pl-1 font-medium"
            >
              {errors.full_name.message}
            </motion.p>
          )}
        </div>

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

        {/* Phone Field (Optional) */}
        <div className="space-y-2">
          <label className="text-[13px] font-semibold text-slate-700 dark:text-slate-200 pl-1 block">
            Telefon (Opsiyonel)
          </label>
          <div className="relative group">
            <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 dark:text-slate-500 pointer-events-none transition-colors group-focus-within:text-primary" />
            <input
              type="tel"
              placeholder="0532 123 4567"
              autoComplete="tel"
              className="w-full h-[52px] pl-12 pr-4 rounded-2xl bg-white dark:bg-white/[0.07] text-[15px] text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 border border-slate-200 dark:border-white/15 focus:border-primary focus:ring-2 focus:ring-primary/20 dark:focus:border-primary dark:focus:ring-primary/30 outline-none transition-all duration-200"
              {...register("phone")}
            />
          </div>
          {errors.phone && (
            <motion.p
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-[12px] text-red-500 dark:text-red-400 pl-1 font-medium"
            >
              {errors.phone.message}
            </motion.p>
          )}
        </div>

        {/* Password Field */}
        <div className="space-y-2">
          <label className="text-[13px] font-semibold text-slate-700 dark:text-slate-200 pl-1 block">
            Sifre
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
              <span>Kayit Ol</span>
              <ArrowRight className="w-5 h-5" />
            </>
          )}
        </motion.button>
      </motion.form>

      {/* Login Link */}
      <motion.p
        variants={itemVariants}
        className="text-center text-[14px] text-slate-600 dark:text-slate-400"
      >
        Zaten hesabiniz var mi?{" "}
        <Link
          href="/login"
          className="text-primary font-semibold hover:text-blue-700 active:opacity-70 transition-all"
        >
          Giris Yapin
        </Link>
      </motion.p>
    </motion.div>
  );
}
