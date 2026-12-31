# DESIGN.md: Sistem Desain Smart Disc Lock

Sumber kebenaran token visual untuk web (`apps/web`) dan mobile (`apps/mobile`). Diambil dari `docs/PRD.md` bagian 6 dan `docs/TDD.md` bagian 7.

Dial: ENERGY 2 / RHYTHM 2 / MOTION 2

## 1. Alasan Keputusan Visual (R-31)

- **Dark mode (`zinc-950`)**: perangkat pemantau keamanan kendaraan sering dibuka di parkiran malam atau ruang redup sehingga latar gelap mengurangi silau.
- **Satu aksen utama (`emerald-500`)**: menandai kondisi terkunci/aman dan CTA utama tanpa memenuhi seluruh layar dengan warna.
- **Warna semantik terbatas (`rose`, `amber`, `sky`, `indigo`)**: masing-masing hanya membawa arti status (bahaya, peringatan/terbuka, koneksi Realtime, mode simulasi).
- **Font `Inter` + `JetBrains Mono`**: `Inter` menjaga keterbacaan UI, `JetBrains Mono` dengan `tabular-nums` mencegah pergeseran angka tegangan, persentase, dan timestamp WIB.
- **Model 3D cakram rem (`DiscLock3D`)**: menampilkan langsung mekanisme gembok cakram dan perubahan status (`locked`, `unlocked`, `alarm`) agar pengunjung memahami produk tanpa membaca paragraf panjang.
- **Wordmark kinetik (`SmartDiscLock`)**: menjadi penutup editorial yang hidup dan khas produk saat pengguna mencapai akhir halaman.
- **Kartu dibatasi untuk kelompok status**: daftar komponen dan panduan instalasi memakai garis hairline horizontal agar tidak terasa bertumpuk.

## 2. Tema dan Warna Terkunci

Dark mode permanen (`class="dark"`). Dilarang menambah warna di luar daftar ini atau menulis hex langsung di komponen.

| Peran | Token | Hex |
|-------|-------|-----|
| Background utama | `zinc-950` | `#09090b` |
| Permukaan kartu | `zinc-900` | `#18181b` |
| Garis batas (hairline) | `zinc-800` | `#27272a` |
| Hover border | `zinc-700` | `#3f3f46` |
| Teks utama | `zinc-100` | `#f4f4f5` |
| Teks sekunder | `zinc-400` | `#a1a1aa` |
| Teks redup (non-kritis saja) | `zinc-500` | `#71717a` |
| Aman, terkunci, online, CTA utama | `emerald-500`, `emerald-400` | `#10b981`, `#34d399` |
| Bahaya, alarm, offline, kritis | `rose-600`, `rose-500`, `rose-400` | `#e11d48`, `#f43f5e`, `#fb7185` |
| Peringatan, terbuka, cukup, tes bunyi | `amber-500`, `amber-400` | `#f59e0b`, `#fbbf24` |
| Info, koneksi Realtime | `sky-500`, `sky-400` | `#0ea5e9`, `#38bdf8` |
| Mode simulasi | `indigo-600`, `indigo-400` | `#4f46e5`, `#818cf8` |

Aturan kontras:
- Teks di atas `emerald-500` memakai `zinc-950`.
- Teks di atas `rose-600` memakai `zinc-100`.
- Status selalu disertai teks, bukan hanya warna.
- Label penting memakai `zinc-400` ke atas agar memenuhi kontras WCAG AA 4.5:1.

## 3. Tipografi dan Spasi

- UI: `Inter` (400, 500, 600, 700, 800).
- Angka, jam, tanggal WIB, ID perangkat, tegangan, persentase: `JetBrains Mono` (500, 700) dengan `tabular-nums`.
- Sentence case untuk label dan tombol; hindari uppercase berjarak lebar.
- Skala dasar 4 px; target sentuh minimum `44 px` di semua ukuran layar.
- Waktu selalu melalui `formatWib()` (`Rab, 30 Des 2026 14:22:10`).

## 4. Ikon, Efek, dan Aksesibilitas

- Logo merek: `apps/web/public/logo.png` dengan `width` dan `height` eksplisit.
- Ikon antarmuka: Lucide dengan stroke seragam `1.75`, tanpa emoji.
- Efek `backdrop-blur` dibatasi hanya pada sticky header (maksimal 1-2 elemen per halaman).
- Semua kontrol interaktif memiliki `cursor: pointer`, indikator `:focus-visible` yang jelas, dan tombol jeda untuk animasi berkelanjutan >5 detik.
- Seluruh animasi menghormati `prefers-reduced-motion: reduce`.
