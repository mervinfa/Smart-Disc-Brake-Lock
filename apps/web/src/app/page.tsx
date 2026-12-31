import { ArrowUpRight, Battery, Download, Lock, ShieldCheck, Smartphone } from "lucide-react";
import Link from "next/link";
import { ComponentScrollList } from "@/components/ComponentScrollList";
import { KineticWordmark } from "@/components/KineticWordmark";
import { ScrollReveal } from "@/components/ScrollReveal";
import { DiscLock3D } from "@/features/lock";

const CHART_BARS = [28, 52, 34, 72, 46, 86, 40, 62, 30, 58] as const;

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
            <a href="#tampilan" className="transition-colors duration-200 hover:text-zinc-100">
              Tampilan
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
          <div className="mx-auto flex w-full max-w-3xl flex-col items-center px-4 text-center">
            <ScrollReveal>
              <h2 className="text-2xl font-bold tracking-tight text-zinc-100 sm:text-3xl">
                Tentang alat
              </h2>
            </ScrollReveal>

            <ScrollReveal delayMs={100}>
              <p className="mt-6 text-justify text-base leading-relaxed text-zinc-300 sm:text-center sm:text-lg">
                Smart Disc Lock adalah gembok cakram motor berbasis mikrokontroler
                yang membantu menjaga kendaraan saat diparkir di kampus, kos,
                maupun area umum. Alat ini mendeteksi posisi penguncian dan
                getaran mencurigakan, langsung membunyikan sirine lokal, serta
                mengirimkan riwayat kejadian ke pemilik melalui web dan aplikasi
                Android.
              </p>
            </ScrollReveal>

            <ScrollReveal delayMs={180}>
              <Link
                href="/about"
                className="mt-7 inline-flex min-h-[44px] items-center gap-1.5 border-b border-emerald-500/60 pb-1 text-sm font-medium text-emerald-400 transition hover:border-emerald-400 hover:text-zinc-100"
              >
                Selengkapnya tentang alat
                <ArrowUpRight className="h-4 w-4" strokeWidth={2} />
              </Link>
            </ScrollReveal>
          </div>
        </section>

        <section id="tampilan" className="border-t border-zinc-800/70 py-20">
          <div className="mx-auto w-full max-w-6xl px-4">
            <ScrollReveal>
              <div className="flex flex-col items-center text-center">
                <h2 className="text-2xl font-bold tracking-tight text-zinc-100 sm:text-3xl">
                  Tampilan aplikasi
                </h2>
                <p className="mt-2 text-sm text-zinc-400">
                  Web dashboard dan aplikasi Android dalam satu ekosistem.
                </p>
              </div>
            </ScrollReveal>

            <div className="mt-12 grid items-center gap-8 lg:grid-cols-12">
              <ScrollReveal delayMs={80} direction="left" className="lg:col-span-8">
                <div className="glass-panel smooth-card overflow-hidden rounded-xl">
                  <div className="flex items-center justify-between border-b border-zinc-800/80 bg-zinc-950/70 px-4 py-2.5">
                    <div className="flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
                      <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
                      <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
                    </div>
                    <span className="font-mono text-[11px] text-zinc-500">
                      smartdiskbrakelock.vercel.app/dashboard
                    </span>
                    <span className="text-[11px] font-mono text-emerald-400">WEB</span>
                  </div>

                  <div className="p-4 sm:p-6">
                    <div className="flex items-center justify-between border-b border-zinc-800/70 pb-4">
                      <div className="flex items-center gap-2.5">
                        <img
                          src="/logo.png"
                          alt="Logo"
                          className="h-7 w-7 rounded-md object-contain"
                        />
                        <div>
                          <p className="text-xs font-semibold text-zinc-100">
                            Motor Kampus
                          </p>
                          <p className="font-mono text-[10px] text-zinc-500">
                            Realtime Terhubung
                          </p>
                        </div>
                      </div>
                      <span className="rounded-md border border-emerald-500/40 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] text-emerald-400">
                        Online
                      </span>
                    </div>

                    <div className="mt-4 grid gap-3 sm:grid-cols-3">
                      <div className="rounded-lg border border-zinc-800/80 bg-zinc-950/60 p-3">
                        <p className="text-[10px] uppercase tracking-wide text-zinc-500">
                          Kunci
                        </p>
                        <p className="mt-1.5 flex items-center gap-1.5 text-sm font-bold text-emerald-400">
                          <Lock className="h-3.5 w-3.5" strokeWidth={2} />
                          TERKUNCI
                        </p>
                      </div>
                      <div className="rounded-lg border border-zinc-800/80 bg-zinc-950/60 p-3">
                        <p className="text-[10px] uppercase tracking-wide text-zinc-500">
                          Alarm
                        </p>
                        <p className="mt-1.5 flex items-center gap-1.5 text-sm font-bold text-emerald-400">
                          <ShieldCheck className="h-3.5 w-3.5" strokeWidth={2} />
                          AMAN
                        </p>
                      </div>
                      <div className="rounded-lg border border-zinc-800/80 bg-zinc-950/60 p-3">
                        <p className="text-[10px] uppercase tracking-wide text-zinc-500">
                          Baterai
                        </p>
                        <p className="mt-1.5 flex items-center justify-between font-mono text-sm font-bold text-emerald-400">
                          <span className="inline-flex items-center gap-1">
                            <Battery className="h-3.5 w-3.5" strokeWidth={2} />
                            86%
                          </span>
                          <span className="text-[11px] font-medium text-zinc-400">
                            4.06 V
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 rounded-lg border border-zinc-800/80 bg-zinc-950/60 p-3">
                      <div className="flex items-center justify-between text-[10px] text-zinc-500">
                        <span>Grafik Aktivitas (WIB)</span>
                        <span className="font-mono">7 Hari Terakhir</span>
                      </div>
                      <div className="mt-3 flex h-20 items-end gap-2">
                        {CHART_BARS.map((height, idx) => (
                          <div
                            key={idx}
                            style={{ height: `${height}%` }}
                            className={`flex-1 rounded-sm ${
                              idx === 5
                                ? "bg-rose-500/80"
                                : idx % 3 === 0
                                  ? "bg-sky-500/70"
                                  : "bg-emerald-500/70"
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </ScrollReveal>

              <ScrollReveal delayMs={180} direction="right" className="lg:col-span-4">
                <div className="mx-auto w-full max-w-[260px]">
                  <div className="glass-panel smooth-card overflow-hidden rounded-[28px] border-2 border-zinc-800 p-3">
                    <div className="mx-auto mb-3 h-1.5 w-14 rounded-sm bg-zinc-800" />
                    <div className="rounded-2xl border border-zinc-800/70 bg-zinc-950/80 p-3.5">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <img
                            src="/logo.png"
                            alt="Logo"
                            className="h-5 w-5 rounded object-contain"
                          />
                          <span className="text-[11px] font-bold text-zinc-100">
                            Smart Disc Lock
                          </span>
                        </div>
                        <Smartphone className="h-3.5 w-3.5 text-zinc-500" strokeWidth={2} />
                      </div>

                      <div className="mt-3.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3">
                        <p className="text-[10px] text-zinc-400">Status Silinder</p>
                        <p className="mt-0.5 flex items-center gap-1.5 text-base font-bold text-emerald-400">
                          <Lock className="h-4 w-4" strokeWidth={2} />
                          TERKUNCI
                        </p>
                      </div>

                      <div className="mt-2.5 grid grid-cols-2 gap-2">
                        <div className="rounded-lg border border-zinc-800 bg-zinc-900/70 p-2.5">
                          <p className="text-[9px] text-zinc-500">Alarm</p>
                          <p className="mt-0.5 text-xs font-bold text-emerald-400">
                            AMAN
                          </p>
                        </div>
                        <div className="rounded-lg border border-zinc-800 bg-zinc-900/70 p-2.5">
                          <p className="text-[9px] text-zinc-500">Baterai</p>
                          <p className="mt-0.5 font-mono text-xs font-bold text-emerald-400">
                            86%
                          </p>
                        </div>
                      </div>

                      <div className="mt-3 space-y-1.5 border-t border-zinc-800/80 pt-2.5">
                        <div className="flex items-center justify-between text-[10px]">
                          <span className="text-zinc-300">Terkunci</span>
                          <span className="font-mono text-zinc-500">14:22</span>
                        </div>
                        <div className="flex items-center justify-between text-[10px]">
                          <span className="text-rose-400">Alarm Nyala</span>
                          <span className="font-mono text-zinc-500">11:05</span>
                        </div>
                        <div className="flex items-center justify-between text-[10px]">
                          <span className="text-zinc-300">Dibuka</span>
                          <span className="font-mono text-zinc-500">08:41</span>
                        </div>
                      </div>

                      <div className="mt-3.5 grid grid-cols-3 gap-1 border-t border-zinc-800/80 pt-2 text-center font-mono text-[9px] text-zinc-500">
                        <span className="text-emerald-400">Beranda</span>
                        <span>Log</span>
                        <span>Grafik</span>
                      </div>
                    </div>
                    <div className="mx-auto mt-3 h-1 w-20 rounded-sm bg-zinc-800" />
                  </div>
                </div>
              </ScrollReveal>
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
