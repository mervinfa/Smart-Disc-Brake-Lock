import { z } from "zod";

const PASSWORD_UPPERCASE_REGEX = /[A-Z]/;
const PASSWORD_SYMBOL_REGEX = /[^A-Za-z0-9]/;

export const loginSchema = z
  .object({
    email: z.string().trim().email("Format email tidak valid"),
    password: z.string().min(1, "Kata sandi wajib diisi"),
  })
  .strict();

export type LoginInput = z.infer<typeof loginSchema>;

export const registerSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(1, "Nama lengkap wajib diisi")
      .max(80, "Nama lengkap maksimal 80 karakter"),
    email: z.string().trim().email("Format email tidak valid"),
    password: z
      .string()
      .min(8, "Kata sandi minimal 8 karakter")
      .max(128, "Kata sandi maksimal 128 karakter")
      .regex(PASSWORD_UPPERCASE_REGEX, "Kata sandi wajib mengandung minimal 1 huruf kapital")
      .regex(PASSWORD_SYMBOL_REGEX, "Kata sandi wajib mengandung minimal 1 simbol"),
  })
  .strict();

export type RegisterInput = z.infer<typeof registerSchema>;
