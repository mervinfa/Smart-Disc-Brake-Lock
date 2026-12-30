"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Lock } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { loginSchema, registerSchema, type LoginInput, type RegisterInput } from "./schemas";

interface AuthFormProps {
  mode: "login" | "register";
}

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const isRegister = mode === "register";

  const form = useForm<RegisterInput | LoginInput>({
    resolver: zodResolver(isRegister ? registerSchema : loginSchema),
    defaultValues: isRegister
      ? { fullName: "", email: "", password: "" }
      : { email: "", password: "" },
  });

  async function onSubmit(values: RegisterInput | LoginInput) {
    setServerError(null);
    const endpoint = isRegister ? "/api/auth/register" : "/api/auth/login";
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });

    const body = (await res.json().catch(() => null)) as
      | { error?: { message?: string } }
      | null;

    if (!res.ok) {
      setServerError(body?.error?.message ?? "Permintaan gagal. Coba lagi.");
      return;
    }

    router.push("/dashboard");
    router.refresh();
  }

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-4 py-12">
      <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-emerald-500 text-zinc-950">
            <Lock className="h-5 w-5" strokeWidth={2} />
          </div>
          <div>
            <h1 className="text-lg font-bold text-zinc-100">Smart Disc Lock</h1>
            <p className="text-xs text-zinc-400">Dekkson IoT Monitor</p>
          </div>
        </div>

        <h2 className="mt-6 text-base font-semibold text-zinc-100">
          {isRegister ? "Buat akun baru" : "Masuk ke dashboard"}
        </h2>

        <form onSubmit={form.handleSubmit(onSubmit)} className="mt-4 space-y-4">
          {isRegister && (
            <div>
              <label htmlFor="fullName" className="block text-sm font-medium text-zinc-400">
                Nama lengkap
              </label>
              <input
                id="fullName"
                type="text"
                autoComplete="name"
                {...form.register("fullName")}
                className="mt-1.5 min-h-[44px] w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 text-sm text-zinc-100 outline-none focus:border-emerald-500"
              />
              {"fullName" in form.formState.errors && form.formState.errors.fullName && (
                <p className="mt-1 text-xs text-rose-400">
                  {form.formState.errors.fullName.message}
                </p>
              )}
            </div>
          )}

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-zinc-400">
              Email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              {...form.register("email")}
              className="mt-1.5 min-h-[44px] w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 text-sm text-zinc-100 outline-none focus:border-emerald-500"
            />
            {form.formState.errors.email && (
              <p className="mt-1 text-xs text-rose-400">{form.formState.errors.email.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-zinc-400">
              Password
            </label>
            <input
              id="password"
              type="password"
              autoComplete={isRegister ? "new-password" : "current-password"}
              {...form.register("password")}
              className="mt-1.5 min-h-[44px] w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 text-sm text-zinc-100 outline-none focus:border-emerald-500"
            />
            {form.formState.errors.password && (
              <p className="mt-1 text-xs text-rose-400">
                {form.formState.errors.password.message}
              </p>
            )}
          </div>

          {serverError && (
            <div className="rounded-lg border border-rose-500/40 bg-rose-600/15 px-3 py-2 text-sm text-rose-400">
              {serverError}
            </div>
          )}

          <button
            type="submit"
            disabled={form.formState.isSubmitting}
            className="min-h-[44px] w-full rounded-lg bg-emerald-500 px-4 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-400 disabled:opacity-60"
          >
            {form.formState.isSubmitting
              ? "Memproses..."
              : isRegister
                ? "Daftar"
                : "Masuk"}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-zinc-400">
          {isRegister ? "Sudah punya akun? " : "Belum punya akun? "}
          <Link
            href={isRegister ? "/login" : "/register"}
            className="font-medium text-emerald-400 hover:underline"
          >
            {isRegister ? "Masuk di sini" : "Daftar di sini"}
          </Link>
        </p>
      </div>
    </div>
  );
}
