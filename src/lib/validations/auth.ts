import { z } from "zod";

export const loginSchema = z.object({
  email: z
    .string()
    .min(1, "E-posta adresi gerekli")
    .email("Gecerli bir e-posta adresi girin"),
  password: z
    .string()
    .min(1, "Sifre gerekli")
    .min(6, "Sifre en az 6 karakter olmali"),
});

export type LoginFormData = z.infer<typeof loginSchema>;

export const registerSchema = z
  .object({
    full_name: z
      .string()
      .min(1, "Ad soyad gerekli")
      .min(2, "Ad soyad en az 2 karakter olmali")
      .max(100, "Ad soyad en fazla 100 karakter olmali"),
    email: z
      .string()
      .min(1, "E-posta adresi gerekli")
      .email("Gecerli bir e-posta adresi girin"),
    password: z
      .string()
      .min(1, "Sifre gerekli")
      .min(8, "Sifre en az 8 karakter olmali")
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
        "Sifre en az bir buyuk harf, bir kucuk harf ve bir rakam icermeli"
      ),
    confirmPassword: z.string().min(1, "Sifre tekrari gerekli"),
    role: z.enum(["driver", "operator"], {
      message: "Kullanici tipi secin",
    }),
    phone: z
      .string()
      .optional()
      .refine(
        (val) => !val || /^(\+90|0)?[0-9]{10}$/.test(val),
        "Gecerli bir telefon numarasi girin"
      ),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Sifreler eslesmiyor",
    path: ["confirmPassword"],
  });

export type RegisterFormData = z.infer<typeof registerSchema>;

export const forgotPasswordSchema = z.object({
  email: z
    .string()
    .min(1, "E-posta adresi gerekli")
    .email("Gecerli bir e-posta adresi girin"),
});

export type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z
  .object({
    password: z
      .string()
      .min(1, "Sifre gerekli")
      .min(8, "Sifre en az 8 karakter olmali")
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
        "Sifre en az bir buyuk harf, bir kucuk harf ve bir rakam icermeli"
      ),
    confirmPassword: z.string().min(1, "Sifre tekrari gerekli"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Sifreler eslesmiyor",
    path: ["confirmPassword"],
  });

export type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>;
