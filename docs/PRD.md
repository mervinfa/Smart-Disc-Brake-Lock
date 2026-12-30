# Smart Disc Lock: Product Requirements Document (PRD)

Versi: 0.1.0
Produk: Smart Disc Lock, Dekkson IoT Monitor
Tim: Mervin `[M]`, Naufal `[N]`
Dokumen turunan: `TDD.md`, `AGENTS.md`, `CHANGELOG.md`

## 1. Ringkasan

Smart Disc Lock adalah gembok cakram Dekkson yang dilengkapi ESP32, limit switch (Pin 14), sensor getar SW-420 (Pin 27), sirine, dan baterai Li-Ion. Pemilik memantau status kunci, alarm, dan daya lewat web (Next.js di Vercel) atau aplikasi Android (Expo). Semua data melewati Supabase secara langsung.

Versi ini menggantikan prototipe HTML tunggal yang memakai broker MQTT publik HiveMQ dan `localStorage`. Prototipe tersebut tidak punya autentikasi, topiknya dapat dibaca dan dikirimi perintah oleh siapa saja, dan riwayatnya hilang bila data browser dihapus.

Prinsip utama: sirine di perangkat bekerja tanpa internet. Jaringan hanya dipakai untuk memantau dan mengirim perintah.

## 2. Matriks Masalah dan Solusi

| No | Masalah | Solusi | FR |
|----|---------|--------|----|
| P1 | Pemilik tidak tahu motornya sedang diganggu bila jauh dari sirine | Status alarm realtime, banner darurat, audio sirine | FR-13, FR-14, FR-18 |
| P2 | Lupa apakah gembok sudah terpasang | Status silinder kunci dengan waktu perubahan terakhir | FR-10 |
| P3 | Alarm palsu mengganggu sekitar | Matikan alarm jarak jauh, saklar proteksi, auto-off 15 detik | FR-12, FR-15, FR-16 |
| P4 | Baterai habis tanpa disadari | Persentase, tegangan, estimasi sisa hari | FR-19 |
| P5 | Riwayat kejadian hilang dan sulit dicari | Log di database dengan filter tanggal, tipe, kata kunci | FR-30, FR-31 |
| P6 | Pola gangguan tidak terlihat | Grafik aktivitas dan trigger dalam WIB | FR-32, FR-33 |
| P7 | Siapa pun bisa mengirim perintah lewat broker publik | Auth, RLS, Device API Key per perangkat | FR-01 sampai FR-05 |

## 3. Persona

### 3.1 Raka, mahasiswa pemilik motor
Parkir 4 sampai 8 jam di kampus dan kos. Ingin tahu dalam satu layar: terkunci atau tidak, aman atau tidak, baterai cukup atau tidak.

### 3.2 Pak Hendra, pekerja harian
Memarkir motor di area terbuka. Membutuhkan tombol besar untuk mematikan alarm dan riwayat kejadian per tanggal sebagai catatan bila ada percobaan pencurian.

### 3.3 Penguji atau juri
Tidak memegang perangkat. Memakai Panel Mode Simulasi untuk melihat seluruh perilaku antarmuka.

## 4. Kebutuhan Fungsional

P0 wajib ada saat demo. P1 dikerjakan setelah semua P0 lulus uji.

### 4.1 Akun dan Perangkat

| ID | Prioritas | Pemilik | Kebutuhan |
|----|-----------|---------|-----------|
| FR-01 | P0 | M | Daftar dan login dengan email dan password lewat Supabase Auth |
| FR-02 | P0 | M | Sesi web disimpan di cookie `httpOnly` |
| FR-03 | P0 | N | Sesi mobile disimpan di `expo-secure-store` |
| FR-04 | P0 | M | Pemilik mendaftarkan perangkat. Device API Key ditampilkan satu kali dan hanya hash yang disimpan |
| FR-05 | P0 | M | Rate limit pada login, daftar, registrasi perangkat, perintah, dan endpoint perangkat |

### 4.2 IoT Inti (web `[M]`, mobile `[N]`)

| ID | Prioritas | Pemilik | Kebutuhan |
|----|-----------|---------|-----------|
| FR-10 | P0 | M, N | Kartu Status Silinder Kunci (Pin 14): TERKUNCI atau TERBUKA beserta waktu perubahan |
| FR-11 | P0 | M | Sensor getar hanya memicu alarm bila kunci terkunci dan proteksi aktif |
| FR-12 | P0 | M | Sirine perangkat mati otomatis setelah 15 detik, saat kunci dibuka, atau saat diperintah |
| FR-13 | P0 | M, N | Status Alarm: AMAN atau BAHAYA, waktu mulai, dan durasi berjalan |
| FR-14 | P0 | M, N | Banner darurat dengan tombol `MATIKAN ALARM` selama alarm aktif |
| FR-15 | P0 | M, N | Tombol `MATIKAN ALARM` dengan status "Menunggu perangkat" sampai perintah dikonfirmasi |
| FR-16 | P0 | M, N | Saklar proteksi ON/OFF. Posisi saklar mengikuti status yang dilaporkan perangkat |
| FR-17 | P1 | M | Tombol `TES BUNYI` memutar sirine di browser. Tidak membunyikan perangkat dan tidak masuk log |
| FR-18 | P0 | M | Audio sirine web dengan tombol ON/OFF. Aktif setelah interaksi pengguna pertama |
| FR-19 | P0 | M, N | Baterai: persentase, tegangan 3.2 V sampai 4.2 V, estimasi sisa hari berlabel "estimasi" |
| FR-20 | P0 | M, N | Status perangkat Online atau Offline berdasarkan `last_seen_at` |
| FR-21 | P0 | M, N | Ringkasan: alarm terakhir nyala, terakhir mati, dan durasi terakhir |
| FR-22 | P1 | M | Panel Mode Simulasi: kunci, getaran, timeout, dan slider baterai. Hanya mengubah state lokal, tidak menulis database |

### 4.3 Log dan Grafik

| ID | Prioritas | Pemilik | Kebutuhan |
|----|-----------|---------|-----------|
| FR-30 | P0 | N | Filter log dengan rentang `startDate` dan `endDate` (WIB, inklusif, maksimum 92 hari) |
| FR-31 | P0 | N | Filter tipe kejadian dan pencarian kata kunci pada judul dan keterangan |
| FR-32 | P0 | N | Grafik interaktif `LOCKED`, `UNLOCKED`, dan `ALARM_ON` di web dan mobile |
| FR-33 | P0 | N | Sumbu X dan tooltip memuat hari, tanggal, jam WIB, format `Rab, 30 Des 2026 14:22:10` |

### 4.4 Halaman Publik dan Mobile

| ID | Prioritas | Pemilik | Kebutuhan |
|----|-----------|---------|-----------|
| FR-40 | P0 | N | Halaman About: produk, cara kerja, komponen, tim |
| FR-41 | P0 | N | Halaman Download: tautan APK EAS Build dan panduan instalasi |
| FR-42 | P0 | N | Aplikasi Expo: login, daftar, dashboard, log, grafik |
| FR-43 | P0 | M | Web dashboard memuat seluruh fitur sehingga dapat dipakai tanpa aplikasi |

## 5. Metrik Keberhasilan

Angka berikut adalah target uji, bukan hasil terukur.

| ID | Metrik | Target |
|----|--------|--------|
| M1 | Sirine perangkat berbunyi setelah getaran memenuhi ambang | di bawah 500 ms |
| M2 | Status alarm tampil di dashboard pada jaringan normal | di bawah 5 detik |
| M3 | `MATIKAN ALARM` dieksekusi saat alarm aktif | di bawah 5 detik |
| M4 | Perintah saklar proteksi dieksekusi saat standby | di bawah 35 detik |
| M5 | Pengguna lain tidak dapat membaca perangkat milik orang lain | 100 persen |

## 6. Sistem Desain Terkunci

Dark mode permanen (`class="dark"`).

| Peran | Token | Hex |
|-------|-------|-----|
| Background | `zinc-950` | `#09090b` |
| Card | `zinc-900` | `#18181b` |
| Border | `zinc-800` | `#27272a` |
| Hover border | `zinc-700` | `#3f3f46` |
| Teks utama | `zinc-100` | `#f4f4f5` |
| Teks sekunder | `zinc-400` | `#a1a1aa` |
| Teks redup | `zinc-500` | `#71717a` |
| Aman, terhubung, terkunci, CTA | `emerald-500`, `emerald-400` | `#10b981`, `#34d399` |
| Bahaya, sirine, terputus, kritis | `rose-600`, `rose-500`, `rose-400` | `#e11d48`, `#f43f5e`, `#fb7185` |
| Peringatan, menghubungkan, cukup, tes bunyi | `amber-500`, `amber-400` | `#f59e0b`, `#fbbf24` |
| Info, koneksi Supabase | `sky-500`, `sky-400` | `#0ea5e9`, `#38bdf8` |
| Mode simulasi | `indigo-600`, `indigo-400` | `#4f46e5`, `#818cf8` |

Tipografi: `Inter` 400, 500, 600, 700, 800 untuk UI. `JetBrains Mono` 500, 700 untuk jam, tanggal, ID perangkat, tegangan, persentase.

Ikon: Lucide (`lucide-react`, `lucide-react-native`). Tanpa emoji.

Aturan:
1. Variasi warna hanya memakai opasitas dari token di atas.
2. Gradien `teal` pada logo prototipe diganti `emerald-500` solid karena `teal` tidak ada di palet.
3. Teks di atas `emerald-500` memakai `zinc-950`. Teks di atas `rose-600` memakai `zinc-100`.
4. `zinc-500` hanya untuk label tambahan, bukan informasi penting.
5. Status selalu disertai teks, tidak hanya warna.
6. Banner darurat berdenyut dihentikan bila `prefers-reduced-motion` aktif.

Ambang baterai: di atas 50 persen `OPTIMAL` (emerald), 21 sampai 50 `CUKUP` (amber), 20 ke bawah `BATERAI LEMAH` (rose).

## 7. Non-MVP

1. Push notification saat aplikasi ditutup. Konsekuensi: pemilik hanya mendapat peringatan bila web atau aplikasi sedang terbuka.
2. GPS dan pelacakan lokasi.
3. Menghidupkan sirine dari jarak jauh.
4. Membuka atau mengunci silinder dari jarak jauh.
5. Antrean kejadian saat perangkat offline. Kejadian yang mulai dan selesai selama offline tidak tercatat.
6. Berbagi perangkat ke banyak akun.
7. OTA update firmware dan provisioning WiFi lewat aplikasi.
8. Hapus log, ekspor log, dan reset password lewat email.
9. iOS.

## 8. Keputusan Terbuka

| No | Keputusan | Nilai sementara di `TDD.md` |
|----|-----------|-----------------------------|
| 1 | Pin sirine atau buzzer (tidak ada di prototipe) | GPIO 26 |
| 2 | Pin dan rasio pembagi tegangan ADC baterai | GPIO 34, 100k dan 100k |
| 3 | Ambang getaran | 3 pulsa dalam 2 detik |
| 4 | Logika limit switch | `LOW` berarti terkunci |
| 5 | Konfirmasi email saat daftar | Nonaktif untuk demo |
| 6 | Lama standby baterai penuh | Wajib diukur, lihat `TDD.md` bagian 6 |
