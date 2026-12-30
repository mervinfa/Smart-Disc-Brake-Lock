import { z } from "zod";

export const loginSchema = z
  .object({
    email: z.string().trim().email("Format email tidak valid"),
    password: z.string().min(8, "Kata sandi minimal 8 karakter"),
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
    password: z.string().min(8, "Kata sandi minimal 8 karakter"),
  })
  .strict();

export type RegisterInput = z.infer<typeof registerSchema>;
