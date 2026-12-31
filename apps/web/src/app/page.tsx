import {
  Activity,
  ArrowUpRight,
  BatteryCharging,
  BellOff,
  Cpu,
  Download,
  Lock,
  Radio,
  ShieldCheck,
  Smartphone,
  Volume2,
} from "lucide-react";
import Link from "next/link";
import { DiscLock3D } from "@/features/lock";

const WORKFLOW_STEPS = [
  {
    number: "01",
    title: "Deteksi lokal tanpa internet",
    description:
      "Limit switch (Pin 14) memantau silinder kunci dan sensor getar SW-420 (Pin 27) langsung membunyikan sirine lokal bila ada gangguan.",
    icon: Activity,
  },
  {
    number: "02",
    title: "Sinkronisasi HTTPS ke Supabase",
    description:
      "ESP32 mengirim status lewat HTTPS ke Edge Function dengan Device API Key per perangkat yang di-hash di database.",
    icon: Radio,
  },
  {
    number: "03",
    title: "Pantau dan kendalikan",
    description:
      "Lihat status kunci, alarm, baterai, serta riwayat kejadian secara realtime dari aplikasi web atau Android.",
    icon: Smartphone,
  },
] as const;

const COMPONENTS = [
  {
    name: "ESP32",
    spec: "WiFi + FreeRTOS",
    role: "Menjalankan logika alarm lokal terpisah dari koneksi jaringan.",
    icon: Cpu,
  },
  {
    name: "Limit Switch",
    spec: "GPIO 14 (INPUT_PULLUP)",
    role: "Mendeteksi silinder Dekkson terkunci atau terbuka dengan debounce 50 ms.",
    icon: Lock,
  },
  {
    name: "Sensor Getar SW-420",
    spec: "GPIO 27 (Interrupt)",
    role: "Memicu alarm bila terdeteksi 3 pulsa getaran dalam 2 detik.",
    icon: Activity,
  },
  {
    name: "Sirine Lokal",
    spec: "GPIO 26 (Transistor)",
    role: "Mati otomatis setelah 15 detik, saat kunci dibuka, atau diperintah.",
    icon: Volume2,
  },
  {
    name: "Baterai Li-Ion",
    spec: "GPIO 34 (ADC 3.2 V - 4.2 V)",
    role: "Menampilkan persentase, tegangan, dan estimasi sisa hari pemakaian.",
    icon: BatteryCharging,
  },
  {
    name: "Kontrol Jarak Jauh",
    spec: "Supabase + RLS",
    role: "Matikan alarm dan atur saklar proteksi khusus oleh pemilik akun.",
    icon: BellOff,
  },
] as const;

export default function HomePage() {
  return (
    <div className="relative min-h-screen overflow-x-clip bg-zinc-950 text-zinc-100">
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="anim-ambient absolute -left-24 top-10 h-96 w-96 rounded-full bg-emerald-500/10 blur-3xl" />
        <div className="anim-ambient absolute right-0 top-1/4 h-[28rem] w-[28rem] rounded-full bg-sky-500/8 blur-3xl [animation-delay:3s]" />
        <div className="anim-ambient absolute bottom-10 left-1/3 h-80 w-80 rounded-full bg-indigo-600/8 blur-3xl [animation-delay:6s]" />
      </div>

      <header className="sticky top-0 z-20 border-b border-zinc-800/70 bg-zinc-950/65 backdrop-blur-xl transition-colors duration-300">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <Link href="/" className="flex items-center gap-2.5 transition-opacity hover:opacity-90">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500 text-zinc-950">
              <Lock className="h-4 w-4" strokeWidth={2.2} />
            </span>
            <span className="text-sm font-bold tracking-tight text-zinc-100">
              Smart Disc Lock
            </span>
          </Link>

          <nav className="hidden items-center gap-6 text-sm text-zinc-400 md:flex">
            <a href="#cara-kerja" className="transition-colors duration-200 hover:text-zinc-100">
              Cara Kerja
            </a>
            <a href="#komponen" className="transition-colors duration-200 hover:text-zinc-100">
              Komponen
            </a>
            <a href="#tim" className="transition-colors duration-200 hover:text-zinc-100">
              Tim
            </a>
            <Link href="/about" className="transition-colors duration-200 hover:text-zinc-100">
              About
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/dashboard"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-zinc-700/80 bg-zinc-900/60 px-3.5 text-xs font-semibold text-zinc-100 backdrop-blur-md transition duration-300 hover:border-zinc-500 hover:bg-zinc-800/70 sm:text-sm"
            >
              <span>Buka aplikasi web</span>
              <ArrowUpRight className="h-4 w-4" strokeWidth={2} />
            </Link>
            <Link
              href="/download"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 text-xs font-bold text-zinc-950 transition duration-300 hover:bg-emerald-400 sm:text-sm"
            >
              <Download className="h-4 w-4" strokeWidth={2.2} />
              <span className="hidden sm:inline">Download APK</span>
              <span className="sm:hidden">APK</span>
            </Link>
          </div>
        </div>
      </header>

      <main>
        <section className="mx-auto grid w-full max-w-6xl items-center gap-10 px-4 pb-16 pt-12 lg:grid-cols-12 lg:pb-20 lg:pt-16">
          <div className="lg:col-span-6">
            <p className="anim-fade-up border-l-2 border-emerald-500 pl-3 font-mono text-xs uppercase tracking-widest text-emerald-400">
              Dekkson IoT Monitor / Web dan Android
            </p>

            <h1 className="anim-fade-up anim-delay-1 mt-5 text-4xl font-extrabold leading-tight tracking-tight text-zinc-100 sm:text-5xl lg:text-6xl">
              Gembok cakram pintar yang tetap siaga tanpa internet
            </h1>

            <p className="anim-fade-up anim-delay-2 mt-5 max-w-xl text-base leading-relaxed text-zinc-400 sm:text-lg">
              Smart Disc Lock memadukan silinder Dekkson, ESP32, limit switch,
              dan sensor getar SW-420. Sirine bekerja lokal, pemantauan dan
              riwayat kejadian tersinkron langsung lewat Supabase.
            </p>

            <div className="anim-fade-up anim-delay-3 mt-8 flex flex-wrap items-center gap-3">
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

            <div className="anim-fade-up anim-delay-4 mt-8 grid grid-cols-3 gap-3 border-t border-zinc-800/80 pt-6">
              <div className="glass-panel rounded-lg p-3">
                <p className="font-mono text-lg font-bold text-emerald-400">
                  {"< 500 ms"}
                </p>
                <p className="mt-0.5 text-xs text-zinc-400">Respons sirine</p>
              </div>
              <div className="glass-panel rounded-lg p-3">
                <p className="font-mono text-lg font-bold text-sky-400">
                  15 detik
                </p>
                <p className="mt-0.5 text-xs text-zinc-400">Auto-off alarm</p>
              </div>
              <div className="glass-panel rounded-lg p-3">
                <p className="font-mono text-lg font-bold text-zinc-100">
                  RLS 100%
                </p>
                <p className="mt-0.5 text-xs text-zinc-400">Isolasi akun</p>
              </div>
            </div>
          </div>

          <div className="anim-fade-up anim-delay-2 lg:col-span-6">
            <DiscLock3D initialMode="locked" heightClassName="h-[400px] sm:h-[460px]" />
          </div>
        </section>

        <section className="border-t border-zinc-800/70 py-12">
          <div className="mx-auto w-full max-w-6xl px-4">
            <div className="glass-panel anim-fade-up rounded-xl p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800/80 pb-4">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500 text-zinc-950">
                    <Lock className="h-4 w-4" strokeWidth={2} />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-zinc-100">
                      Pratinjau Status Perangkat
                    </p>
                    <p className="font-mono text-xs text-zinc-500">
                      Contoh tampilan dashboard web dan mobile
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-md border border-sky-500/40 bg-sky-500/15 px-3 py-1 font-mono text-xs font-medium text-sky-400">
                  <Radio className="h-3.5 w-3.5" strokeWidth={2} />
                  Realtime Terhubung
                </span>
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-3">
                <div className="smooth-card rounded-lg border border-zinc-800/80 bg-zinc-950/60 p-4 backdrop-blur-md">
                  <p className="text-xs uppercase tracking-wide text-zinc-500">
                    Status Kunci
                  </p>
                  <p className="mt-2 flex items-center gap-2 text-xl font-bold text-emerald-400">
                    <Lock className="h-5 w-5" strokeWidth={2} />
                    TERKUNCI
                  </p>
                  <p className="mt-2 font-mono text-xs text-zinc-400">
                    Limit switch Pin 14
                  </p>
                </div>

                <div className="smooth-card rounded-lg border border-zinc-800/80 bg-zinc-950/60 p-4 backdrop-blur-md">
                  <p className="text-xs uppercase tracking-wide text-zinc-500">
                    Status Alarm
                  </p>
                  <p className="mt-2 flex items-center gap-2 text-xl font-bold text-emerald-400">
                    <ShieldCheck className="h-5 w-5" strokeWidth={2} />
                    AMAN
                  </p>
                  <p className="mt-2 font-mono text-xs text-zinc-400">
                    Proteksi: ON (SW-420 Pin 27)
                  </p>
                </div>

                <div className="smooth-card rounded-lg border border-zinc-800/80 bg-zinc-950/60 p-4 backdrop-blur-md">
                  <p className="text-xs uppercase tracking-wide text-zinc-500">
                    Daya Baterai
                  </p>
                  <p className="mt-2 flex items-baseline justify-between">
                    <span className="font-mono text-xl font-bold text-emerald-400">
                      92%
                    </span>
                    <span className="font-mono text-xs text-zinc-400">4.12 V</span>
                  </p>
                  <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-sm bg-zinc-800">
                    <div className="h-full w-[92%] bg-emerald-500 transition-all duration-700" />
                  </div>
                  <p className="mt-2 font-mono text-xs text-zinc-400">
                    Contoh tampilan
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section
          id="cara-kerja"
          className="border-t border-zinc-800/70 py-16"
        >
          <div className="mx-auto w-full max-w-6xl px-4">
            <h2 className="text-2xl font-bold tracking-tight text-zinc-100 sm:text-3xl">
              Cara kerja sistem
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-zinc-400">
              Jaringan hanya digunakan untuk memantau dan mengirim perintah.
              Respons keamanan utama berjalan langsung di perangkat ESP32.
            </p>

            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {WORKFLOW_STEPS.map((step, idx) => {
                const Icon = step.icon;
                return (
                  <article
                    key={step.number}
                    style={{ animationDelay: `${idx * 90}ms` }}
                    className="glass-panel smooth-card anim-fade-up rounded-xl p-5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-emerald-400">
                        {step.number}
                      </span>
                      <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-700/70 bg-zinc-800/60 text-emerald-400">
                        <Icon className="h-5 w-5" strokeWidth={2} />
                      </span>
                    </div>
                    <h3 className="mt-4 text-base font-semibold text-zinc-100">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                      {step.description}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section
          id="komponen"
          className="border-t border-zinc-800/70 py-16"
        >
          <div className="mx-auto w-full max-w-6xl px-4">
            <h2 className="text-2xl font-bold tracking-tight text-zinc-100 sm:text-3xl">
              Komponen perangkat
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-zinc-400">
              Arsitektur perangkat keras dan jalur akses data tanpa broker MQTT
              publik.
            </p>

            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {COMPONENTS.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <article
                    key={item.name}
                    style={{ animationDelay: `${idx * 65}ms` }}
                    className="glass-panel smooth-card anim-fade-up rounded-xl p-5"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-zinc-700/70 bg-zinc-800/60 text-sky-400">
                        <Icon className="h-5 w-5" strokeWidth={2} />
                      </span>
                      <div>
                        <h3 className="text-sm font-semibold text-zinc-100">
                          {item.name}
                        </h3>
                        <p className="font-mono text-xs text-zinc-500">
                          {item.spec}
                        </p>
                      </div>
                    </div>
                    <p className="mt-3 text-sm text-zinc-400">{item.role}</p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section
          id="tim"
          className="border-t border-zinc-800/70 py-16"
        >
          <div className="mx-auto w-full max-w-6xl px-4">
            <h2 className="text-2xl font-bold tracking-tight text-zinc-100 sm:text-3xl">
              Tim pengembang
            </h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <article className="glass-panel smooth-card rounded-xl p-5">
                <p className="text-base font-semibold text-zinc-100">Mervin</p>
                <p className="mt-1 text-sm text-zinc-400">
                  Fondasi monorepo, backend Supabase, Edge Function, firmware
                  ESP32, autentikasi, dashboard web, dan deploy Vercel.
                </p>
              </article>
              <article className="glass-panel smooth-card rounded-xl p-5">
                <p className="text-base font-semibold text-zinc-100">Naufal</p>
                <p className="mt-1 text-sm text-zinc-400">
                  Aplikasi Android (Expo), halaman About dan Download APK,
                  pencarian log tanggal, serta grafik trigger WIB.
                </p>
              </article>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-zinc-800/70 bg-zinc-950/60 py-8 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-start justify-between gap-4 px-4 text-xs text-zinc-400 sm:flex-row sm:items-center">
          <p className="font-mono">Smart Disc Lock / Dekkson IoT Monitor</p>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/about" className="transition-colors duration-200 hover:text-zinc-100">
              About
            </Link>
            <Link href="/download" className="transition-colors duration-200 hover:text-zinc-100">
              Download APK
            </Link>
            <Link href="/login" className="transition-colors duration-200 hover:text-zinc-100">
              Masuk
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
