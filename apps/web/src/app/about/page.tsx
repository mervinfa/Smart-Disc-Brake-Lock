import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Download, Lock, Radio, Bell, Shield, Users, Battery } from "lucide-react";

export const metadata: Metadata = {
  title: "Tentang Smart Disc Lock | Dekkson IoT Monitor",
  description:
    "Informasi produk Smart Disc Lock berbasis ESP32, cara kerja sistem proteksi, daftar komponen perangkat keras, dan tim pengembang.",
};

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Silinder terkunci (Pin 14)",
    description:
      "Saat anak kunci gembok cakram Dekkson dipasang, limit switch pada GPIO 14 berubah ke kondisi LOW dan sistem mencatat status TERKUNCI.",
    icon: Lock,
  },
  {
    step: "02",
    title: "Deteksi getaran SW-420 (Pin 27)",
    description:
      "Sensor getar hanya memicu alarm apabila silinder terkunci dan saklar proteksi aktif. Ambang pemicu adalah 3 pulsa getaran dalam 2 detik.",
    icon: Radio,
  },
  {
    step: "03",
    title: "Sirine lokal",
    description:
      "Sirine pada GPIO 26 berbunyi langsung di perangkat dan berhenti otomatis setelah 15 detik, saat kunci dibuka, atau saat diperintah pemilik.",
    icon: Bell,
  },
  {
    step: "04",
    title: "Pemantauan langsung via Supabase",
    description:
      "ESP32 mengirim pembaruan state lewat HTTPS ke Supabase Edge Function. Web dashboard dan aplikasi Android menerima pembaruan secara langsung.",
    icon: Shield,
  },
] as const;

const HARDWARE_COMPONENTS = [
  {
    name: "Mikrokontroler ESP32",
    pin: "WiFi HTTPS",
    role: "Menjalankan logika sensor lokal pada loop utama dan sinkronisasi HTTPS pada task FreeRTOS terpisah.",
  },
  {
    name: "Limit Switch Silinder Dekkson",
    pin: "GPIO 14",
    role: "Mendeteksi status silinder TERKUNCI atau TERBUKA dengan mode INPUT_PULLUP dan debounce 50 ms.",
  },
  {
    name: "Sensor Getar SW-420",
    pin: "GPIO 27",
    role: "Interrupt getaran dengan ambang 3 pulsa dalam 2 detik untuk meminimalkan alarm palsu.",
  },
  {
    name: "Sirine / Buzzer Lokal",
    pin: "GPIO 26",
    role: "Peringatan suara lokal yang aktif segera saat gangguan terdeteksi, dengan auto-off 15 detik.",
  },
  {
    name: "Baterai Li-Ion dan Pembagi Tegangan",
    pin: "GPIO 34",
    role: "Membaca tegangan sel 3.20 V sampai 4.20 V melalui ADC1 dan menghitung persentase serta estimasi sisa hari.",
  },
] as const;

const TEAM_MEMBERS = [
  {
    name: "Naufal",
    role: "Programmer",
    scope: "Coding ESP32, sensor, komunikasi MQTTS, dan Bluetooth.",
  },
  {
    name: "Irsyad",
    role: "Desainer Casing",
    scope: "Desain CAD/3D print bodi gembok dan mounting.",
  },
  {
    name: "Mervin",
    role: "Pengembang Dashboard",
    scope: "Pembuatan web/mobile app dan integrasi data real-time.",
  },
] as const;

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <header className="sticky top-0 z-20 h-[68px] border-b border-zinc-800/70 bg-zinc-950/70 backdrop-blur-xl">
        <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-2 px-4">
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

          <nav aria-label="Navigasi publik" className="flex items-center gap-2">
            <Link
              href="/about"
              className="inline-flex min-h-[40px] items-center rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 text-xs font-semibold text-emerald-400 sm:min-h-[44px] sm:px-4 sm:text-sm"
            >
              Tentang
            </Link>
            <Link
              href="/download"
              className="inline-flex min-h-[40px] items-center rounded-lg border border-zinc-800 bg-zinc-900/60 px-3 text-xs font-medium text-zinc-100 transition hover:border-zinc-700 sm:min-h-[44px] sm:px-4 sm:text-sm"
            >
              Unduh APK
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex min-h-[40px] items-center rounded-lg bg-emerald-500 px-3 text-xs font-bold text-zinc-950 transition hover:bg-emerald-400 sm:min-h-[44px] sm:px-4 sm:text-sm"
            >
              Dashboard
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-12 px-4 py-12 sm:py-16">
        <section className="glass-panel rounded-xl p-6 sm:p-10">
          <p className="border-l-2 border-emerald-500 pl-3 font-mono text-xs text-emerald-400">
            Smart Disc Lock / Dekkson IoT Monitor
          </p>

          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-zinc-100 sm:text-4xl">
            Tentang Smart Disc Lock
          </h1>

          <p className="mt-4 max-w-3xl text-base leading-relaxed text-zinc-400">
            Smart Disc Lock adalah gembok cakram Dekkson yang dilengkapi mikrokontroler ESP32,
            limit switch, sensor getar SW-420, sirine lokal, dan baterai Li-Ion. Pemilik dapat
            memantau status silinder kunci, alarm, daya baterai, serta riwayat kejadian melalui
            web dashboard atau aplikasi Android.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/download"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-emerald-500 px-5 text-sm font-bold text-zinc-950 transition hover:bg-emerald-400"
            >
              <Download className="h-4 w-4" strokeWidth={1.75} />
              Unduh APK Android
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-zinc-700 bg-zinc-950/60 px-5 text-sm font-semibold text-zinc-100 transition hover:border-zinc-500"
            >
              Buka web dashboard
              <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
            </Link>
          </div>
        </section>

        <section aria-labelledby="cara-kerja-heading">
          <h2 id="cara-kerja-heading" className="text-xl font-bold text-zinc-100 sm:text-2xl">
            Alur sistem
          </h2>

          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
            {WORKFLOW_STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <article
                  key={item.step}
                  className="glass-panel rounded-xl p-5 transition hover:border-zinc-700"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400">
                      <Icon className="h-5 w-5" strokeWidth={1.75} />
                    </span>
                    <span className="font-mono text-xs tabular-nums text-zinc-500">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-zinc-100">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                    {item.description}
                  </p>
                </article>
              );
            })}
          </div>
        </section>

        <section aria-labelledby="komponen-heading">
          <div className="flex items-center gap-2">
            <Battery className="h-5 w-5 text-emerald-400" strokeWidth={1.75} />
            <h2 id="komponen-heading" className="text-xl font-bold text-zinc-100 sm:text-2xl">
              Komponen perangkat keras
            </h2>
          </div>

          <div className="glass-panel mt-5 divide-y divide-zinc-800/80 overflow-hidden rounded-xl">
            {HARDWARE_COMPONENTS.map((comp) => (
              <div
                key={comp.name}
                className="flex flex-col gap-2 p-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="sm:max-w-xl">
                  <h3 className="text-sm font-semibold text-zinc-100">{comp.name}</h3>
                  <p className="mt-1 text-sm text-zinc-400">{comp.role}</p>
                </div>
                <span className="w-fit rounded-md border border-zinc-700 bg-zinc-950/70 px-3 py-1 font-mono text-xs tabular-nums text-emerald-400">
                  {comp.pin}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section aria-labelledby="tim-heading">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-emerald-400" strokeWidth={1.75} />
            <h2 id="tim-heading" className="text-xl font-bold text-zinc-100 sm:text-2xl">
              Tim pengembang
            </h2>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
            {TEAM_MEMBERS.map((member) => (
              <article key={member.name} className="glass-panel rounded-xl p-5">
                <h3 className="text-base font-semibold text-zinc-100">{member.name}</h3>
                <p className="mt-0.5 font-mono text-xs text-emerald-400">{member.role}</p>
                <p className="mt-3 text-sm leading-relaxed text-zinc-400">{member.scope}</p>
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
