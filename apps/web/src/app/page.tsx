import { ArrowUpRight, Download } from "lucide-react";
import Link from "next/link";
import { ComponentScrollList } from "@/components/ComponentScrollList";
import { KineticWordmark } from "@/components/KineticWordmark";
import { ScrollReveal } from "@/components/ScrollReveal";
import { DiscLock3D } from "@/features/lock";

const WORKFLOW_STEPS = [
  { number: "01", title: "Kunci dipasang", detail: "Limit switch membaca silinder." },
  { number: "02", title: "Getaran terdeteksi", detail: "Sirine lokal langsung menyala." },
  { number: "03", title: "Status tersinkron", detail: "Pantau dari web dan Android." },
] as const;

export default function HomePage() {
  return (
    <div className="relative min-h-screen overflow-x-clip bg-zinc-950 text-zinc-100">
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="anim-ambient absolute -left-24 top-10 h-96 w-96 rounded-full bg-emerald-500/10 blur-3xl" />
        <div className="anim-ambient absolute right-0 top-1/4 h-[28rem] w-[28rem] rounded-full bg-sky-500/8 blur-3xl [animation-delay:3s]" />
        <div className="anim-ambient absolute bottom-10 left-1/3 h-80 w-80 rounded-full bg-indigo-600/8 blur-3xl [animation-delay:6s]" />
      </div>

      <header className="sticky top-0 z-20 border-b border-zinc-800/70 bg-zinc-950/65 backdrop-blur-xl">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <Link href="/" className="flex items-center gap-2.5 transition-opacity hover:opacity-90">
            <img
              src="/logo.png"
              alt="Logo Smart Disc Lock"
              className="h-9 w-9 rounded-lg object-contain"
            />
            <span className="text-sm font-bold tracking-tight text-zinc-100">
              Smart Disc Lock
            </span>
          </Link>

          <nav className="hidden items-center gap-6 text-sm text-zinc-400 md:flex">
            <a href="#tentang" className="transition-colors duration-200 hover:text-zinc-100">
              Tentang
            </a>
            <a href="#cara-kerja" className="transition-colors duration-200 hover:text-zinc-100">
              Cara Kerja
            </a>
            <a href="#komponen" className="transition-colors duration-200 hover:text-zinc-100">
              Komponen
            </a>
            <a href="#tim" className="transition-colors duration-200 hover:text-zinc-100">
              Tim
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/login"
              className="inline-flex min-h-[44px] items-center rounded-lg border border-zinc-700/80 bg-zinc-900/60 px-4 text-xs font-semibold text-zinc-100 backdrop-blur-md transition duration-300 hover:border-zinc-500 hover:bg-zinc-800/70 sm:text-sm"
            >
              Login
            </Link>
            <Link
              href="/register"
              className="inline-flex min-h-[44px] items-center rounded-lg bg-emerald-500 px-4 text-xs font-bold text-zinc-950 transition duration-300 hover:bg-emerald-400 sm:text-sm"
            >
              Daftar
            </Link>
          </div>
        </div>
      </header>

      <main>
        <section className="mx-auto grid w-full max-w-6xl items-center gap-8 px-4 pb-16 pt-10 lg:grid-cols-12 lg:pb-24 lg:pt-12">
          <div className="lg:col-span-5">
            <h1 className="anim-fade-up text-4xl font-extrabold leading-tight tracking-tight text-zinc-100 sm:text-5xl">
              Gembok cakram pintar yang tetap siaga tanpa internet
            </h1>

            <p className="anim-fade-up anim-delay-1 mt-5 max-w-xl text-base leading-relaxed text-zinc-400">
              Kunci cakram motor dengan alarm getar lokal yang tetap aktif meski
              tanpa jaringan. Pantau status dan riwayat kendaraan langsung dari
              web atau ponsel.
            </p>

            <div className="anim-fade-up anim-delay-2 mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/download"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-lg bg-emerald-500 px-6 text-sm font-bold text-zinc-950 transition duration-300 hover:-translate-y-0.5 hover:bg-emerald-400"
              >
                <Download className="h-4 w-4" strokeWidth={2.2} />
                Download APK
              </Link>
              <Link
                href="/dashboard"
                className="glass-panel inline-flex min-h-[48px] items-center gap-2 rounded-lg px-6 text-sm font-semibold text-zinc-100 transition duration-300 hover:-translate-y-0.5 hover:border-emerald-500/70"
              >
                Buka aplikasi web
                <ArrowUpRight className="h-4 w-4" strokeWidth={2} />
              </Link>
            </div>
          </div>

          <div className="anim-fade-up anim-delay-2 lg:col-span-7">
            <DiscLock3D
              initialMode="locked"
              heightClassName="h-[460px] sm:h-[520px] lg:h-[560px]"
            />
          </div>
        </section>

        <section id="tentang" className="border-t border-zinc-800/70 py-20">
          <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <ScrollReveal direction="left">
                <h2 className="text-2xl font-bold tracking-tight text-zinc-100 sm:text-3xl">
                  Tentang alat
                </h2>
              </ScrollReveal>
            </div>
            <div className="lg:col-span-8">
              <ScrollReveal delayMs={100}>
                <p className="text-lg leading-relaxed text-zinc-300">
                  Smart Disc Lock adalah gembok cakram motor berbasis mikrokontroler
                  yang membantu menjaga kendaraan saat diparkir di kampus, kos,
                  maupun area umum. Alat ini mendeteksi posisi penguncian dan
                  getaran mencurigakan, langsung membunyikan sirine lokal, serta
                  mengirimkan riwayat kejadian ke pemilik melalui web dan aplikasi
                  Android.
                </p>
              </ScrollReveal>
              <ScrollReveal delayMs={200}>
                <Link
                  href="/about"
                  className="mt-6 inline-flex min-h-[44px] items-center gap-1.5 border-b border-emerald-500/60 pb-1 text-sm font-medium text-emerald-400 transition hover:border-emerald-400 hover:text-zinc-100"
                >
                  Selengkapnya tentang alat
                  <ArrowUpRight className="h-4 w-4" strokeWidth={2} />
                </Link>
              </ScrollReveal>
            </div>
          </div>
        </section>

        <section id="cara-kerja" className="border-t border-zinc-800/70 py-20">
          <div className="mx-auto w-full max-w-6xl px-4">
            <ScrollReveal>
              <h2 className="text-2xl font-bold tracking-tight text-zinc-100 sm:text-3xl">
                Cara kerja
              </h2>
            </ScrollReveal>

            <div className="mt-8 divide-y divide-zinc-800/80 border-y border-zinc-800/80">
              {WORKFLOW_STEPS.map((step, idx) => (
                <ScrollReveal key={step.number} delayMs={idx * 100} direction="up">
                  <div className="flex flex-col gap-1 px-2 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-4">
                    <div className="flex items-center gap-4">
                      <span className="font-mono text-xs text-emerald-400">
                        {step.number}
                      </span>
                      <span className="text-base font-semibold text-zinc-100">
                        {step.title}
                      </span>
                    </div>
                    <span className="pl-8 text-sm text-zinc-400 sm:pl-0">
                      {step.detail}
                    </span>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>

        <section id="komponen" className="border-t border-zinc-800/70 py-20">
          <div className="mx-auto w-full max-w-6xl px-4">
            <ScrollReveal>
              <h2 className="text-2xl font-bold tracking-tight text-zinc-100 sm:text-3xl">
                Komponen
              </h2>
            </ScrollReveal>

            <ComponentScrollList />
          </div>
        </section>

        <section id="tim" className="border-t border-zinc-800/70 py-20">
          <div className="mx-auto w-full max-w-6xl px-4">
            <ScrollReveal>
              <h2 className="text-2xl font-bold tracking-tight text-zinc-100 sm:text-3xl">
                Tim
              </h2>
            </ScrollReveal>
            <div className="mt-8 grid gap-6 sm:grid-cols-2">
              <ScrollReveal delayMs={80} direction="left">
                <div className="border-l-2 border-zinc-800 pl-5 transition-colors duration-300 hover:border-emerald-500">
                  <p className="text-base font-semibold text-zinc-100">Mervin</p>
                  <p className="mt-1 text-sm text-zinc-400">
                    Backend Supabase, firmware ESP32, autentikasi, dashboard web,
                    dan deploy Vercel.
                  </p>
                </div>
              </ScrollReveal>
              <ScrollReveal delayMs={160} direction="right">
                <div className="border-l-2 border-zinc-800 pl-5 transition-colors duration-300 hover:border-emerald-500">
                  <p className="text-base font-semibold text-zinc-100">Naufal</p>
                  <p className="mt-1 text-sm text-zinc-400">
                    Aplikasi Android (Expo), halaman About dan Download APK, filter
                    log, serta grafik trigger WIB.
                  </p>
                </div>
              </ScrollReveal>
            </div>
          </div>
        </section>

        <section className="border-t border-zinc-800/70">
          <KineticWordmark />
        </section>
      </main>

      <footer className="border-t border-zinc-800/70 py-8">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-start justify-between gap-4 px-4 text-xs text-zinc-400 sm:flex-row sm:items-center">
          <p className="font-mono">Smart Disc Lock</p>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/about" className="transition-colors duration-200 hover:text-zinc-100">
              About
            </Link>
            <Link href="/download" className="transition-colors duration-200 hover:text-zinc-100">
              Download APK
            </Link>
            <Link href="/login" className="transition-colors duration-200 hover:text-zinc-100">
              Login
            </Link>
            <Link href="/register" className="transition-colors duration-200 hover:text-zinc-100">
              Daftar
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
