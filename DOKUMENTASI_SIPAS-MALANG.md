# Dokumentasi SIPAS-Malang (Sistem Informasi Pemantauan Sampah Kota Malang)

## Daftar Isi

1. Pendahuluan
2. Gambaran Sistem
3. Data yang Digunakan
4. Fitur Sistem dan Tampilan Antarmuka
5. Panduan Penggunaan
6. Alur Kerja Data dan Aturan Validasi Otomatis
7. Rumus dan Contoh Perhitungan
8. Batasan dan Catatan Data
9. Rencana Pengembangan
- Daftar Pustaka

---

## 1. Pendahuluan

Dokumen ini menjelaskan **SIPAS-Malang**, sebuah aplikasi web analitis berbasis data terbuka untuk memantau tata kelola data persampahan Kota Malang. Sistem ini disusun sebagai tindak lanjut dari kajian *Tata Kelola Data Persampahan Kota Malang* pada proyek akhir mata kuliah **Teknologi Smart City**, Program Studi Teknologi Informasi, Fakultas Ilmu Komputer, Universitas Brawijaya, yang mengusulkan penguatan dimensi *Smart Environment* melalui dashboard pemantauan sampah berbasis data tervalidasi.

Kajian tersebut menemukan bahwa dataset timbulan sampah per kecamatan dan neraca pengelolaan sampah Kota Malang Tahun 2024 telah tersedia di sumber resmi Dinas Lingkungan Hidup (DLH), tetapi inventaris fasilitas belum terdistribusi per kecamatan, rincian operasional penimbangan *Waste Information System* (WIS) di TPA Supit Urang belum terbuka per kecamatan, dan perilaku pemilahan rumah tangga belum tersedia di sumber publik. SIPAS-Malang dibangun untuk menyatukan data resmi yang sudah ada, melakukan validasi otomatis terhadap konsistensi data, menjaga informasi yang belum tersedia agar tetap ditandai `NA` (tidak diubah menjadi nol), serta menghubungkan basis data Google Sheets dan Looker Studio ke dalam satu antarmuka web yang mudah diakses.

### 1.1 Tujuan

- Menyajikan data timbulan dan neraca pengelolaan sampah Kota Malang Tahun 2024 secara terstruktur dan mudah dibaca.
- Membandingkan timbulan sampah antarlima kecamatan secara adil (harian, tahunan, persentase kontribusi, dan intensitas per kapita).
- Memvisualisasikan lokasi geografis lima kecamatan dan TPA Supit Urang beserta perbandingan peran antara WIS operasional dan SIPAS-Malang.
- Menjalankan pemeriksaan otomatis enam aturan validasi tata kelola data, termasuk penjagaan aturan **`NA ≠ 0`**.
- Menyediakan sinkronisasi langsung dengan **Google Sheets (CSV)**, unggah berkas `.xlsx`/`.csv`, serta ekspor workbook 8 *sheet* untuk **Looker Studio** dan cetak laporan PDF.

### 1.2 Ruang Lingkup

Wilayah yang dicakup adalah lima kecamatan di Kota Malang, yaitu **Blimbing, Kedungkandang, Klojen, Lowokwaru, dan Sukun**, sebagai objek kajian komparatif. **TPA Supit Urang** yang berlokasi di Kelurahan Mulyorejo, Kecamatan Sukun, diperlakukan sebagai studi kasus fasilitas pemrosesan akhir tingkat kota yang melayani seluruh Kota Malang, bukan milik Kecamatan Sukun saja. Sistem ini berfungsi sebagai dashboard analitis dan evaluasi tata kelola data terbuka yang mendampingi—dan tidak menggantikan—*Waste Information System* (WIS) jembatan timbang operasional di TPA Supit Urang.

---

## 2. Gambaran Sistem

SIPAS-Malang berbentuk aplikasi web satu halaman (*Single Page Application*) yang responsif untuk peramban desktop maupun seluler. Seluruh kalkulasi KPI, validasi enam aturan, dan pengolahan spreadsheet dijalankan langsung di peramban pengguna dengan mekanisme sinkronisasi sumber data publik melalui Google Sheets CSV tanpa memerlukan server basis data terpusat.

| Komponen | Keterangan |
|---|---|
| Antarmuka | Aplikasi web *Single Page Application* (React 19, TypeScript, Vite 8, Tailwind CSS v4) dengan bilah navigasi samping pada desktop dan bilah atas pada layar kecil untuk 6 menu utama. |
| Data dasar | Dataset resmi DLH Kota Malang Tahun 2024 & BPS 2025 yang tertanam sebagai *baseline* bawaan: timbulan 5 kecamatan, neraca sampah, inventaris 148 fasilitas kota, profil TPA Supit Urang, 9 variabel data sekunder, dan matriks 5 pilar Smart City. |
| Sinkronisasi & masukan spreadsheet | Penarikan data langsung dari URL Google Sheets publik (`Publish to web → CSV`) dengan *cache-busting*, unggah berkas lokal `.xlsx` / `.csv` (SheetJS), serta editor terstandar untuk uji nilai `NA ≠ 0`. |
| Mesin validasi & KPI | Modul kalkulasi ulang 7 KPI resmi (anti-inkonsistensi kolom turunan) dan validator otomatis 6 aturan tata kelola data. |
| Visualisasi & peta | Grafik batang, grafik donat, dan grafik horizontal menggunakan **Recharts** serta peta interaktif 5 kecamatan + pin TPA Supit Urang menggunakan **Leaflet (OpenStreetMap)**. |
| Penyimpanan sesi & deploy | Perubahan dataset sementara disimpan di `localStorage` peramban dan dapat dikembalikan seketika ke data resmi DLH 2024; codebase siap deploy ke **Vercel** (`vercel.json`, *code-splitting* halaman). |

---

## 3. Data yang Digunakan

### 3.1 Timbulan Sampah per Kecamatan

Data bersumber langsung dari laporan resmi Dinas Lingkungan Hidup (DLH) Kota Malang, *Data Timbulan Sampah Tahun 2024* (terbit 26 Februari 2025) dan *BPS Kota Malang Dalam Angka 2025*. Angka harian merupakan perhitungan tahunan resmi DLH 2024 dibagi jumlah hari, bukan hasil penimbangan harian aktual per kecamatan di jembatan timbang TPA.

| Kecamatan | Penduduk (jiwa) | Ton/hari | Ton/tahun | Kontribusi (%) | Per kapita (kg/jiwa/hr) |
|---|---:|---:|---:|---:|---:|
| Blimbing | 182.851 | 153,04 | 55.859,17 | 20,93% | 0,84 |
| Kedungkandang | 209.375 | 164,01 | 59.862,31 | 22,43% | 0,78 |
| Klojen | 93.990 | 116,39 | 42.481,05 | 15,92% | 1,24 |
| Lowokwaru | 164.106 | 144,15 | 52.614,75 | 19,71% | 0,88 |
| Sukun | 196.860 | 153,71 | 56.102,57 | 21,02% | 0,78 |
| **Total Kota Malang** | **847.182** | **731,29\*** | **266.920,85** | **100,00%** | **0,86** |

*\*Catatan pembulatan DLH: penjumlahan angka harian lima kecamatan menghasilkan 731,30 ton/hari, sedangkan total resmi DLH tercatat 731,29 ton/hari (selisih pembulatan +0,01 ton/hari).*

### 3.2 Neraca Pengelolaan Sampah

Sumber: Dinas Lingkungan Hidup (DLH) Kota Malang, *Laporan Neraca Pengelolaan Sampah Kota Malang Tahun 2024*.

| Komponen Neraca | Volume (ton/tahun) | Persentase dari Timbulan |
|---|---:|---:|
| Timbulan sampah Kota Malang | 266.920,85 | 100,00% |
| Pengurangan sampah | 75.591,50 | 28,32% |
| Penanganan sampah | 188.723,24 | 70,70% |
| — Pengolahan menjadi bahan baku | 9.645,12 | 3,61% *(bagian dari penanganan)* |
| — Pemrosesan akhir (TPA Supit Urang) | 179.078,12 | 67,09% *(bagian dari penanganan)* |
| Total sampah terkelola | 264.314,74 | 99,02% |
| Belum terkelola *(selisih neraca)* | 2.606,11 | 0,98% |

### 3.3 Inventaris Fasilitas dan Profil TPA Supit Urang

Menurut neraca DLH 2024, fasilitas pengelolaan sampah tingkat kota berjumlah **148 unit**: pengepul atau lapak `59 unit`, Pusat Olah Organik (POO) `58 unit`, komposting skala kecil RT/RW `25 unit`, TPS3R lembaga masyarakat `5 unit`, dan Bank Sampah Induk `1 unit`. Data inventaris ini tercatat pada cakupan Kota Malang dan belum terdistribusi per kecamatan. Sementara itu, **TPA Supit Urang** (Jl. Rawisari, Kel. Mulyorejo, Kec. Sukun; koordinat `-7.9837, 112.5718`) beroperasi untuk seluruh Kota Malang dan telah dilengkapi jembatan timbang serta *Waste Information System* (WIS).

### 3.4 Status Ketersediaan Data (`NA ≠ 0`)

Audit terhadap **9 variabel data sekunder** membagi status ketersediaan menjadi **Tersedia (`A` = 5 variabel)**, **Parsial (`P` = 2 variabel)**, dan **Tidak Tersedia (`NA` = 2 variabel)**. Variabel berstatus `NA`—yaitu tonase masuk TPA Supit Urang per asal kecamatan (WIS) dan persentase rumah tangga memilah sampah—tidak diberi nilai nol agar tidak menimbulkan kesimpulan keliru pada grafik maupun perhitungan KPI.

---

## 4. Fitur Sistem dan Tampilan Antarmuka

Aplikasi web SIPAS-Malang menyediakan **6 menu utama** (ditambah lencana status validasi `6/6 Lolos` dan tombol unduh cepat *Template `.xlsx`* pada bilah atas):

| Menu & Rute URL | Fungsi Utama |
|---|---|
| **Dashboard Utama** (`/`) | Menampilkan 4 kartu KPI utama DLH 2024 (`731,29 ton/hari`, `28,32%`, `70,70%`, `99,02%`), peta interaktif Kota Malang (5 kecamatan + pin TPA Supit Urang), grafik perbandingan timbulan, komposisi neraca, dan ringkasan alur kerja. |
| **Perbandingan Kecamatan** (`/kecamatan`) | Grafik batang dengan pengalih metrik (*Ton/hari*, *Ton/tahun*, *Kontribusi %*, *Per Kapita*), tabel perbandingan yang dapat diurutkan, dan catatan metodologis pembulatan DLH. |
| **Neraca Sampah** (`/neraca`) | Grafik donat dan batang horizontal komposisi neraca DLH 2024 (menyoroti beban pemrosesan akhir `179.078,12 ton/tahun`), tabel rincian neraca, dan daftar 7 KPI beserta rumusnya. |
| **TPA Supit Urang & Fasilitas** (`/tpa`) | Peta geografis TPA Supit Urang, tabel perbandingan peran **WIS vs SIPAS-Malang**, roadmap integrasi WIS (`NA`), inventaris 148 fasilitas tingkat kota, tantangan RPJMD 2025–2029, dan risiko lingkungan. |
| **Ketersediaan & Validasi Data** (`/kualitas`) | Diagram alur kerja 5 tahap, laporan pemeriksaan otomatis 6 aturan (`Lolos` / `Peringatan` / `Galat`), tab **Sinkron Google Sheets (CSV)**, **Unggah File (`.xlsx`/`.csv`)**, **Editor Terstandar & Uji `NA ≠ 0`**, filter inventaris 9 variabel, dan matriks kesiapan 5 pilar Smart City. |
| **Laporan & Strategi** (`/laporan`) | Tombol ekspor *Workbook Google Sheets (`.xlsx`)*, *CSV Timbulan*, *CSV Neraca*, dan *Cetak / Simpan PDF*, ringkasan eksekutif siap cetak, matriks **SWOT & TOWS**, 4 program prioritas Pemkot Malang, 5 tahap implementasi, dan daftar pustaka. |

---

## 5. Panduan Penggunaan

### 5.1 Menjelajahi Dashboard, Peta Interaktif, dan Pengalih Metrik

1. Buka aplikasi web SIPAS-Malang pada peramban desktop atau seluler.
2. Pada menu **Dashboard Utama**, amati empat kartu KPI utama serta klik penanda kecamatan atau pin **TPA Supit Urang** pada peta interaktif untuk melihat detail timbulan dan cakupan layanan.
3. Buka menu **Perbandingan Kecamatan**, lalu pilih salah satu tombol pengalih metrik (*Ton/hari*, *Ton/tahun*, *Kontribusi %*, atau *Per Kapita*) untuk mengubah sudut pandang grafik batang, dan klik tajuk kolom tabel untuk mengurutkan data.

### 5.2 Menyinkronkan Data Langsung dari Google Sheets (CSV)

1. Siapkan spreadsheet menggunakan template resmi atau buka Google Sheets yang sudah terstandar.
2. Pada Google Sheets, klik **File → Bagikan (*Share*) → Publikasikan ke web (*Publish to web*)**.
3. Pilih tab **`timbulan_kecamatan`** (atau **`neraca_sampah`**), ubah format menjadi **Comma-separated values (.csv)**, lalu klik **Publikasikan** dan salin URL CSV yang muncul.
4. Di aplikasi SIPAS-Malang, buka menu **Ketersediaan & Validasi Data** → pilih tab **Sinkron Google Sheets (CSV)**.
5. Tempel URL CSV pada kolom tautan (tautan bawaan sudah terisi otomatis sebagai nilai *default*), pilih target tabel (*Timbulan 5 Kecamatan* atau *Neraca Sampah*), lalu klik **Tarik & Validasi Data**.
6. Sistem menarik data terbaru dengan *cache-busting*, menghitung ulang seluruh persentase KPI dari angka mentah (`penduduk_jiwa`, `timbulan_ton_hari`, `timbulan_ton_tahun`), dan langsung memperbarui seluruh grafik serta status 6 aturan validasi.

### 5.3 Mengunggah Berkas Templat Lokal (`.xlsx` / `.csv`)

1. Klik tombol **Template `.xlsx`** pada bilah atas (atau unduh dari menu **Laporan & Strategi**) untuk memperoleh berkas `SIPAS-Malang_Database_2024.xlsx` berisi 8 *sheet* terstandar.
2. Sunting data secara luring sesuai aturan validasi (sel kosong atau teks `NA` tetap dipertahankan sebagai `NA`).
3. Buka menu **Ketersediaan & Validasi Data** → pilih tab **Unggah File (`.xlsx` / `.csv`)** → pilih berkas dari komputer Anda. Sistem otomatis membaca tabel dan menjalankan pemeriksaan 6 aturan.

### 5.4 Menguji Editor Terstandar, Aturan `NA ≠ 0`, dan Mengembalikan Data Resmi

1. Buka menu **Ketersediaan & Validasi Data** → pilih tab **Editor Terstandar & Uji `NA ≠ 0`**.
2. Pilih kecamatan pada daftar tarik-turun, ubah nilai *Penduduk*, *Ton/hari*, atau *Ton/tahun*—atau ketik `NA` untuk menguji penjagaan `NA ≠ 0`—lalu tekan **Simpan Perubahan**.
3. Amati perubahan langsung pada grafik, KPI, dan kartu aturan **5. Penjagaan Nilai NA (`NA ≠ 0`)**.
4. Bila ingin kembali ke kondisi awal, tekan tombol **Reset ke Data Resmi DLH 2024** di pojok kanan atas panel pengumpulan data.

### 5.5 Mengekspor Basis Data dan Mencetak Laporan PDF

1. Buka menu **Laporan & Strategi**.
2. Gunakan bilah alat di bagian atas untuk mengunduh **Workbook Google Sheets (`.xlsx`)** (8 *sheet* siap impor ke Google Sheets & Looker Studio), **CSV Timbulan**, atau **CSV Neraca** (berkode UTF-8 BOM).
3. Tekan **Cetak / Simpan PDF** untuk mencetak atau menyimpan Ringkasan Eksekutif, Matriks SWOT–TOWS, dan 4 Program Prioritas menjadi berkas PDF yang rapi tanpa tombol navigasi.

---

## 6. Alur Kerja Data dan Aturan Validasi Otomatis

### 6.1 Alur Kerja Sistem Lima Tahap

SIPAS-Malang memproses data dalam lima tahap berurutan dari dokumen sumber resmi hingga menjadi informasi siap evaluasi:

1. **Tahap 1 — Sumber Data Resmi:** Mengumpulkan data DLH Kota Malang 2024, BPS 2025, RPJMD 2025–2029, Perda No. 7/2021, dan profil TPA Supit Urang.
2. **Tahap 2 — Pengumpulan & Validasi (6 Aturan):** Memeriksa tahun, kesesuaian satuan (`ton/hari ↔ ton/tahun`), cakupan wilayah, kelengkapan sumber, penjagaan `NA ≠ 0`, dan rekonsiliasi pembulatan.
3. **Tahap 3 — Basis Data Google Sheets (8 *Sheet*):** Menyatukan tabel pada skema seragam `.xlsx`/`.csv` yang kompatibel dengan Looker Studio dan sinkronisasi live CSV.
4. **Tahap 4 — Olah KPI & Visualisasi:** Menghitung ulang 7 KPI resmi beserta intensitas per kapita secara otomatis dan merender grafik Recharts serta peta Leaflet OpenStreetMap.
5. **Tahap 5 — Dashboard & Laporan Evaluasi:** Menyajikan 6 menu analitis dan ekspor laporan eksekutif SWOT–TOWS. Apabila izin akses operasional WIS dari DLH telah tersedia, data penimbangan aktual per kecamatan dapat dihubungkan langsung ke Tahap 2 sebagai pengembangan lanjutan.

### 6.2 Enam Aturan Validasi Otomatis dan Status Pemeriksaan

| Aturan Pemeriksaan | Kriteria yang Diperiksa Sistem |
|---|---|
| 1. Konsistensi Tahun Pelaporan | Tahun dasar valid (`2020–2035`) dan seragam pada seluruh baris kecamatan, neraca, serta inventaris fasilitas. |
| 2. Validasi Satuan (`ton/hari ↔ ton/tahun`) | Tidak ada nilai negatif; memeriksa rasio `ton/hari × 365 ≈ ton/tahun` (lolos bila selisih `< 1,5%`, peringatan bila `1,5%–10%`, galat bila `> 10%`). |
| 3. Validasi Cakupan Wilayah | Kelima kecamatan wajib lengkap dan terpisah dari label cakupan Tingkat Kota pada neraca serta 148 fasilitas. |
| 4. Sumber Resmi & Keterlacakan Data | Metadata sumber utama, tanggal pembaruan, serta sumber tiap baris kecamatan dan neraca terisi. |
| 5. Penjagaan Nilai `NA` (`NA ≠ 0`) | Menghitung dan melindungi seluruh variabel maupun sel numerik bernilai kosong/`NA` agar tidak pernah dikonversi menjadi nol. |
| 6. Rekonsiliasi & Catatan Pembulatan | Memeriksa penjumlahan 5 kecamatan terhadap total kota (selisih pembulatan DLH `+0,01 ton/hari`) dan kecocokan subtotal *Pengolahan + Pemrosesan Akhir = Penanganan*. |

| Status | Arti dan Tindak Lanjut |
|---|---|
| **Lolos** | Seluruh kriteria aturan terpenuhi; data aman digunakan untuk pelaporan dan analisis. |
| **Peringatan** | Data tetap ditampilkan, tetapi terdapat catatan yang perlu diperhatikan (misalnya sel `NA` aktif atau selisih pembulatan tahun kabisat `366` hari). |
| **Galat** | Ditemukan ketidaksesuaian struktural (tahun berbeda, nilai negatif, kecamatan kurang, atau selisih satuan `> 10%`) sehingga sumber spreadsheet perlu segera diperbaiki. |

---

## 7. Rumus dan Contoh Perhitungan

| Indikator | Rumus |
|---|---|
| Kontribusi timbulan kecamatan | `Timbulan tahunan kecamatan ÷ Total timbulan tahunan kota × 100%` |
| Intensitas per kapita | `(Timbulan ton/hari × 1.000) ÷ Jumlah penduduk (jiwa)` *(kg/jiwa/hari)* |
| Tingkat pengurangan sampah | `Pengurangan sampah ÷ Total timbulan tahunan × 100%` |
| Tingkat penanganan sampah | `Penanganan sampah ÷ Total timbulan tahunan × 100%` |
| Tingkat sampah terkelola | `Total sampah dikelola ÷ Total timbulan tahunan × 100%` |
| Proporsi pemrosesan akhir (TPA) | `Pemrosesan akhir ÷ Total timbulan tahunan × 100%` |
| Sampah belum terkelola | `Total timbulan tahunan − Total sampah dikelola` *(minimum 0)* |
| Rasio satuan harian–tahunan | `| (ton/hari × 365) − ton/tahun | ÷ (ton/hari × 365) × 100%` |

### 7.1 Contoh Perhitungan

- **Kontribusi Kecamatan Kedungkandang:** `59.862,31 ÷ 266.920,85 × 100% = 22,43%`.
- **Intensitas per kapita Kecamatan Klojen:** `(116,39 × 1.000) ÷ 93.990 = 1,24 kg/jiwa/hari` *(tertinggi di Kota Malang meskipun volume totalnya terendah)*.
- **Tingkat sampah terkelola Kota Malang:** `264.314,74 ÷ 266.920,85 × 100% = 99,02%`.
- **Proporsi pemrosesan akhir di TPA Supit Urang:** `179.078,12 ÷ 266.920,85 × 100% = 67,09%`.

---

## 8. Batasan dan Catatan Data

- Dataset utama merupakan laporan resmi tahunan DLH Kota Malang Tahun 2024; sistem tidak menampilkan pemantauan sensor *real-time*.
- Angka timbulan Kecamatan Sukun (`153,71 ton/hari`) tidak boleh dibaca sebagai tonase sampah yang masuk ke TPA Supit Urang, karena TPA melayani seluruh wilayah Kota Malang.
- SIPAS-Malang tidak menggantikan *Waste Information System* (WIS) operasional pada jembatan timbang TPA Supit Urang.
- Matriks kesiapan lima pilar Smart City merupakan pemetaan awal ketersediaan bukti sekunder publik, bukan pemeringkatan kinerja antar-kecamatan.
- Informasi yang belum tersedia di sumber publik (seperti tonase masuk TPA per kecamatan dan perilaku pemilahan rumah tangga) wajib ditulis `NA` dan tidak pernah dihitung sebagai nol.
- Pada sinkronisasi Google Sheets, perubahan pada kolom rumus turunan di spreadsheet akan diabaikan oleh sistem karena KPI selalu dihitung ulang langsung dari data mentah guna mencegah inkonsistensi.
- Perubahan data uji melalui tab unggah berkas atau editor manual tersimpan sementara di `localStorage` peramban pengguna dan tidak mengubah file sumber di repositori.

---

## 9. Rencana Pengembangan

1. Mengintegrasikan data penimbangan aktual jembatan timbang **WIS TPA Supit Urang** per asal kecamatan apabila izin dan akses operasional dari DLH Kota Malang telah tersedia.
2. Melaksanakan survei primer perilaku pemilahan sampah rumah tangga di lima kecamatan untuk mengisi variabel Pilar *Culture* yang masih berstatus `NA`.
3. Menambahkan pemantauan indikator kualitas lingkungan sekitar TPA Supit Urang (air lindi, udara, gas metana, dan suhu timbunan) untuk deteksi dini risiko lingkungan dan kebakaran.
4. Menyediakan portal pelaporan digital terstandar dari tingkat kelurahan/kecamatan dan 148 fasilitas pengolahan hingga DLH dalam satu basis data bersama.
5. Mengoptimalkan konektor laporan publik **Looker Studio** yang terhubung langsung ke workbook Google Sheets 8 *sheet* SIPAS-Malang.

---

## Daftar Pustaka

- Badan Pusat Statistik Kota Malang. 2025. *Kota Malang Dalam Angka 2025*. Malang: BPS Kota Malang.
- Dinas Lingkungan Hidup Kota Malang. 2025. *Data Timbulan Sampah Tahun 2024* (terbit 26 Februari 2025). Pemerintah Kota Malang.
- Dinas Lingkungan Hidup Kota Malang. 2025. *Laporan Neraca Pengelolaan Sampah Kota Malang Tahun 2024*. Pemerintah Kota Malang.
- Kementerian Komunikasi dan Informatika Republik Indonesia. 2020. *Panduan Penyusunan Masterplan Smart City*. Jakarta: Kementerian Kominfo.
- Pemerintah Kota Malang. 2021. *Peraturan Daerah Kota Malang Nomor 7 Tahun 2021 tentang Pengelolaan Sampah*.
- Pemerintah Kota Malang. 2025. *Peraturan Daerah Kota Malang Nomor 3 Tahun 2025 tentang RPJMD Kota Malang Tahun 2025–2029*.
