import { Download, Monitor, Smartphone } from "lucide-react";
import Link from "next/link";
import { ComponentScrollList } from "@/components/ComponentScrollList";
import { KineticWordmark } from "@/components/KineticWordmark";
import { ScrollReveal } from "@/components/ScrollReveal";
import { DiscLock3D } from "@/features/lock";

export default function HomePage() {
  return (
    <div className="min-h-screen overflow-x-clip bg-zinc-950 text-zinc-100">
      <header className="sticky top-0 z-20 h-[68px] border-b border-zinc-800 bg-zinc-950/90 backdrop-blur-md">
        <div className="mx-auto flex h-full w-full max-w-6xl items-center justify-between gap-2 px-4">
          <Link href="/" className="flex shrink-0 items-center gap-2 transition-opacity hover:opacity-90">
            <img
              src="/logo.png"
              alt="Logo Smart Disc Lock"
              width={36}
              height={36}
              className="h-9 w-9 rounded-lg object-contain"
            />
            <span className="text-sm font-bold tracking-tight text-zinc-100">
              Smart Disc Lock
            </span>
          </Link>

          <nav aria-label="Navigasi utama" className="hidden items-center gap-6 text-sm text-zinc-400 md:flex">
            <a href="#tentang" className="transition-colors duration-200 hover:text-zinc-100">
              Tentang
            </a>
            <a href="#komponen" className="transition-colors duration-200 hover:text-zinc-100">
              Komponen
            </a>
            <a href="#tim" className="transition-colors duration-200 hover:text-zinc-100">
              Tim
            </a>
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/login"
              className="inline-flex min-h-[44px] items-center rounded-lg border border-zinc-700 bg-zinc-900 px-3.5 text-xs font-medium text-zinc-100 transition duration-200 hover:border-zinc-500 sm:px-4 sm:text-sm"
            >
              Login
            </Link>
            <Link
              href="/register"
              className="inline-flex min-h-[44px] items-center rounded-lg bg-emerald-500 px-3.5 text-xs font-semibold text-zinc-950 transition duration-200 hover:bg-emerald-400 sm:px-4 sm:text-sm"
            >
              Daftar
            </Link>
          </div>
        </div>
      </header>

      <main>
        <section className="mx-auto flex min-h-[calc(100svh-68px)] w-full max-w-6xl items-center px-4 py-8 lg:py-10">
          <div className="grid w-full items-center gap-6 lg:grid-cols-12 lg:gap-8">
            <div className="order-2 text-center lg:order-1 lg:col-span-5 lg:text-left">
              <div className="anim-line mx-auto mb-5 h-0.5 w-12 bg-emerald-500 lg:mx-0" />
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
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg bg-emerald-500 px-6 text-sm font-semibold text-zinc-950 transition duration-300 hover:-translate-y-0.5 hover:bg-emerald-400"
                >
                  <Download className="h-4 w-4" strokeWidth={1.75} />
                  Download APK
                </Link>
                <Link
                  href="/dashboard"
                  className="inline-flex min-h-[48px] items-center justify-center rounded-lg border border-zinc-700 bg-zinc-900 px-6 text-sm font-medium text-zinc-100 transition duration-300 hover:-translate-y-0.5 hover:border-zinc-500"
                >
                  Buka aplikasi web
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
          className="scroll-mt-[68px] border-t border-zinc-800 bg-zinc-900/35 py-16 lg:py-24"
        >
          <div className="mx-auto w-full max-w-6xl px-4">
            <ScrollReveal>
              <div className="mx-auto max-w-3xl text-center">
                <h2 className="text-2xl font-bold tracking-tight text-zinc-100 sm:text-3xl">
                  Tentang alat
                </h2>
                <p className="mt-5 text-justify text-base leading-relaxed text-zinc-400 sm:text-center sm:text-lg">
                  Smart Disc Lock adalah gembok cakram motor yang membantu
                  menjaga kendaraan saat diparkir di kampus, kos, maupun area
                  umum. Alat ini mendeteksi posisi penguncian dan getaran
                  mencurigakan, langsung membunyikan sirine, serta mencatat
                  riwayat kejadian ke web dan aplikasi Android.
                </p>
              </div>
            </ScrollReveal>

            <div className="mt-16 grid items-center gap-8 lg:grid-cols-12">
              <ScrollReveal delayMs={100} direction="left" className="lg:col-span-7">
                <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
                  <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
                    <span className="font-mono text-xs text-zinc-400">
                      smartdiskbrakelock.vercel.app
                    </span>
                    <Monitor className="h-4 w-4 text-zinc-400" strokeWidth={1.75} />
                  </div>
                  <div className="mt-5 space-y-3 text-sm text-zinc-400">
                    <p className="font-medium text-zinc-100">Pratinjau screenshot belum dilampirkan</p>
                    <p className="leading-relaxed">
                      Tambahkan tangkapan layar asli dashboard web pada{" "}
                      <code className="font-mono text-xs text-zinc-300">
                        public/screenshots/web-dashboard.png
                      </code>{" "}
                      atau buka dashboard langsung.
                    </p>
                  </div>
                </div>
              </ScrollReveal>

              <ScrollReveal delayMs={200} direction="right" className="lg:col-span-5">
                <h3 className="text-xl font-semibold text-zinc-100">
                  Dashboard web
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                  Menampilkan status kunci, alarm, persentase dan tegangan
                  baterai, tombol matikan alarm, saklar proteksi, serta riwayat
                  aktivitas dan grafik kejadian dalam satu layar.
                </p>
                <Link
                  href="/dashboard"
                  className="mt-5 inline-flex min-h-[44px] items-center border-b border-emerald-500/60 pb-1 text-sm font-medium text-emerald-400 transition hover:border-emerald-400 hover:text-zinc-100"
                >
                  Buka aplikasi web
                </Link>
              </ScrollReveal>
            </div>

            <div className="mt-16 grid items-center gap-8 lg:grid-cols-12">
              <ScrollReveal
                delayMs={100}
                direction="left"
                className="order-2 lg:order-1 lg:col-span-5"
              >
                <h3 className="text-xl font-semibold text-zinc-100">
                  Aplikasi Android
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                  Memudahkan pemilik mengecek kondisi motor langsung dari
                  ponsel: melihat status kunci, mematikan alarm, menelusuri log
                  berdasarkan tanggal, dan memantau grafik aktivitas.
                </p>
                <Link
                  href="/download"
                  className="mt-5 inline-flex min-h-[44px] items-center border-b border-emerald-500/60 pb-1 text-sm font-medium text-emerald-400 transition hover:border-emerald-400 hover:text-zinc-100"
                >
                  Halaman download APK
                </Link>
              </ScrollReveal>

              <ScrollReveal
                delayMs={200}
                direction="right"
                className="order-1 lg:order-2 lg:col-span-7"
              >
                <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
                  <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
                    <span className="font-mono text-xs text-zinc-400">
                      Android / Expo EAS Build
                    </span>
                    <Smartphone className="h-4 w-4 text-zinc-400" strokeWidth={1.75} />
                  </div>
                  <div className="mt-5 space-y-3 text-sm text-zinc-400">
                    <p className="font-medium text-zinc-100">Pratinjau screenshot belum dilampirkan</p>
                    <p className="leading-relaxed">
                      Tambahkan tangkapan layar asli aplikasi Android pada{" "}
                      <code className="font-mono text-xs text-zinc-300">
                        public/screenshots/mobile-app.png
                      </code>{" "}
                      atau lihat panduan instalasi APK.
                    </p>
                  </div>
                </div>
              </ScrollReveal>
            </div>
          </div>
        </section>

        <section
          id="komponen"
          className="scroll-mt-[68px] border-t border-zinc-800 py-16 lg:py-24"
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
          className="scroll-mt-[68px] border-t border-zinc-800 bg-zinc-900/35 pt-16 lg:pt-24"
        >
          <div className="mx-auto w-full max-w-6xl px-4">
            <ScrollReveal>
              <h2 className="text-2xl font-bold tracking-tight text-zinc-100 sm:text-3xl">
                Tim
              </h2>
            </ScrollReveal>
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              <ScrollReveal delayMs={100} direction="up">
                <div className="border-t border-zinc-800 pt-5 transition-colors duration-300 hover:border-emerald-500">
                  <p className="text-base font-semibold text-zinc-100">Naufal</p>
                  <p className="mt-0.5 font-mono text-xs text-emerald-400">
                    Programmer
                  </p>
                  <p className="mt-2 text-sm text-zinc-400">
                    Coding ESP32, sensor, komunikasi MQTTS, dan Bluetooth.
                  </p>
                </div>
              </ScrollReveal>
              <ScrollReveal delayMs={200} direction="up">
                <div className="border-t border-zinc-800 pt-5 transition-colors duration-300 hover:border-emerald-500">
                  <p className="text-base font-semibold text-zinc-100">Irsyad</p>
                  <p className="mt-0.5 font-mono text-xs text-emerald-400">
                    Desainer Casing
                  </p>
                  <p className="mt-2 text-sm text-zinc-400">
                    Desain CAD/3D print bodi gembok dan mounting.
                  </p>
                </div>
              </ScrollReveal>
              <ScrollReveal delayMs={300} direction="up">
                <div className="border-t border-zinc-800 pt-5 transition-colors duration-300 hover:border-emerald-500">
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

          <div className="mt-16 border-t border-zinc-800">
            <KineticWordmark />
          </div>
        </section>
      </main>

      <footer className="border-t border-zinc-800 bg-zinc-950 py-8">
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
