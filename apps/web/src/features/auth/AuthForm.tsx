"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Check, Eye, EyeOff, Lock, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import {
  loginSchema,
  passwordRequirements,
  registerSchema,
  type LoginInput,
  type RegisterInput,
} from "./schemas";

interface AuthFormProps {
  mode: "login" | "register";
}

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const isRegister = mode === "register";

  const form = useForm<RegisterInput | LoginInput>({
    resolver: zodResolver(isRegister ? registerSchema : loginSchema),
    defaultValues: isRegister
      ? { fullName: "", email: "", password: "" }
      : { email: "", password: "" },
  });

  const passwordValue = form.watch("password") ?? "";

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
    <div className="relative mx-auto flex min-h-screen w-full max-w-md flex-col justify-center overflow-x-clip px-4 py-12">
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="anim-ambient absolute left-1/4 top-1/4 h-72 w-72 rounded-full bg-emerald-500/10 blur-3xl" />
        <div className="anim-ambient absolute bottom-1/4 right-1/4 h-64 w-64 rounded-full bg-sky-500/8 blur-3xl [animation-delay:4s]" />
      </div>

      <Link
        href="/"
        className="anim-fade-up mb-4 inline-flex w-fit min-h-[44px] items-center gap-1.5 text-sm text-zinc-400 transition duration-200 hover:text-zinc-100"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={2} />
        Kembali ke beranda
      </Link>

      <div className="glass-panel anim-fade-up anim-delay-1 rounded-xl p-6 sm:p-7">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500 text-zinc-950">
            <Lock className="h-5 w-5" strokeWidth={2.2} />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-zinc-100">
              Smart Disc Lock
            </h1>
            <p className="font-mono text-xs text-zinc-400">Dekkson IoT Monitor</p>
          </div>
        </div>

        <div className="mt-6">
          <h2 className="text-base font-semibold text-zinc-100">
            {isRegister ? "Buat akun baru" : "Masuk ke dashboard"}
          </h2>
          <p className="mt-1 text-xs text-zinc-400">
            {isRegister
              ? "Gunakan password kuat untuk melindungi akses perangkat Anda."
              : "Pantau status kunci, alarm, dan baterai secara langsung."}
          </p>
        </div>

        <form onSubmit={form.handleSubmit(onSubmit)} className="mt-5 space-y-4">
          {isRegister && (
            <div>
              <label htmlFor="fullName" className="block text-sm font-medium text-zinc-400">
                Nama lengkap
              </label>
              <input
                id="fullName"
                type="text"
                autoComplete="name"
                placeholder="Nama Anda"
                {...form.register("fullName")}
                className="mt-1.5 min-h-[44px] w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 text-sm text-zinc-100 placeholder:text-zinc-500 outline-none transition focus:border-emerald-500"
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
              placeholder="nama@email.com"
              {...form.register("email")}
              className="mt-1.5 min-h-[44px] w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 text-sm text-zinc-100 placeholder:text-zinc-500 outline-none transition focus:border-emerald-500"
            />
            {form.formState.errors.email && (
              <p className="mt-1 text-xs text-rose-400">{form.formState.errors.email.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-zinc-400">
              Password
            </label>
            <div className="relative mt-1.5">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete={isRegister ? "new-password" : "current-password"}
                placeholder={isRegister ? "Contoh: Kunci@2026" : "Masukkan password"}
                {...form.register("password")}
                className="min-h-[44px] w-full rounded-lg border border-zinc-800 bg-zinc-950 pl-3 pr-12 text-sm text-zinc-100 placeholder:text-zinc-500 outline-none transition focus:border-emerald-500"
              />
              <button
                type="button"
                aria-label={showPassword ? "Sembunyikan password" : "Lihat password"}
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-0 top-0 flex h-[44px] w-[44px] items-center justify-center rounded-r-lg text-zinc-400 transition hover:text-zinc-100"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" strokeWidth={2} />
                ) : (
                  <Eye className="h-4 w-4" strokeWidth={2} />
                )}
              </button>
            </div>
            {form.formState.errors.password && (
              <p className="mt-1 text-xs text-rose-400">
                {form.formState.errors.password.message}
              </p>
            )}

            {isRegister && (
              <ul className="mt-3 space-y-1.5 rounded-lg border border-zinc-800 bg-zinc-950 p-3">
                <li className="mb-1 flex items-center gap-1.5 text-xs font-medium text-zinc-400">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" strokeWidth={2} />
                  Syarat keamanan password
                </li>
                {passwordRequirements.map((req) => {
                  const passed = req.test(passwordValue);
                  return (
                    <li
                      key={req.id}
                      className={`flex items-center gap-2 text-xs transition ${
                        passed ? "text-emerald-400" : "text-zinc-500"
                      }`}
                    >
                      <span
                        className={`flex h-4 w-4 items-center justify-center rounded-full border ${
                          passed
                            ? "border-emerald-500 bg-emerald-500/20"
                            : "border-zinc-700 bg-zinc-900"
                        }`}
                      >
                        {passed && <Check className="h-2.5 w-2.5" strokeWidth={3} />}
                      </span>
                      {req.label}
                    </li>
                  );
                })}
              </ul>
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
            className="min-h-[44px] w-full rounded-lg bg-emerald-500 px-4 text-sm font-bold text-zinc-950 transition hover:bg-emerald-400 disabled:opacity-60"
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
