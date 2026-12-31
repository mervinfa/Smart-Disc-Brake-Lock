# Changelog

Semua perubahan penting proyek ini dicatat di berkas ini. Format mengikuti [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) dan penomoran [Semantic Versioning](https://semver.org/).

## [Unreleased]

### 2026-12-30 23:32 WIB - Mervin

#### Changed

- [S] Mengganti redirect halaman utama `/` (`apps/web/src/app/page.tsx`) menjadi landing page publik berisi ringkasan produk, pratinjau dashboard, cara kerja, komponen perangkat, tim, serta tombol arah ke `Download APK` (`/download`) dan `Buka aplikasi web` (`/dashboard`).

### 2026-12-30 22:48 WIB - Mervin

#### Fixed

- [S] Mengganti pemuatan font `next/font/google` pada `apps/web/src/app/layout.tsx` dengan stylesheet Google Fonts (`Inter` dan `JetBrains Mono`) serta variabel `--font-inter` dan `--font-jetbrains` di `apps/web/src/app/globals.css` untuk mengatasi error build Vercel `TypeError: Cannot read properties of null (reading '1')` di Next.js 15.5.

### 2026-12-30 22:43 WIB - Mervin

#### Fixed

- [S] Mengecualikan folder `tests` pada `apps/web/tsconfig.json` agar `next build` di Vercel tidak gagal karena `tests/e2e/logs/logs.e2e.ts` mengimpor `@playwright/test` yang belum terpasang.

### 2026-12-30 22:20 WIB - Mervin

#### Fixed

- [M] Memperbaiki `.github/workflows/auto-pr-develop.yml` dengan `set -euo pipefail`, membandingkan `origin/develop..HEAD`, dan menghapus `|| true` yang sebelumnya menyembunyikan kegagalan `gh pr create` sehingga status tampak hijau meski PR tidak terbuat.

### 2026-12-30 22:10 WIB - Naufal

#### Changed

- [N] Mengubah mode `raw` (1 sampai 2 hari) pada grafik web (`TriggerChart`) dan mobile (`TriggerChartScreen`) menjadi grafik titik per kejadian (`ScatterChart` di Recharts dan `LineChart` tanpa garis di `react-native-gifted-charts`) sesuai `TDD.md` bagian 4.7, dilengkapi uji unit pemetaan seri titik.
- [N] Merapikan tata letak responsif filter tanggal dan daftar kartu di `LogSection` serta kontrol tanggal di `TriggerChart` agar nyaman pada layout dua kolom dashboard 1280 px maupun mobile 375 px.

#### Fixed

- [N] Memperbaiki `typecheck` `@smart-disc-lock/mobile` pasca-integrasi monorepo dengan menambahkan augmentasi tipe `className` NativeWind di `apps/mobile/nativewind-env.d.ts` dan mengarahkan resolusi `@types/react` React 18 di `apps/mobile/tsconfig.json`.

### 2026-12-30 21:56 WIB - Mervin

#### Fixed

- [S] Menghapus duplikasi blok entri `2026-12-30 21:36 WIB - Mervin` di `docs/CHANGELOG.md` dan menguji alur auto-PR serta auto-merge ke `develop` setelah sinkronisasi dari `origin/main` (`be223f6`).

### 2026-12-30 21:41 WIB - Mervin

#### Changed

- [S] Menambahkan aturan wajib `CHANGELOG.md` anti-konflik (format heading tanggal, jam WIB, dan nama developer) pada `docs/AGENTS.md` bagian 1.4 dan `docs/TDD.md` bagian 11.

### 2026-12-30 21:36 WIB - Mervin

#### Added

- [M] Workflow GitHub Actions `pr-base-guard.yml` (blokir PR dari `mervin`/`naufal` ke `main`), `auto-pr-develop.yml` (auto-PR dan auto-merge ke `develop`), serta template PR.
- [M] Endpoint `GET /api/devices/[id]/summary` untuk ringkasan alarm terakhir (FR-21: `lastAlarmAt`, `lastAlarmOffAt`, `lastDurationSeconds`).
- [M] Uji unit `packages/shared/src/__tests__/mervin.test.ts` (`U-DEV-01`, `U-BAT-01`).
- [S] Dependensi `recharts` pada `apps/web/package.json` untuk grafik trigger.

#### Changed

- [M] `requireUser()` di `apps/web/src/lib/supabase.ts` diubah mengembalikan `User | null` agar selaras dengan pemanggilan `/api/logs` dan `/api/logs/series`.
- [M] `DashboardClient.tsx` dihubungkan ke `/api/devices/[id]/summary`, invalidasi Realtime `["trigger-series", deviceId]` dan `["alarm-summary", deviceId]`, serta tautan navigasi `/about` dan `/download`.
- [M] Mengintegrasikan `origin/develop` (PR #1 Naufal) ke branch `mervin` dan menghapus berkas stub `TriggerChart.tsx` dan `LogSection.tsx`.

#### Fixed

- [M] Menambahkan tipe eksplisit `CookieOptions` pada callback `setAll` di `apps/web/src/lib/supabase.ts` dan `apps/web/src/middleware.ts` untuk memperbaiki error TypeScript `TS7006`.

## [0.1.0] - Belum dirilis

Baseline rancangan migrasi dari prototipe `smart_disc_lock_dekkson_iot_monitor.html` (MQTT HiveMQ dan `localStorage`) ke Supabase langsung dan Vercel. Tanggal rilis diisi setelah Definition of Done di `AGENTS.md` terpenuhi.

### Added

- [M] Monorepo `npm workspaces`: `apps/web`, `apps/mobile`, `packages/shared`, `supabase/`, `firmware/`.
- [M] Skema PostgreSQL, RLS, RPC, Edge Function `device`, dan Device API Key yang di-hash.
- [M] Firmware ESP32: limit switch Pin 14, SW-420 Pin 27, polling perintah, auto-off 15 detik.
- [M] Daftar, login, sesi `httpOnly`, dan web dashboard.
- [M] Rate limit melalui `rate_limit_buckets`.
- [N] Halaman About dan Download APK.
- [N] Pencarian dan filter log berdasarkan tanggal, tipe, dan kata kunci di web dan mobile.
- [N] Grafik trigger dengan waktu WIB di web dan mobile.
- [N] Aplikasi Android Expo dengan NativeWind dan `expo-secure-store`.
- Pembagian kerja: Mervin (fondasi, backend, firmware, web dashboard) dan Naufal (halaman publik, log, grafik, mobile).

### Changed

- Transport perangkat: MQTT publik diganti HTTPS ke Supabase Edge Function.
- Pembaruan antarmuka: pesan MQTT diganti Supabase Realtime.
- Penyimpanan log: `localStorage` maksimum 100 entri diganti tabel `activity_logs`.
- Log dibuat server dari state perangkat, bukan oleh browser.
- Saklar proteksi dieksekusi perangkat, bukan hanya disaring di browser.
- `TES BUNYI` hanya memutar audio browser dan tidak mengubah status kunci.
- Ikon Font Awesome diganti Lucide.
- Gradien `teal` pada logo diganti `emerald`.

### Removed

- `mqtt.js`, broker HiveMQ, topik `smartdisclock/Iot/status` dan `smartdisclock/Iot/perintah`.
- Tombol Hapus Log dan tombol Reconnect MQTT.
- Skrip CDN Tailwind.

### Security

- Akses data dibatasi per pemilik lewat RLS.
- `service_role` key tidak pernah berada di client atau firmware.
- Koneksi perangkat memverifikasi sertifikat TLS.
- Teks log dirender tanpa `innerHTML`.
