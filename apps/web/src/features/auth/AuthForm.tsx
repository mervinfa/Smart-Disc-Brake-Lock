"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  ShieldCheck,
} from "lucide-react";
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

interface AuthApiResponse {
  data?: {
    userId: string;
    email: string;
    needsEmailConfirmation?: boolean;
    message?: string;
  };
  error?: {
    code?: string;
    message?: string;
  };
}

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [livePassword, setLivePassword] = useState("");
  const isRegister = mode === "register";

  const form = useForm<RegisterInput | LoginInput>({
    resolver: zodResolver(isRegister ? registerSchema : loginSchema),
    mode: "onChange",
    defaultValues: isRegister
      ? { fullName: "", email: "", password: "" }
      : { email: "", password: "" },
  });

  const passwordField = form.register("password", {
    onChange: (event) => {
      setLivePassword(event.target.value);
      if (serverError) setServerError(null);
    },
  });

  const passedCount = passwordRequirements.filter((req) => req.test(livePassword)).length;
  const strengthLabel =
    livePassword.length === 0
      ? "Belum diisi"
      : passedCount <= 1
        ? "Lemah"
        : passedCount === 2
          ? "Cukup"
          : "Kuat";

  const strengthTextClass =
    livePassword.length === 0
      ? "text-zinc-500"
      : passedCount <= 1
        ? "text-rose-400"
        : passedCount === 2
          ? "text-amber-400"
          : "text-emerald-400";

  async function onSubmit(values: RegisterInput | LoginInput) {
    setServerError(null);
    setSuccessMessage(null);

    try {
      const endpoint = isRegister ? "/api/auth/register" : "/api/auth/login";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      const body = (await res.json().catch(() => null)) as AuthApiResponse | null;

      if (!res.ok) {
        setServerError(
          body?.error?.message ??
            (isRegister
              ? "Pendaftaran gagal. Periksa kembali data Anda."
              : "Email atau kata sandi salah. Silakan coba lagi."),
        );
        return;
      }

      const message =
        body?.data?.message ??
        (isRegister
          ? "Akun berhasil dibuat. Mengarahkan ke dashboard..."
          : "Berhasil masuk. Mengarahkan ke dashboard...");
      setSuccessMessage(message);

      if (body?.data?.needsEmailConfirmation) {
        form.reset();
        setLivePassword("");
        return;
      }

      window.setTimeout(() => {
        router.push("/dashboard");
        router.refresh();
      }, 650);
    } catch {
      setServerError("Tidak dapat terhubung ke server. Periksa koneksi Anda lalu coba lagi.");
    }
  }

  return (
    <div className="relative mx-auto flex min-h-screen w-full max-w-md flex-col justify-center overflow-x-clip px-4 py-10 sm:py-12">
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="anim-ambient absolute left-1/4 top-1/4 h-72 w-72 rounded-full bg-emerald-500/10 blur-3xl" />
        <div className="anim-ambient absolute bottom-1/4 right-1/4 h-64 w-64 rounded-full bg-sky-500/8 blur-3xl [animation-delay:4s]" />
      </div>

      <Link
        href="/"
        className="anim-fade-up mb-4 inline-flex min-h-[44px] w-fit items-center gap-1.5 text-sm text-zinc-400 transition-colors duration-300 hover:text-zinc-100"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
        Kembali ke beranda
      </Link>

      <div className="glass-panel anim-fade-up anim-delay-1 rounded-2xl p-6 sm:p-8">
        <div className="flex items-center gap-3">
          <img
            src="/logo.png"
            alt="Logo Smart Disc Lock"
            className="h-10 w-10 rounded-xl object-contain"
          />
          <div>
            <h1 className="text-base font-bold tracking-tight text-zinc-100">
              Smart Disc Lock
            </h1>
            <p className="text-xs text-zinc-400">
              {isRegister ? "Pendaftaran akun baru" : "Akses dashboard perangkat"}
            </p>
          </div>
        </div>

        <div className="anim-fade-up anim-delay-2 mt-6">
          <h2 className="text-xl font-bold tracking-tight text-zinc-100">
            {isRegister ? "Buat akun Anda" : "Masuk ke akun Anda"}
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-zinc-400">
            {isRegister
              ? "Isi nama, email, dan kata sandi yang kuat untuk mulai memantau gembok cakram."
              : "Masukkan email dan kata sandi untuk melihat status kunci, alarm, dan baterai."}
          </p>
        </div>

        {serverError && (
          <div
            role="alert"
            className="anim-fade-up mt-5 flex items-start gap-2.5 rounded-xl border border-rose-500/40 bg-rose-600/15 px-3.5 py-3 text-sm text-rose-400"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} />
            <span>{serverError}</span>
          </div>
        )}

        {successMessage && (
          <div
            role="status"
            className="anim-fade-up mt-5 flex items-start gap-2.5 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3.5 py-3 text-sm text-emerald-400"
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} />
            <span>{successMessage}</span>
          </div>
        )}

        <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="mt-5 space-y-4">
          {isRegister && (
            <div className="anim-fade-up anim-delay-2">
              <label htmlFor="fullName" className="block text-sm font-medium text-zinc-300">
                Nama lengkap
              </label>
              <input
                id="fullName"
                type="text"
                autoComplete="name"
                placeholder="Masukkan nama lengkap"
                {...form.register("fullName")}
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-zinc-800 bg-zinc-950/80 px-3.5 text-sm text-zinc-100 placeholder:text-zinc-500 outline-none transition duration-300 focus:border-emerald-500 focus:bg-zinc-950"
              />
              {"fullName" in form.formState.errors && form.formState.errors.fullName && (
                <p className="mt-1.5 text-xs text-rose-400">
                  {form.formState.errors.fullName.message}
                </p>
              )}
            </div>
          )}

          <div className="anim-fade-up anim-delay-3">
            <label htmlFor="email" className="block text-sm font-medium text-zinc-300">
              Email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="nama@email.com"
              {...form.register("email")}
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-zinc-800 bg-zinc-950/80 px-3.5 text-sm text-zinc-100 placeholder:text-zinc-500 outline-none transition duration-300 focus:border-emerald-500 focus:bg-zinc-950"
            />
            {form.formState.errors.email && (
              <p className="mt-1.5 text-xs text-rose-400">{form.formState.errors.email.message}</p>
            )}
          </div>

          <div className="anim-fade-up anim-delay-3">
            <label htmlFor="password" className="block text-sm font-medium text-zinc-300">
              Kata sandi
            </label>
            <div className="relative mt-1.5">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete={isRegister ? "new-password" : "current-password"}
                placeholder={isRegister ? "Contoh: Kunci@2026" : "Masukkan kata sandi"}
                {...passwordField}
                className="min-h-[44px] w-full rounded-xl border border-zinc-800 bg-zinc-950/80 pl-3.5 pr-12 text-sm text-zinc-100 placeholder:text-zinc-500 outline-none transition duration-300 focus:border-emerald-500 focus:bg-zinc-950"
              />
              <button
                type="button"
                aria-label={showPassword ? "Sembunyikan kata sandi" : "Lihat kata sandi"}
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-0 top-0 flex h-[44px] w-[44px] items-center justify-center rounded-r-xl text-zinc-400 transition-colors duration-200 hover:text-zinc-100"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" strokeWidth={1.75} />
                ) : (
                  <Eye className="h-4 w-4" strokeWidth={1.75} />
                )}
              </button>
            </div>
            {form.formState.errors.password && (
              <p className="mt-1.5 text-xs text-rose-400">
                {form.formState.errors.password.message}
              </p>
            )}

            {isRegister && (
              <div className="mt-3 rounded-xl border border-zinc-800/80 bg-zinc-950/70 p-3.5 transition-all duration-300">
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 font-medium text-zinc-400">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" strokeWidth={1.75} />
                    Kekuatan kata sandi
                  </span>
                  <span className={`font-mono font-semibold transition-colors duration-300 ${strengthTextClass}`}>
                    {strengthLabel}
                  </span>
                </div>

                <div className="mt-2 grid grid-cols-3 gap-1.5">
                  {[1, 2, 3].map((step) => {
                    const active = livePassword.length > 0 && passedCount >= step;
                    const barColor =
                      passedCount <= 1
                        ? "bg-rose-500"
                        : passedCount === 2
                          ? "bg-amber-500"
                          : "bg-emerald-500";
                    return (
                      <div
                        key={step}
                        className="h-1.5 overflow-hidden rounded-sm bg-zinc-800"
                      >
                        <div
                          className={`h-full transition-all duration-500 ${
                            active ? `w-full ${barColor}` : "w-0 bg-zinc-800"
                          }`}
                        />
                      </div>
                    );
                  })}
                </div>

                <ul className="mt-3 space-y-2">
                  {passwordRequirements.map((req) => {
                    const passed = req.test(livePassword);
                    return (
                      <li
                        key={req.id}
                        className={`flex items-center gap-2 text-xs transition-colors duration-300 ${
                          passed ? "text-emerald-400" : "text-zinc-500"
                        }`}
                      >
                        <span
                          className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-md border transition-all duration-300 ${
                            passed
                              ? "scale-100 border-emerald-500 bg-emerald-500/20"
                              : "scale-95 border-zinc-700 bg-zinc-900"
                          }`}
                        >
                          {passed && <Check className="h-2.5 w-2.5" strokeWidth={2.5} />}
                        </span>
                        <span>{req.label}</span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={form.formState.isSubmitting}
            className="anim-fade-up anim-delay-4 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 text-sm font-bold text-zinc-950 transition duration-300 hover:-translate-y-0.5 hover:bg-emerald-400 disabled:translate-y-0 disabled:opacity-60"
          >
            {form.formState.isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2} />
                <span>{isRegister ? "Membuat akun..." : "Memeriksa akun..."}</span>
              </>
            ) : isRegister ? (
              "Daftar sekarang"
            ) : (
              "Masuk"
            )}
          </button>
        </form>

        <p className="anim-fade-up anim-delay-4 mt-6 border-t border-zinc-800/80 pt-5 text-center text-sm text-zinc-400">
          {isRegister ? "Sudah punya akun? " : "Belum punya akun? "}
          <Link
            href={isRegister ? "/login" : "/register"}
            className="font-semibold text-emerald-400 transition-colors duration-200 hover:text-zinc-100"
          >
            {isRegister ? "Masuk di sini" : "Daftar di sini"}
          </Link>
        </p>
      </div>
    </div>
  );
}
