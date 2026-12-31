import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle, ArrowRight, CheckCircle2, Download, Smartphone } from "lucide-react";
import { ScrollReveal } from "@/components/ScrollReveal";

export const metadata: Metadata = {
  title: "Unduh Aplikasi Android | Smart Disc Lock",
  description:
    "Unduh berkas APK Android Smart Disc Lock hasil EAS Build beserta panduan instalasi lengkap.",
};

const INSTALL_STEPS = [
  {
    number: "01",
    title: "Unduh berkas APK",
    description:
      "Tekan tombol Unduh APK melalui browser pada ponsel Android Anda.",
  },
  {
    number: "02",
    title: "Izinkan sumber tidak dikenal",
    description:
      "Buka berkas APK yang terunduh. Bila diminta, aktifkan izin instalasi dari browser di pengaturan Android.",
  },
  {
    number: "03",
    title: "Pasang aplikasi",
    description:
      "Tekan Pasang lalu tunggu proses instalasi Smart Disc Lock selesai.",
  },
  {
    number: "04",
    title: "Masuk dengan akun Anda",
    description:
      "Buka aplikasi lalu masuk memakai email dan kata sandi akun Anda. Sesi disimpan aman lewat expo-secure-store.",
  },
  {
    number: "05",
    title: "Pantau gembok langsung",
    description:
      "Status kunci, alarm, baterai, log, dan grafik WIB tersinkron dengan dashboard web.",
  },
] as const;

function getSafeApkUrl(): string | null {
  const raw = process.env.NEXT_PUBLIC_APK_URL?.trim();
  if (!raw) return null;
  if (raw.startsWith("https://") || raw.startsWith("http://")) {
    return raw;
  }
  return null;
}

export default function DownloadPage() {
  const apkUrl = getSafeApkUrl();

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <header className="sticky top-0 z-20 h-[68px] border-b border-zinc-800 bg-zinc-950/90 backdrop-blur-md">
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
              className="inline-flex min-h-[40px] items-center rounded-lg px-3 text-xs font-medium text-zinc-400 transition hover:bg-zinc-900 hover:text-zinc-100 sm:min-h-[44px] sm:px-4 sm:text-sm"
            >
              Tentang
            </Link>
            <Link
              href="/download"
              className="inline-flex min-h-[40px] items-center rounded-lg border border-zinc-700 bg-zinc-900 px-3 text-xs font-medium text-zinc-100 sm:min-h-[44px] sm:px-4 sm:text-sm"
            >
              Unduh APK
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex min-h-[40px] items-center rounded-lg bg-emerald-500 px-3 text-xs font-semibold text-zinc-950 transition hover:bg-emerald-400 sm:min-h-[44px] sm:px-4 sm:text-sm"
            >
              Dashboard
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-4xl space-y-14 px-4 py-12 sm:py-16">
        <section className="anim-fade-up rounded-xl border border-zinc-800 bg-zinc-900 p-6 sm:p-10">
          <div className="flex items-center gap-2 text-zinc-400">
            <Smartphone className="h-4 w-4 text-emerald-400" strokeWidth={1.75} />
            <span className="font-mono text-xs">Android / Expo EAS Build</span>
          </div>

          <h1 className="anim-fade-up anim-delay-1 mt-4 text-3xl font-bold tracking-tight text-zinc-100 sm:text-4xl">
            Unduh Smart Disc Lock untuk Android
          </h1>

          <p className="anim-fade-up anim-delay-2 mt-3 max-w-2xl text-base leading-relaxed text-zinc-400">
            Cek status kunci cakram, matikan alarm dari jauh, pantau baterai, dan
            baca riwayat aktivitas langsung dari ponsel Anda.
          </p>

          <div className="anim-fade-up anim-delay-2 mt-7 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="smooth-card rounded-lg border border-zinc-800 bg-zinc-950 p-4">
              <p className="text-xs text-zinc-500">Versi aplikasi</p>
              <p className="mt-1 font-mono text-base font-medium tabular-nums text-zinc-100">
                v0.1.0
              </p>
            </div>
            <div className="smooth-card rounded-lg border border-zinc-800 bg-zinc-950 p-4">
              <p className="text-xs text-zinc-500">Profil build</p>
              <p className="mt-1 font-mono text-base font-medium text-emerald-400">
                EAS Preview APK
              </p>
            </div>
            <div className="smooth-card rounded-lg border border-zinc-800 bg-zinc-950 p-4">
              <p className="text-xs text-zinc-500">Platform</p>
              <p className="mt-1 font-mono text-base font-medium tabular-nums text-zinc-100">
                Android 8.0+
              </p>
            </div>
          </div>

          <div className="anim-fade-up anim-delay-3 mt-7">
            {apkUrl ? (
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={apkUrl}
                  download
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-emerald-500 px-6 text-sm font-semibold text-zinc-950 transition duration-300 hover:-translate-y-0.5 hover:bg-emerald-400"
                >
                  <Download className="h-4 w-4" strokeWidth={1.75} />
                  Unduh APK
                </a>
                <Link
                  href="/dashboard"
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-lg border border-zinc-700 bg-zinc-950 px-5 text-sm font-medium text-zinc-100 transition duration-300 hover:-translate-y-0.5 hover:border-zinc-500"
                >
                  Buka dashboard web
                  <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
                </Link>
              </div>
            ) : (
              <div className="rounded-lg border border-zinc-800 bg-zinc-950 p-4">
                <div className="flex items-start gap-3">
                  <AlertTriangle
                    className="mt-0.5 h-[18px] w-[18px] shrink-0 text-amber-400"
                    strokeWidth={1.75}
                  />
                  <div>
                    <p className="text-sm font-medium text-zinc-100">
                      Tautan APK belum tersedia
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-zinc-400">
                      Variabel <code className="font-mono text-xs text-amber-400">NEXT_PUBLIC_APK_URL</code>{" "}
                      belum diisi. Anda tetap dapat memakai seluruh fitur melalui dashboard web.
                    </p>
                    <Link
                      href="/dashboard"
                      className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-emerald-500 px-4 text-sm font-semibold text-zinc-950 transition duration-300 hover:-translate-y-0.5 hover:bg-emerald-400"
                    >
                      Buka dashboard web
                      <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        <section aria-labelledby="panduan-heading">
          <ScrollReveal>
            <h2 id="panduan-heading" className="text-xl font-semibold tracking-tight text-zinc-100 sm:text-2xl">
              Panduan instalasi
            </h2>
          </ScrollReveal>

          <ol className="mt-6 divide-y divide-zinc-800 border-y border-zinc-800">
            {INSTALL_STEPS.map((item, idx) => (
              <li key={item.number}>
                <ScrollReveal delayMs={idx * 90} direction="left">
                  <div className="flex gap-4 px-2 py-5 transition-colors duration-300 hover:bg-zinc-900/50 sm:px-4">
                    <span className="mt-0.5 w-8 shrink-0 font-mono text-xs tabular-nums text-emerald-400">
                      {item.number}
                    </span>
                    <div>
                      <h3 className="text-base font-medium text-zinc-100">{item.title}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-zinc-400">
                        {item.description}
                      </p>
                    </div>
                  </div>
                </ScrollReveal>
              </li>
            ))}
          </ol>
        </section>

        <ScrollReveal delayMs={100}>
          <section className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
            <h2 className="text-base font-medium text-zinc-100">Catatan</h2>
            <ul className="mt-3 space-y-2.5 text-sm text-zinc-400">
              <li className="flex items-start gap-2.5">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400"
                  strokeWidth={1.75}
                />
                <span>
                  Dashboard web memuat seluruh fitur pemantauan tanpa perlu memasang APK.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400"
                  strokeWidth={1.75}
                />
                <span>
                  Versi ini belum mengirim push notification saat aplikasi tertutup. Pastikan
                  aplikasi atau web terbuka saat memantau aktif.
                </span>
              </li>
            </ul>
          </section>
        </ScrollReveal>
      </main>
    </div>
  );
}
