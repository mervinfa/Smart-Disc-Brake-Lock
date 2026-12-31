# Changelog

Semua perubahan penting proyek ini dicatat di berkas ini. Format mengikuti [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) dan penomoran [Semantic Versioning](https://semver.org/).

## [Unreleased]

### 2026-12-31 11:48 WIB - Mervin

#### Changed

- [S] Menyelesaikan seluruh 12 temuan audit `anti-slop/audit-001-2026-12-31.md`: menambahkan `width`/`height` eksplisit pada logo `<img>`, aturan base `cursor: pointer` / `cursor: not-allowed` dan `:focus-visible` di `globals.css`, kontrol pause pada `DiscLock3D.tsx` dan hover-pause pada `Component3DModel.tsx`, menaikkan target sentuh mobile navbar ke `44 px`, menghapus orb cahaya blur berwarna serta `backdrop-blur` berlebih, menghapus `ArrowUpRight` berulang, menyeragamkan stroke ikon Lucide (`1.75`), menaikkan kontras label ke `zinc-400`, memvariasikan ritme seksi `/`, dan menambahkan baris `Dial` serta alasan keputusan visual di `docs/DESIGN.md`.

### 2026-12-31 10:43 WIB - Mervin

#### Changed

- [S] Memperbarui `supabase/seed.sql` (idempoten, otomatis update password jika akun sudah ada) untuk menyediakan 3 akun demo (`demo@smartdisclock.id`, `mervin@smartdisclock.id`, dan `naufal@smartdisclock.id`) dengan password seragam `Smart1234!`.

### 2026-12-31 10:34 WIB - Mervin

#### Changed

- [N] Merapikan halaman `/download` (`apps/web/src/app/download/page.tsx`, disetujui pemilik proyek pada sesi berjalan) sesuai `unslop` dan `docs/DESIGN.md`: menambahkan animasi bertahap (`anim-fade-up`, `smooth-card`, dan `ScrollReveal` dua arah pada langkah instalasi), merapikan header dan permukaan netral `zinc-900`/`zinc-950`, menyeragamkan ikon (`18 px`, stroke `1.75`), dan mengubah daftar langkah menjadi baris hairline tanpa kotak bertumpuk.

### 2026-12-31 10:32 WIB - Mervin

#### Changed

- [M] Menyederhanakan chrome `/dashboard` (`AlarmStatusCard.tsx`, `SimulationPanel.tsx`, `LockStatusCard.tsx`, dan `DashboardClient.tsx`) sesuai `unslop`: menyeragamkan tombol menjadi netral `zinc-950` dengan titik indikator kecil, menyembunyikan form registrasi perangkat saat simulasi aktif, menampilkan status `Mode simulasi aktif` atau `Belum ada perangkat` secara akurat, merapikan slider baterai agar sejajar dengan tombol (`min-h-[48px]`), dan menengahkan model 3D terhadap tumpukan kartu.

### 2026-12-31 10:26 WIB - Mervin

#### Fixed

- [M] Menghapus `renderer.forceContextLoss()` dari cleanup `DiscLock3D.tsx` agar model 3D cakram rem tidak hilang saat remount React 19 Strict Mode di `next dev`.

#### Changed

- [M] Merapikan tampilan `/dashboard` (`DashboardClient.tsx`, `LockStatusCard.tsx`, `BatteryCard.tsx`, `AlarmStatusCard.tsx`, dan `SimulationPanel.tsx`) sesuai `unslop` dan `docs/DESIGN.md`: menghapus blob ambient berwarna dan kartu kaca kabur di dashboard, memakai permukaan netral `zinc-900` dengan border hairline `zinc-800`, header sticky rapi, indikator status titik + teks sederhana, ikon Lucide seragam (`18 px`, stroke `1.75`), sentence case, serta `tabular-nums`.

### 2026-12-31 10:21 WIB - Mervin

#### Fixed

- [M] Memperbaiki alur pendaftaran dan login pada `AuthForm.tsx`, `/api/auth/login`, dan `/api/auth/register`: melacak input kata sandi secara langsung lewat `onChange` + bar kekuatan kata sandi 3 tahap, menambahkan peringatan galat (`rose`) dan notifikasi berhasil (`emerald`), menangani kondisi verifikasi email (`needsEmailConfirmation`) dan `try/catch` error server/jaringan, serta memperhalus animasi dan salinan teks.

### 2026-12-31 10:15 WIB - Mervin

#### Fixed

- [S] Mengubah state awal `ScrollReveal.tsx` dan `ComponentScrollList.tsx` menjadi `visible = true` (SSR-safe) lalu mengevaluasi posisi viewport saat hidrasi client agar konten tidak pernah terjebak hitam (`opacity-0`) ketika chunk client sedang dimuat ulang.

### 2026-12-31 10:12 WIB - Mervin

#### Fixed

- [S] Mengganti 6 renderer WebGL pada `Component3DModel.tsx` menjadi animasi CSS 3D (`preserve-3d`, nol konteks WebGL tambahan) dan menambahkan `renderer.forceContextLoss()` saat cleanup `DiscLock3D.tsx` agar model 3D cakram di hero tidak hilang akibat batas konteks WebGL browser.
- [S] Memperbaiki area kosong hitam saat scroll dengan menurunkan ambang `IntersectionObserver` (`threshold: 0.01`) pada `ScrollReveal.tsx` dan `ComponentScrollList.tsx`, serta menormalkan tinggi section di `apps/web/src/app/page.tsx`.

### 2026-12-31 10:09 WIB - Mervin

#### Added

- [S] Memasukkan skill `.agents/skills/unslop/skill.md` ke repositori agar dapat digunakan bersama oleh Mervin dan Naufal.

#### Changed

- [S] Menambahkan `docs/DESIGN.md` dan `.agents/skills/**` ke daftar shared files serta mewajibkan pembacaannya pada `docs/AGENTS.md` bagian 4.

### 2026-12-31 10:02 WIB - Mervin

#### Changed

- [M] Menyelaraskan `EmergencyBanner.tsx`, `SimulationPanel.tsx`, dan `DashboardClient.tsx` sesuai `docs/DESIGN.md`: `tabular-nums`, sentence case, stroke ikon `1.75`, dan permukaan kaca `.glass-panel`.
- [S] Menyelesaikan konflik merge `origin/develop` pada `docs/CHANGELOG.md` dan mempertahankan pembaruan `apps/mobile/src/features/auth/schemas.ts` milik Naufal.

### 2026-12-31 09:54 WIB - Mervin

#### Added

- [S] Menambahkan `docs/DESIGN.md` sebagai acuan sistem desain (token warna terkunci `PRD.md`, tipografi `Inter` dan `JetBrains Mono`, spasi 4 px, ikon Lucide, permukaan kaca, animasi tenang, dan aturan Zero AI-Slop).

#### Changed

- [M] Merapikan `LockStatusCard.tsx`, `BatteryCard.tsx`, dan `AlarmStatusCard.tsx` mengikuti prinsip `unslop`: sentence case pada label kartu, `tabular-nums` pada angka dan waktu `formatWib()`, stroke ikon seragam (`1.75`), dan permukaan kaca `.glass-panel`.
- [N] Merapikan `apps/web/src/app/about/page.tsx` dan `apps/web/src/app/download/page.tsx` (disetujui pemilik proyek pada sesi berjalan): memakai `logo.png`, menghapus badge kapsul `rounded-full` dan label uppercase berjarak lebar, menyelaraskan daftar tim menjadi 3 anggota (Naufal, Irsyad, Mervin), serta menyeragamkan header mobile dan permukaan kaca.

### 2026-12-31 09:30 WIB - Naufal

#### Added

- [N] Menautkan proyek EAS Build (`@ahmadnaufal14/smart-disc-lock`) pada `apps/mobile/app.json` dan menyelesaikan build APK Android profil `preview` (`com.smartdisclock.app` v0.1.0 build 1).

### 2026-12-31 09:26 WIB - Mervin

#### Changed

- [S] Mengatur setiap bagian landing page (`/`) menjadi halaman penuh (`min-h-[calc(100svh-68px)]` dengan `lg:snap-y lg:snap-proximity`) agar tidak ada bagian berikutnya yang terpotong di tepi layar.
- [S] Menyempurnakan tampilan mobile (`375 px`): header lebih ringkas, hero menaruh model 3D di atas dengan tombol penuh yang rapi, serta `ComponentScrollList.tsx` menaruh spesifikasi di bawah nama komponen agar tidak berdesakan.

### 2026-12-31 09:23 WIB - Mervin

#### Changed

- [S] Memperbarui bagian `Tim` di `apps/web/src/app/page.tsx` menjadi 3 anggota: Naufal (Programmer), Irsyad (Desainer Casing), dan Mervin (Pengembang Dashboard).

### 2026-12-31 09:16 WIB - Mervin

#### Added

- [S] Menambahkan `Component3DModel.tsx` (model 3D mini Three.js untuk `ESP32`, `Limit Switch`, `SW-420`, `Sirine`, `Baterai Li-Ion`, dan `Database & Akses`).

#### Changed

- [S] Menggabungkan bagian `Tentang alat` dan `Tampilan aplikasi` dengan slot screenshot siap ganti (`public/screenshots/web-dashboard.png` dan `public/screenshots/mobile-app.png`) beserta penjelasan fitur masing-masing.
- [S] Mengganti judul dan deskripsi hero menjadi lebih natural tanpa menekankan offline/online.
- [S] Mengganti ikon Lucide pada `ComponentScrollList.tsx` dengan model 3D berputar halus.
- [S] Memperlambat seluruh durasi animasi (`ScrollReveal`, `ComponentScrollList`, `KineticWordmark`, `DiscLock3D`, dan `globals.css`) agar lebih tenang dan estetik.

### 2026-12-31 09:09 WIB - Mervin

#### Changed

- [S] Memposisikan judul dan paragraf `Tentang alat` di tengah dan rata agar simetris pada `apps/web/src/app/page.tsx`.
- [S] Mengganti bagian teks `Cara kerja` dengan bagian `Tampilan aplikasi` yang menampilkan mockup interaktif dashboard web dan aplikasi Android secara berdampingan (dengan animasi scroll dua arah).

### 2026-12-31 09:04 WIB - Mervin

#### Added

- [S] Menambahkan `ScrollReveal.tsx` (animasi dua arah: muncul saat scroll turun, hilang saat scroll naik) dan `KineticWordmark.tsx` (wordmark `SmartDiscLock` yang bergerak halus mengikuti posisi scroll).

#### Changed

- [S] Merapikan landing page `/` menjadi lebih minimalis: menghapus `Pratinjau Status Perangkat`, 3 kotak statistik hero, label `Dekkson IoT Monitor / Web dan Android`, serta deskripsi panjang di `Cara kerja`.
- [S] Memperbaiki kalimat deskripsi hero agar lebih natural dan menambahkan bagian `Tentang alat`.
- [S] Mengubah `ComponentScrollList.tsx` menjadi animasi scroll dua arah (muncul satu per satu saat turun, menghilang satu per satu saat naik).

### 2026-12-31 08:57 WIB - Mervin

#### Added

- [S] Menambahkan `apps/web/src/components/ComponentScrollList.tsx` dengan animasi `IntersectionObserver` yang memunculkan daftar komponen satu per satu saat di-scroll.

#### Changed

- [S] Mengganti semua logo ikon `Lock` dengan `apps/web/public/logo.png` pada navbar, kartu pratinjau, `/login`, `/register`, `/dashboard`, dan favicon di `layout.tsx`.
- [S] Mengubah tombol navbar `/` menjadi `Login` (`/login`) dan `Daftar` (`/register`), menghapus kalimat deskripsi di bagian `Komponen perangkat`, dan memperbesar ukuran serta area model 3D agar seimbang dengan teks hero.
- [M] Memperbesar skala model `DiscLock3D` (`1.02`) dan mendekatkan kamera (`2.5, 1.55, 7.6`).

### 2026-12-31 08:50 WIB - Mervin

#### Changed

- [M] Menghapus dua cincin dasar (`baseRing` dan `glowRing`) di bawah model 3D cakram rem pada `DiscLock3D.tsx` serta menengahkan ulang titik fokus kamera.

### 2026-12-31 08:44 WIB - Mervin

#### Fixed

- [M] Menjauhkan posisi kamera (`2.8, 1.9, 8.6`), menyesuaikan skala model (`0.88`), dan menambah tinggi kanvas pada landing page agar objek 3D cakram rem, kaliper, gembok, dan cincin dasar tidak terpotong di tepi frame.

### 2026-12-31 08:40 WIB - Naufal

#### Changed

- [N] Menyelaraskan dependensi `apps/mobile/package.json` ke Expo SDK 58 (`expo@~58.1.5`, `expo-router@~58.1.2`, `react@^19.3.0`, `react-native@0.88.2`, `lucide-react-native@^1.97.0`) agar serasi dengan Metro `0.88.2`, NativeWind `4.2.7`, dan React 19 di monorepo serta lolos `expo export --platform android`.
- [N] Menyelaraskan validasi kata sandi pendaftaran mobile (`apps/mobile/src/features/auth/schemas.ts` dan `RegisterForm.tsx`) dengan aturan web (minimal 8 karakter, 1 huruf kapital, dan 1 simbol beserta indikator langsung).

#### Fixed

- [N] Memperbaiki 4 ketidakcocokan tipe TypeScript React Native 0.88 / Expo 58 pada `app/_layout.tsx`, `LoginForm.tsx`, `RegisterForm.tsx`, dan `LogListScreen.tsx` sehingga `npm run typecheck` di seluruh monorepo hijau.
- [S] Menyinkronkan `package-lock.json` dengan pembaruan dependensi `apps/mobile` dan `apps/web` hasil merge `origin/main` dan `origin/develop`.

### 2026-12-30 23:57 WIB - Mervin

#### Changed

- [M] Menyederhanakan `DiscLock3D.tsx` menjadi tampilan 3D murni tanpa kotak kartu, tombol status, dan label teks; menyisakan hanya tombol panah kiri/kanan kaca untuk mengganti kondisi kunci cakram (`locked`, `unlocked`, `alarm`).

### 2026-12-30 23:51 WIB - Mervin

#### Changed

- [S] Menghapus badge kapsul (`rounded-full`) di hero landing page `/` dan menggantinya dengan eyebrow tipografi `border-l-2 border-emerald-500`.
- [S] Menambahkan animasi halus (`fadeUpSmooth`, `ambientDrift`, `smooth-card`, `scroll-behavior: smooth` dengan dukungan `prefers-reduced-motion`) dan efek permukaan kaca (`glass-panel` dengan `backdrop-blur-md` dan aksen cahaya opasitas rendah) di `apps/web/src/app/globals.css`, `page.tsx`, `AuthForm.tsx`, `DashboardClient.tsx`, dan `DiscLock3D.tsx`.

### 2026-12-30 23:47 WIB - Mervin

#### Added

- [M] Menambahkan komponen 3D interaktif `DiscLock3D` (`apps/web/src/features/lock/DiscLock3D.tsx`) menggunakan Three.js dan `OrbitControls` dengan tema cakram rem motor dan gembok pintar yang dapat diputar 360 derajat, dilengkapi animasi status `TERKUNCI`, `TERBUKA`, dan `ALARM` serta cleanup WebGL penuh saat unmount.
- [S] Dependensi `three` dan `@types/three` pada `apps/web/package.json`.

#### Changed

- [S] Memperbarui landing page `/` (`apps/web/src/app/page.tsx`) dengan hero dua kolom yang menampilkan model 3D interaktif 360 derajat, ringkasan metrik, dan transisi hover yang lebih rapi sesuai token `PRD.md` bagian 6.
- [M] Menyematkan visualisasi `DiscLock3D` pada `DashboardClient.tsx` yang mengikuti status perangkat secara langsung (`locked`, `unlocked`, `alarm`) serta menjadikan logo header mengarah ke beranda `/`.

### 2026-12-30 23:42 WIB - Mervin

#### Added

- [M] Menambahkan `supabase/seed.sql` (idempoten) untuk akun demo `demo@smartdisclock.id` beserta 1 perangkat `Motor Kampus Demo`, contoh `activity_logs`, dan `telemetry_snapshots`.
- [M] Menambahkan uji unit `apps/web/src/features/auth/__tests__/schemas.test.ts` untuk memvalidasi aturan kekuatan password pendaftaran.

#### Changed

- [M] Memperketat `registerSchema` di `apps/web/src/features/auth/schemas.ts` (minimal 8 karakter, minimal 1 huruf kapital, dan minimal 1 simbol).
- [M] Menyempurnakan tampilan `AuthForm.tsx` dengan tombol kembali ke beranda, toggle tampilkan/sembunyikan password, serta indikator syarat keamanan password secara langsung saat daftar.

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
