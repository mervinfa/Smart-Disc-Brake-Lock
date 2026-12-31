# DESIGN.md: Sistem Desain Smart Disc Lock

Sumber kebenaran token visual untuk web (`apps/web`) dan mobile (`apps/mobile`). Diambil dari `docs/PRD.md` bagian 6 dan `docs/TDD.md` bagian 7.

## 1. Tema dan Warna Terkunci

Dark mode permanen (`class="dark"`). Dilarang menambah warna di luar daftar ini atau menulis hex langsung di komponen.

| Peran | Token | Hex |
|-------|-------|-----|
| Background utama | `zinc-950` | `#09090b` |
| Permukaan kartu | `zinc-900` | `#18181b` |
| Garis batas (hairline) | `zinc-800` | `#27272a` |
| Hover border | `zinc-700` | `#3f3f46` |
| Teks utama | `zinc-100` | `#f4f4f5` |
| Teks sekunder | `zinc-400` | `#a1a1aa` |
| Teks redup (label tambahan saja) | `zinc-500` | `#71717a` |
| Aman, terkunci, online, CTA utama | `emerald-500`, `emerald-400` | `#10b981`, `#34d399` |
| Bahaya, alarm, offline, kritis | `rose-600`, `rose-500`, `rose-400` | `#e11d48`, `#f43f5e`, `#fb7185` |
| Peringatan, terbuka, cukup, tes bunyi | `amber-500`, `amber-400` | `#f59e0b`, `#fbbf24` |
| Info, koneksi Realtime | `sky-500`, `sky-400` | `#0ea5e9`, `#38bdf8` |
| Mode simulasi | `indigo-600`, `indigo-400` | `#4f46e5`, `#818cf8` |

Aturan kontras dan pemakaian:
- Teks di atas `emerald-500` memakai `zinc-950`.
- Teks di atas `rose-600` memakai `zinc-100`.
- Variasi hanya menggunakan opasitas dari token di atas.
- `zinc-500` hanya untuk label tambahan, bukan informasi kritis.
- Status selalu disertai teks, bukan hanya warna.

## 2. Tipografi

- UI: `Inter` (400, 500, 600, 700, 800).
- Angka, jam, tanggal WIB, ID perangkat, tegangan, dan persentase: `JetBrains Mono` (500, 700) dengan `tabular-nums`.
- Gunakan sentence case pada label kartu dan judul kecil. Hindari uppercase berjarak lebar (`tracking-wider`/`tracking-widest`) yang tidak diperlukan.
- Waktu selalu ditampilkan melalui `formatWib()` dengan format `Rab, 30 Des 2026 14:22:10`.

## 3. Spasi dan Layout

- Skala dasar 4 px (kelipatan 4 px: `gap-2`, `gap-3`, `gap-4`, `p-4`, `p-5`, `p-6`).
- Target sentuh minimum `44 px` (`min-h-[44px]`).
- Setiap daftar dan grafik wajib memiliki state memuat, kosong, dan galat.
- Tampilan wajib rapi pada lebar `375 px` (mobile) dan `1280 px` (desktop).

## 4. Ikon dan Identitas Visual

- Logo merek: `apps/web/public/logo.png` (dipakai pada header, form auth, dashboard, dan favicon).
- Ikon antarmuka: Lucide (`lucide-react` / `lucide-react-native`) dengan stroke seragam (`1.75` atau `2`).
- Tanpa emoji atau piktograf.
- Hindari badge kapsul (`rounded-full`) bergaya promosi AI. Gunakan tipografi tegas atau hairline `rounded-md`.

## 5. Ambang Status

- Baterai: di atas 50% `OPTIMAL` (`emerald`), 21% sampai 50% `CUKUP` (`amber`), 20% ke bawah `BATERAI LEMAH` (`rose`).
- Perangkat dianggap offline bila `last_seen_at` lebih dari 90 detik; tampilkan label `Data terakhir`.

## 6. Permukaan Kaca dan Animasi

- Permukaan kaca halus menggunakan kelas `.glass-panel` (opasitas rendah `zinc-900` dengan `backdrop-blur-md` dan border hairline `zinc-800`).
- Animasi memakai `transform` dan `opacity` dengan kurva `cubic-bezier(0.22, 1, 0.36, 1)` berdurasi tenang (`1000ms` sampai `1100ms` untuk reveal scroll).
- Semua animasi dan denyut banner darurat wajib menghormati `prefers-reduced-motion: reduce`.

## 7. Zero AI-Slop

- Dilarang menggunakan em dash, en dash, dua tanda hubung sebagai tanda baca, emoji, atau kata promosi generik.
- Teks UI dan dokumen berbahasa Indonesia.
