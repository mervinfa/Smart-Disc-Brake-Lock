import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Battery,
  Bell,
  Cpu,
  Download,
  Lock,
  Radio,
  Shield,
  Users,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Tentang Smart Disc Lock | Dekkson IoT Monitor",
  description:
    "Informasi produk Smart Disc Lock berbasis ESP32, cara kerja sistem proteksi, daftar komponen perangkat keras, dan tim pengembang.",
};

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Silinder Terkunci (Pin 14)",
    description:
      "Saat anak kunci gembok cakram Dekkson dipasang, limit switch pada GPIO 14 berubah ke kondisi LOW dan sistem mencatat status TERKUNCI.",
    icon: Lock,
  },
  {
    step: "02",
    title: "Deteksi Getaran SW-420 (Pin 27)",
    description:
      "Sensor getar hanya memicu alarm apabila silinder terkunci dan saklar proteksi aktif. Ambang pemicu adalah 3 pulsa getaran dalam 2 detik.",
    icon: Radio,
  },
  {
    step: "03",
    title: "Sirine Lokal Tanpa Internet",
    description:
      "Sirine pada GPIO 26 berbunyi langsung di perangkat tanpa bergantung pada jaringan dan berhenti otomatis setelah 15 detik, saat kunci dibuka, atau saat diperintah pemilik.",
    icon: Bell,
  },
  {
    step: "04",
    title: "Pemantauan Realtime via Supabase",
    description:
      "ESP32 mengirim pembaruan state lewat HTTPS ke Supabase Edge Function. Web dashboard dan aplikasi Android menerima pembaruan secara langsung melalui Realtime.",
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
    name: "Baterai Li-Ion & Pembagi Tegangan",
    pin: "GPIO 34",
    role: "Membaca tegangan sel 3.20 V sampai 4.20 V melalui ADC1 dan menghitung persentase serta estimasi sisa hari.",
  },
] as const;

const TEAM_MEMBERS = [
  {
    name: "Mervin",
    code: "[M]",
    role: "Fondasi Monorepo, Backend Supabase, Firmware ESP32, dan Web Dashboard",
    scope:
      "Skema database PostgreSQL, kebijakan RLS, Edge Function perangkat, firmware PlatformIO, autentikasi web httpOnly, serta kontrol realtime dashboard.",
  },
  {
    name: "Naufal",
    code: "[N]",
    role: "Halaman Publik, Riwayat Log, Grafik Aktivitas, dan Aplikasi Android",
    scope:
      "Halaman About dan Download APK, endpoint serta antarmuka filter log WIB, grafik interaktif trigger, dan aplikasi mobile Android berbasis Expo.",
  },
] as const;

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <header className="border-b border-zinc-800 bg-zinc-900/80">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <Link href="/" className="flex min-h-[44px] items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500 text-zinc-950">
              <Shield className="h-5 w-5" strokeWidth={2} />
            </span>
            <div>
              <p className="text-sm font-bold tracking-tight text-zinc-100">Smart Disc Lock</p>
              <p className="text-xs text-zinc-400">Dekkson IoT Monitor</p>
            </div>
          </Link>

          <nav aria-label="Navigasi publik" className="flex items-center gap-2">
            <Link
              href="/about"
              className="inline-flex min-h-[44px] items-center rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-4 text-sm font-semibold text-emerald-400"
            >
              Tentang
            </Link>
            <Link
              href="/download"
              className="inline-flex min-h-[44px] items-center rounded-xl border border-zinc-800 bg-zinc-900 px-4 text-sm font-medium text-zinc-100 transition-colors hover:border-zinc-700"
            >
              Unduh APK
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex min-h-[44px] items-center rounded-xl bg-emerald-500 px-4 text-sm font-bold text-zinc-950 transition-opacity hover:opacity-90"
            >
              Dashboard
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
        <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6 sm:p-10">
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-400">
            <Cpu className="h-3.5 w-3.5" strokeWidth={2} />
            Keamanan Sepeda Motor Berbasis ESP32
          </span>

          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-zinc-100 sm:text-4xl">
            Smart Disc Lock (Dekkson IoT Monitor)
          </h1>

          <p className="mt-4 max-w-3xl text-base leading-relaxed text-zinc-400">
            Smart Disc Lock adalah gembok cakram Dekkson yang dilengkapi mikrokontroler ESP32,
            limit switch, sensor getar SW-420, sirine lokal, dan baterai Li-Ion. Pemilik dapat
            memantau status silinder kunci, alarm, daya baterai, serta riwayat kejadian melalui
            web dashboard atau aplikasi Android.
          </p>

          <div className="mt-6 rounded-xl border border-sky-500/30 bg-sky-500/10 p-4">
            <p className="text-sm font-semibold text-sky-400">Prinsip Utama Keamanan</p>
            <p className="mt-1 text-sm text-zinc-100">
              Sirine di perangkat tetap bekerja tanpa koneksi internet. Jaringan hanya digunakan
              untuk pemantauan status secara langsung, pencatatan riwayat, dan pengiriman perintah
              dari pemilik.
            </p>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/download"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-emerald-500 px-5 text-sm font-bold text-zinc-950 transition-opacity hover:opacity-90"
            >
              <Download className="h-4 w-4" strokeWidth={2} />
              Unduh Aplikasi Android (APK)
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-950 px-5 text-sm font-semibold text-zinc-100 transition-colors hover:border-zinc-500"
            >
              Buka Web Dashboard
              <ArrowRight className="h-4 w-4" strokeWidth={2} />
            </Link>
          </div>
        </section>

        <section className="mt-10" aria-labelledby="cara-kerja-heading">
          <h2 id="cara-kerja-heading" className="text-xl font-bold text-zinc-100 sm:text-2xl">
            Cara Kerja Sistem
          </h2>
          <p className="mt-1 text-sm text-zinc-400">
            Alur deteksi gangguan di perangkat hingga pembaruan langsung pada layar pemilik.
          </p>

          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
            {WORKFLOW_STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <article
                  key={item.step}
                  className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5 transition-colors hover:border-zinc-700"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
                      <Icon className="h-5 w-5" strokeWidth={2} />
                    </span>
                    <span className="font-mono text-xs font-bold text-zinc-500">
                      TAHAP {item.step}
                    </span>
                  </div>
                  <h3 className="mt-4 text-base font-bold text-zinc-100">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                    {item.description}
                  </p>
                </article>
              );
            })}
          </div>
        </section>

        <section className="mt-10" aria-labelledby="komponen-heading">
          <div className="flex items-center gap-2">
            <Battery className="h-5 w-5 text-emerald-400" strokeWidth={2} />
            <h2 id="komponen-heading" className="text-xl font-bold text-zinc-100 sm:text-2xl">
              Komponen Perangkat Keras
            </h2>
          </div>
          <p className="mt-1 text-sm text-zinc-400">
            Pemetaan pin ESP32 dan peran setiap komponen pada unit Smart Disc Lock.
          </p>

          <div className="mt-5 overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900">
            <div className="divide-y divide-zinc-800">
              {HARDWARE_COMPONENTS.map((comp) => (
                <div
                  key={comp.name}
                  className="flex flex-col gap-2 p-5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="sm:max-w-xl">
                    <h3 className="text-sm font-bold text-zinc-100">{comp.name}</h3>
                    <p className="mt-1 text-sm text-zinc-400">{comp.role}</p>
                  </div>
                  <span className="w-fit rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-1 font-mono text-xs font-bold text-emerald-400">
                    {comp.pin}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mt-10" aria-labelledby="keamanan-heading">
          <h2 id="keamanan-heading" className="text-xl font-bold text-zinc-100 sm:text-2xl">
            Arsitektur & Keamanan Data
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
              <p className="text-sm font-bold text-zinc-100">Tanpa Broker MQTT Publik</p>
              <p className="mt-2 text-sm text-zinc-400">
                Perangkat berkomunikasi melalui HTTPS langsung ke Supabase Edge Function dengan
                verifikasi sertifikat TLS dan Device API Key per perangkat.
              </p>
            </div>
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
              <p className="text-sm font-bold text-zinc-100">Isolasi Row Level Security</p>
              <p className="mt-2 text-sm text-zinc-400">
                Setiap akun hanya dapat membaca dan mengirim perintah ke perangkat miliknya
                sendiri. Riwayat log dicatat oleh server dari perubahan state perangkat.
              </p>
            </div>
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
              <p className="text-sm font-bold text-zinc-100">Standar Waktu WIB</p>
              <p className="mt-2 text-sm text-zinc-400">
                Seluruh waktu disimpan dalam UTC di basis data dan ditampilkan secara konsisten
                dalam zona waktu WIB (UTC+7) di web maupun Android.
              </p>
            </div>
          </div>
        </section>

        <section className="mt-10" aria-labelledby="tim-heading">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-emerald-400" strokeWidth={2} />
            <h2 id="tim-heading" className="text-xl font-bold text-zinc-100 sm:text-2xl">
              Tim Pengembang
            </h2>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
            {TEAM_MEMBERS.map((member) => (
              <article
                key={member.name}
                className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold text-zinc-100">{member.name}</h3>
                  <span className="rounded-lg border border-zinc-700 bg-zinc-950 px-2.5 py-0.5 font-mono text-xs font-bold text-sky-400">
                    {member.code}
                  </span>
                </div>
                <p className="mt-1 text-sm font-medium text-emerald-400">{member.role}</p>
                <p className="mt-3 text-sm leading-relaxed text-zinc-400">{member.scope}</p>
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
