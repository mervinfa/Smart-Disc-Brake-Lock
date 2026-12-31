import { ArrowUpRight, Download, Monitor, Smartphone } from "lucide-react";
import Link from "next/link";
import { ComponentScrollList } from "@/components/ComponentScrollList";
import { KineticWordmark } from "@/components/KineticWordmark";
import { ScrollReveal } from "@/components/ScrollReveal";
import { DiscLock3D } from "@/features/lock";

export default function HomePage() {
  return (
    <div className="relative min-h-screen overflow-x-clip bg-zinc-950 text-zinc-100">
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="anim-ambient absolute -left-24 top-10 h-96 w-96 rounded-full bg-emerald-500/10 blur-3xl" />
        <div className="anim-ambient absolute right-0 top-1/4 h-[28rem] w-[28rem] rounded-full bg-sky-500/8 blur-3xl [animation-delay:4s]" />
        <div className="anim-ambient absolute bottom-10 left-1/3 h-80 w-80 rounded-full bg-indigo-600/8 blur-3xl [animation-delay:8s]" />
      </div>

      <header className="sticky top-0 z-20 h-[68px] border-b border-zinc-800/70 bg-zinc-950/70 backdrop-blur-xl">
        <div className="mx-auto flex h-full w-full max-w-6xl items-center justify-between gap-2 px-4">
          <Link href="/" className="flex shrink-0 items-center gap-2 transition-opacity hover:opacity-90">
            <img
              src="/logo.png"
              alt="Logo Smart Disc Lock"
              className="h-8 w-8 rounded-lg object-contain sm:h-9 sm:w-9"
            />
            <span className="text-sm font-bold tracking-tight text-zinc-100">
              Smart Disc Lock
            </span>
          </Link>

          <nav className="hidden items-center gap-6 text-sm text-zinc-400 md:flex">
            <a href="#tentang" className="transition-colors duration-300 hover:text-zinc-100">
              Tentang
            </a>
            <a href="#komponen" className="transition-colors duration-300 hover:text-zinc-100">
              Komponen
            </a>
            <a href="#tim" className="transition-colors duration-300 hover:text-zinc-100">
              Tim
            </a>
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/login"
              className="inline-flex min-h-[40px] items-center rounded-lg border border-zinc-700/80 bg-zinc-900/60 px-3 text-xs font-semibold text-zinc-100 backdrop-blur-md transition duration-300 hover:border-zinc-500 hover:bg-zinc-800/70 sm:min-h-[44px] sm:px-4 sm:text-sm"
            >
              Login
            </Link>
            <Link
              href="/register"
              className="inline-flex min-h-[40px] items-center rounded-lg bg-emerald-500 px-3 text-xs font-bold text-zinc-950 transition duration-300 hover:bg-emerald-400 sm:min-h-[44px] sm:px-4 sm:text-sm"
            >
              Daftar
            </Link>
          </div>
        </div>
      </header>

      <main className="lg:snap-y lg:snap-proximity">
        <section className="mx-auto flex min-h-[calc(100svh-68px)] w-full max-w-6xl items-center px-4 py-8 lg:snap-start lg:py-10">
          <div className="grid w-full items-center gap-6 lg:grid-cols-12 lg:gap-8">
            <div className="order-2 text-center lg:order-1 lg:col-span-5 lg:text-left">
              <h1 className="anim-fade-up text-3xl font-extrabold leading-tight tracking-tight text-zinc-100 sm:text-5xl">
                Kunci cakram motor yang bisa dipantau dari mana saja
              </h1>

              <p className="anim-fade-up anim-delay-1 mx-auto mt-4 max-w-xl text-sm leading-relaxed text-zinc-400 sm:mt-5 sm:text-base lg:mx-0">
                Gembok cakram berbekal alarm getar dan aplikasi pemantau. Cek
                status kunci, kondisi baterai, dan riwayat kendaraan dari web atau
                Android.
              </p>

              <div className="anim-fade-up anim-delay-2 mt-7 flex flex-col items-stretch justify-center gap-3 sm:mt-8 sm:flex-row sm:items-center lg:justify-start">
                <Link
                  href="/download"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg bg-emerald-500 px-6 text-sm font-bold text-zinc-950 transition duration-500 hover:-translate-y-0.5 hover:bg-emerald-400"
                >
                  <Download className="h-4 w-4" strokeWidth={2.2} />
                  Download APK
                </Link>
                <Link
                  href="/dashboard"
                  className="glass-panel inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg px-6 text-sm font-semibold text-zinc-100 transition duration-500 hover:-translate-y-0.5 hover:border-emerald-500/70"
                >
                  Buka aplikasi web
                  <ArrowUpRight className="h-4 w-4" strokeWidth={2} />
                </Link>
              </div>
            </div>

            <div className="anim-fade-up anim-delay-2 order-1 lg:order-2 lg:col-span-7">
              <DiscLock3D
                initialMode="locked"
                heightClassName="h-[300px] sm:h-[440px] lg:h-[560px]"
              />
            </div>
          </div>
        </section>

        <section
          id="tentang"
          className="flex min-h-[calc(100svh-68px)] scroll-mt-[68px] items-center border-t border-zinc-800/70 py-16 lg:snap-start lg:py-24"
        >
          <div className="mx-auto w-full max-w-6xl px-4">
            <ScrollReveal>
              <div className="mx-auto max-w-3xl text-center">
                <h2 className="text-2xl font-bold tracking-tight text-zinc-100 sm:text-3xl">
                  Tentang alat
                </h2>
                <p className="mt-5 text-justify text-base leading-relaxed text-zinc-300 sm:text-center sm:text-lg">
                  Smart Disc Lock adalah gembok cakram motor yang membantu
                  menjaga kendaraan saat diparkir di kampus, kos, maupun area
                  umum. Alat ini mendeteksi posisi penguncian dan getaran
                  mencurigakan, langsung membunyikan sirine, serta mencatat
                  riwayat kejadian ke web dan aplikasi Android.
                </p>
              </div>
            </ScrollReveal>

            <div className="mt-16 grid items-center gap-8 lg:grid-cols-12">
              <ScrollReveal delayMs={120} direction="left" className="lg:col-span-7">
                <div className="glass-panel overflow-hidden rounded-xl border border-zinc-800/80">
                  <div className="flex items-center justify-between border-b border-zinc-800/80 bg-zinc-950/60 px-4 py-2.5">
                    <span className="font-mono text-xs text-zinc-400">
                      smartdiskbrakelock.vercel.app
                    </span>
                    <Monitor className="h-4 w-4 text-zinc-500" strokeWidth={2} />
                  </div>
                  <div className="flex aspect-video w-full flex-col items-center justify-center bg-zinc-950/50 px-6 text-center">
                    <Monitor className="h-8 w-8 text-zinc-500" strokeWidth={1.6} />
                    <p className="mt-3 text-sm font-medium text-zinc-300">
                      Slot screenshot dashboard web
                    </p>
                    <p className="mt-1 font-mono text-xs text-zinc-500">
                      public/screenshots/web-dashboard.png
                    </p>
                  </div>
                </div>
              </ScrollReveal>

              <ScrollReveal delayMs={240} direction="right" className="lg:col-span-5">
                <h3 className="text-xl font-bold text-zinc-100">
                  Dashboard Web
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                  Menampilkan status kunci, alarm, persentase dan tegangan
                  baterai, tombol matikan alarm, saklar proteksi, serta riwayat
                  aktivitas dan grafik kejadian dalam satu layar.
                </p>
                <Link
                  href="/dashboard"
                  className="mt-5 inline-flex min-h-[44px] items-center gap-1.5 border-b border-emerald-500/60 pb-1 text-sm font-medium text-emerald-400 transition hover:border-emerald-400 hover:text-zinc-100"
                >
                  Buka aplikasi web
                  <ArrowUpRight className="h-4 w-4" strokeWidth={2} />
                </Link>
              </ScrollReveal>
            </div>

            <div className="mt-16 grid items-center gap-8 lg:grid-cols-12">
              <ScrollReveal
                delayMs={120}
                direction="left"
                className="order-2 lg:order-1 lg:col-span-5"
              >
                <h3 className="text-xl font-bold text-zinc-100">
                  Aplikasi Android
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                  Memudahkan pemilik mengecek kondisi motor langsung dari
                  ponsel: melihat status kunci, mematikan alarm, menelusuri log
                  berdasarkan tanggal, dan memantau grafik aktivitas.
                </p>
                <Link
                  href="/download"
                  className="mt-5 inline-flex min-h-[44px] items-center gap-1.5 border-b border-emerald-500/60 pb-1 text-sm font-medium text-emerald-400 transition hover:border-emerald-400 hover:text-zinc-100"
                >
                  Halaman download APK
                  <ArrowUpRight className="h-4 w-4" strokeWidth={2} />
                </Link>
              </ScrollReveal>

              <ScrollReveal
                delayMs={240}
                direction="right"
                className="order-1 lg:order-2 lg:col-span-7"
              >
                <div className="mx-auto w-full max-w-[280px]">
                  <div className="glass-panel overflow-hidden rounded-[28px] border-2 border-zinc-800 p-3">
                    <div className="mx-auto mb-3 h-1.5 w-14 rounded-sm bg-zinc-800" />
                    <div className="flex aspect-[9/16] w-full flex-col items-center justify-center rounded-2xl border border-zinc-800/70 bg-zinc-950/60 px-5 text-center">
                      <Smartphone className="h-8 w-8 text-zinc-500" strokeWidth={1.6} />
                      <p className="mt-3 text-sm font-medium text-zinc-300">
                        Slot screenshot aplikasi Android
                      </p>
                      <p className="mt-1 font-mono text-[11px] text-zinc-500">
                        public/screenshots/mobile-app.png
                      </p>
                    </div>
                    <div className="mx-auto mt-3 h-1 w-20 rounded-sm bg-zinc-800" />
                  </div>
                </div>
              </ScrollReveal>
            </div>
          </div>
        </section>

        <section
          id="komponen"
          className="flex min-h-[calc(100svh-68px)] scroll-mt-[68px] items-center border-t border-zinc-800/70 py-16 lg:snap-start lg:py-20"
        >
          <div className="mx-auto w-full max-w-6xl px-4">
            <ScrollReveal>
              <h2 className="text-2xl font-bold tracking-tight text-zinc-100 sm:text-3xl">
                Komponen
              </h2>
            </ScrollReveal>

            <ComponentScrollList />
          </div>
        </section>

        <section
          id="tim"
          className="flex min-h-[calc(100svh-68px)] scroll-mt-[68px] flex-col justify-between border-t border-zinc-800/70 pt-16 lg:snap-start lg:pt-24"
        >
          <div className="mx-auto w-full max-w-6xl px-4">
            <ScrollReveal>
              <h2 className="text-2xl font-bold tracking-tight text-zinc-100 sm:text-3xl">
                Tim
              </h2>
            </ScrollReveal>
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              <ScrollReveal delayMs={100} direction="up">
                <div className="border-l-2 border-zinc-800 pl-5 transition-colors duration-500 hover:border-emerald-500">
                  <p className="text-base font-semibold text-zinc-100">Naufal</p>
                  <p className="mt-0.5 font-mono text-xs text-emerald-400">
                    Programmer
                  </p>
                  <p className="mt-2 text-sm text-zinc-400">
                    Coding ESP32, sensor, komunikasi MQTTS, dan Bluetooth.
                  </p>
                </div>
              </ScrollReveal>
              <ScrollReveal delayMs={220} direction="up">
                <div className="border-l-2 border-zinc-800 pl-5 transition-colors duration-500 hover:border-emerald-500">
                  <p className="text-base font-semibold text-zinc-100">Irsyad</p>
                  <p className="mt-0.5 font-mono text-xs text-emerald-400">
                    Desainer Casing
                  </p>
                  <p className="mt-2 text-sm text-zinc-400">
                    Desain CAD/3D print bodi gembok dan mounting.
                  </p>
                </div>
              </ScrollReveal>
              <ScrollReveal delayMs={340} direction="up">
                <div className="border-l-2 border-zinc-800 pl-5 transition-colors duration-500 hover:border-emerald-500">
                  <p className="text-base font-semibold text-zinc-100">Mervin</p>
                  <p className="mt-0.5 font-mono text-xs text-emerald-400">
                    Pengembang Dashboard
                  </p>
                  <p className="mt-2 text-sm text-zinc-400">
                    Pembuatan web/mobile app dan integrasi data real-time.
                  </p>
                </div>
              </ScrollReveal>
            </div>
          </div>
        <div className="mt-16 border-t border-zinc-800/70">
          <KineticWordmark />
        </div>
        </section>
      </main>

      <footer className="border-t border-zinc-800/70 py-8">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-start justify-between gap-4 px-4 text-xs text-zinc-400 sm:flex-row sm:items-center">
          <p className="font-mono">Smart Disc Lock</p>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/about" className="transition-colors duration-300 hover:text-zinc-100">
              About
            </Link>
            <Link href="/download" className="transition-colors duration-300 hover:text-zinc-100">
              Download APK
            </Link>
            <Link href="/login" className="transition-colors duration-300 hover:text-zinc-100">
              Login
            </Link>
            <Link href="/register" className="transition-colors duration-300 hover:text-zinc-100">
              Daftar
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
