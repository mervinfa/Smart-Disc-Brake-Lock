import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Download,
  Shield,
  Smartphone,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Unduh Aplikasi Android | Smart Disc Lock",
  description:
    "Unduh berkas APK Android Smart Disc Lock hasil EAS Build beserta panduan instalasi lengkap.",
};

const INSTALL_STEPS = [
  {
    number: "01",
    title: "Unduh Berkas APK",
    description:
      "Tekan tombol Unduh APK Android di atas melalui browser pada perangkat Android Anda.",
  },
  {
    number: "02",
    title: "Izinkan Sumber Tidak Dikenal",
    description:
      "Buka berkas APK yang telah terunduh. Apabila diminta, aktifkan izin instalasi aplikasi dari browser Anda di Pengaturan Android.",
  },
  {
    number: "03",
    title: "Pasang Aplikasi",
    description:
      "Tekan tombol Pasang (Install) dan tunggu hingga proses pemasangan Smart Disc Lock selesai.",
  },
  {
    number: "04",
    title: "Masuk dengan Akun Anda",
    description:
      "Buka aplikasi Smart Disc Lock lalu masuk menggunakan email dan kata sandi akun Supabase Anda. Sesi disimpan aman di Android Keystore melalui expo-secure-store.",
  },
  {
    number: "05",
    title: "Pantau Gembok Secara Langsung",
    description:
      "Status kunci, alarm darurat, saklar proteksi, daya baterai, riwayat log, dan grafik aktivitas WIB tersinkronisasi langsung dengan web dashboard.",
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
              className="inline-flex min-h-[44px] items-center rounded-xl border border-zinc-800 bg-zinc-900 px-4 text-sm font-medium text-zinc-100 transition-colors hover:border-zinc-700"
            >
              Tentang
            </Link>
            <Link
              href="/download"
              className="inline-flex min-h-[44px] items-center rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-4 text-sm font-semibold text-emerald-400"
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

      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
        <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6 sm:p-10">
          <div className="flex items-center gap-2 text-emerald-400">
            <Smartphone className="h-5 w-5" strokeWidth={2} />
            <span className="text-xs font-semibold uppercase tracking-wider">
              Aplikasi Android (Expo EAS Build)
            </span>
          </div>

          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-zinc-100 sm:text-4xl">
            Unduh Smart Disc Lock untuk Android
          </h1>

          <p className="mt-3 text-base leading-relaxed text-zinc-400">
            Pantau status kunci cakram Dekkson, matikan alarm jarak jauh, cek kondisi baterai,
            dan telusuri riwayat kejadian serta grafik aktivitas WIB langsung dari ponsel Android
            Anda.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4">
              <p className="text-xs text-zinc-400">Versi Aplikasi</p>
              <p className="mt-1 font-mono text-base font-bold text-zinc-100">v0.1.0</p>
            </div>
            <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4">
              <p className="text-xs text-zinc-400">Profil Build</p>
              <p className="mt-1 font-mono text-base font-bold text-emerald-400">
                EAS Preview APK
              </p>
            </div>
            <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4">
              <p className="text-xs text-zinc-400">Platform</p>
              <p className="mt-1 font-mono text-base font-bold text-zinc-100">Android 8.0+</p>
            </div>
          </div>

          <div className="mt-7">
            {apkUrl ? (
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={apkUrl}
                  download
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-emerald-500 px-6 text-sm font-bold text-zinc-950 transition-opacity hover:opacity-90"
                >
                  <Download className="h-4 w-4" strokeWidth={2} />
                  Unduh APK Android
                </a>
                <Link
                  href="/dashboard"
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-950 px-5 text-sm font-semibold text-zinc-100 transition-colors hover:border-zinc-500"
                >
                  Gunakan Web Dashboard
                  <ArrowRight className="h-4 w-4" strokeWidth={2} />
                </Link>
              </div>
            ) : (
              <div className="rounded-xl border border-amber-500/40 bg-amber-500/15 p-4">
                <div className="flex items-start gap-3">
                  <AlertTriangle
                    className="mt-0.5 h-5 w-5 shrink-0 text-amber-400"
                    strokeWidth={2}
                  />
                  <div>
                    <p className="text-sm font-bold text-amber-400">
                      Tautan APK belum tersedia
                    </p>
                    <p className="mt-1 text-sm text-zinc-100">
                      Variabel lingkungan{" "}
                      <code className="font-mono text-xs text-amber-400">
                        NEXT_PUBLIC_APK_URL
                      </code>{" "}
                      belum dikonfigurasi. Sementara ini Anda tetap dapat memakai seluruh fitur
                      melalui Web Dashboard.
                    </p>
                    <Link
                      href="/dashboard"
                      className="mt-3 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-500 px-4 text-sm font-bold text-zinc-950"
                    >
                      Buka Web Dashboard
                      <ArrowRight className="h-4 w-4" strokeWidth={2} />
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        <section className="mt-10" aria-labelledby="panduan-heading">
          <h2 id="panduan-heading" className="text-xl font-bold text-zinc-100 sm:text-2xl">
            Panduan Instalasi APK
          </h2>
          <p className="mt-1 text-sm text-zinc-400">
            Ikuti lima langkah berikut untuk memasang aplikasi Android di luar Play Store.
          </p>

          <ol className="mt-5 space-y-3">
            {INSTALL_STEPS.map((item) => (
              <li
                key={item.number}
                className="flex gap-4 rounded-2xl border border-zinc-800 bg-zinc-900 p-5"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-500/40 bg-emerald-500/15 font-mono text-sm font-bold text-emerald-400">
                  {item.number}
                </span>
                <div>
                  <h3 className="text-base font-bold text-zinc-100">{item.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-zinc-400">
                    {item.description}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-10 rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
          <h2 className="text-base font-bold text-zinc-100">Catatan Penting</h2>
          <ul className="mt-3 space-y-2.5 text-sm text-zinc-400">
            <li className="flex items-start gap-2.5">
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400"
                strokeWidth={2}
              />
              <span>
                Web dashboard memuat seluruh fitur pemantauan sehingga sistem tetap dapat digunakan
                penuh tanpa memasang aplikasi Android.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400"
                strokeWidth={2}
              />
              <span>
                Versi MVP belum mendukung push notification saat aplikasi tertutup. Pastikan
                aplikasi atau web dashboard terbuka saat membutuhkan pemantauan aktif.
              </span>
            </li>
          </ul>
        </section>
      </main>
    </div>
  );
}
