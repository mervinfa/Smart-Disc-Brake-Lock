import { z } from "zod";

export const loginSchema = z
  .object({
    email: z.string().trim().email("Format email tidak valid").max(120),
    password: z.string().min(1, "Password wajib diisi").max(128),
  })
  .strict();

export const registerSchema = z
  .object({
    fullName: z.string().trim().min(1, "Nama lengkap wajib diisi").max(80),
    email: z.string().trim().email("Format email tidak valid").max(120),
    password: z.string().min(8, "Password minimal 8 karakter").max(128),
  })
  .strict();

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
