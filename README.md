# Smart-Disc-Brake-Lock

Smart Disc Lock (Dekkson IoT Monitor) adalah gembok cakram berbasis ESP32 dengan limit switch (Pin 14), sensor getar SW-420 (Pin 27), sirine lokal, dan baterai Li-Ion. Pemilik memantau status kunci, alarm, dan daya melalui web (Next.js di Vercel) atau aplikasi Android (Expo), dengan Supabase sebagai backend langsung.

Prinsip utama: sirine di perangkat bekerja tanpa internet. Jaringan hanya dipakai untuk memantau dan mengirim perintah.

## Arsitektur

- Perangkat: ESP32 berkomunikasi lewat HTTPS ke Supabase Edge Function `device`.
- Backend: PostgreSQL + Supabase Auth + RLS + Realtime.
- Web: Next.js 15 (App Router), TypeScript strict, Tailwind CSS v4, TanStack Query v5.
- Mobile: Expo, Expo Router, NativeWind.

Tidak ada broker MQTT pada arsitektur ini.

## Dokumentasi

Dokumen utama proyek berada di folder `docs/`:

- [docs/PRD.md](docs/PRD.md): kebutuhan produk, persona, fitur, dan sistem desain.
- [docs/TDD.md](docs/TDD.md): skema database, RLS, kontrak API, protokol perangkat, dan pohon direktori.
- [docs/AGENTS.md](docs/AGENTS.md): aturan wajib kontributor dan AI agent.
- [docs/CHANGELOG.md](docs/CHANGELOG.md): riwayat perubahan.

## Struktur Direktori Rencana

```
Smart-Disc-Brake-Lock/
|-- docs/                         # PRD, TDD, AGENTS, CHANGELOG [S]
|-- apps/
|   |-- web/                      # Next.js 15 dashboard & halaman publik [M, N]
|   `-- mobile/                   # Aplikasi Android Expo [N]
|-- packages/shared/              # Skema Zod, helper WIB, baterai, token [S]
|-- supabase/
|   |-- migrations/               # Skema SQL & RLS [S]
|   `-- functions/device/         # Edge Function endpoint perangkat [M]
`-- firmware/smart_disc_lock/     # Kode ESP32 (PlatformIO) [M]
```

## Aturan Kontribusi

- Branch: `feat/<nama>-<ringkasan>`.
- Commit: `tipe(area): deskripsi singkat`.
- Dilarang push langsung ke `main` setelah tatakan awal terpasang.
- Baca `docs/AGENTS.md` sebelum mengubah kode.

## Tim

- Mervin `[M]`
- Naufal `[N]`
