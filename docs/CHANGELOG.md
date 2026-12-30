# Changelog

Semua perubahan penting proyek ini dicatat di berkas ini. Format mengikuti [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) dan penomoran [Semantic Versioning](https://semver.org/).

## [Unreleased]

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
