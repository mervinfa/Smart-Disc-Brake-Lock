import { z } from "zod";

export const PASSWORD_UPPERCASE_REGEX = /[A-Z]/;
export const PASSWORD_SYMBOL_REGEX = /[^A-Za-z0-9]/;

export const passwordRequirements = [
  {
    id: "length",
    label: "Minimal 8 karakter",
    test: (value: string) => value.length >= 8,
  },
  {
    id: "uppercase",
    label: "Minimal 1 huruf kapital (A-Z)",
    test: (value: string) => PASSWORD_UPPERCASE_REGEX.test(value),
  },
  {
    id: "symbol",
    label: "Minimal 1 simbol (!@#$%^&*, dll.)",
    test: (value: string) => PASSWORD_SYMBOL_REGEX.test(value),
  },
] as const;

export const strongPasswordSchema = z
  .string()
  .min(8, "Kata sandi minimal 8 karakter")
  .max(128, "Kata sandi maksimal 128 karakter")
  .regex(PASSWORD_UPPERCASE_REGEX, "Kata sandi wajib mengandung minimal 1 huruf kapital")
  .regex(PASSWORD_SYMBOL_REGEX, "Kata sandi wajib mengandung minimal 1 simbol");

export const loginSchema = z
  .object({
    email: z.string().trim().email("Format email tidak valid").max(120),
    password: z.string().min(1, "Kata sandi wajib diisi").max(128),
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
    email: z.string().trim().email("Format email tidak valid").max(120),
    password: strongPasswordSchema,
  })
  .strict();

export type RegisterInput = z.infer<typeof registerSchema>;
