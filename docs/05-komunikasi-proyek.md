# Manajemen Komunikasi Proyek

Unit M.702090.007.01. Proyek: REST API Peminjaman Buku Perpustakaan.

Catatan: proyek ini fiktif dan berskala kecil. Tokoh dan percakapan disusun untuk menunjukkan proses komunikasi proyek. Tanggal dan isi rapat bersifat contoh.

| Atribut | Isi |
|---|---|
| Durasi proyek | 2026-11-28 sampai 2026-11-30 (3 hari) |
| Sponsor/klien | Kepala perpustakaan |
| Developer | Kandidat |
| Dokumen terkait | [01-srs.md](01-srs.md), [04-validasi-uat.md](04-validasi-uat.md) |

Jadwal proyek:

| Tanggal | Kegiatan | Keluaran |
|---|---|---|
| 2026-11-28 (Sabtu) | Rapat 1 (kickoff), SRS, rapat 2 (review SRS, CR-01), review kebutuhan, rancangan | SRS v1.1, review selesai |
| 2026-11-29 (Minggu) | Pembangunan, review prototipe Swagger, UAT awal | FR-01..FR-10 berjalan |
| 2026-11-30 (Senin) | UAT akhir, perbaikan, serah terima | Laporan UAT, penyerahan |

---

## 1. Masukan perencanaan (KUK 1.1)

| Masukan | Isi untuk proyek ini |
|---|---|
| Rencana manajemen proyek | Jadwal 3 hari di atas. Lingkup = [SRS](01-srs.md) bagian 1.2. |
| Daftar stakeholder | Bagian 3 dokumen ini. |
| Struktur budaya dan organisasi | Organisasi kecil dan informal. Keputusan diambil kepala perpustakaan. |
| Distribusi fasilitas dan sumber daya | Petugas dan developer berada di lokasi berbeda. Rapat lewat video, pesan, dan tatap muka singkat. |
| Infrastruktur | Laptop developer, Docker, repositori Git, aplikasi pesan, email. |
| SDM yang ada | 1 developer, 1 kepala, 1 petugas, 1 perwakilan anggota (paruh waktu). |
| Kondisi pasar | Tidak relevan. Proyek internal. |
| Toleransi risiko stakeholder | Kepala: rendah untuk kehilangan data stok, menengah untuk fitur tambahan. Petugas: rendah untuk salah stok. |
| Iklim politik | Netral. Tidak ada konflik kepentingan. |
| Jalur komunikasi organisasi | Developer ke kepala (keputusan), developer ke petugas (kebutuhan teknis harian), kepala ke petugas (instruksi). |
| Database dan PMIS | Repositori Git dan papan tugas sederhana (daftar di berkas). Dokumen `docs/` sebagai basis pengetahuan. |

---

## 2. Analisis kebutuhan komunikasi (KUK 1.2)

Jumlah jalur komunikasi: n(n-1)/2 dengan n = 4 pihak, hasilnya 6 jalur. Proyek kecil, jadi semua jalur memakai media ringan.

| Pihak | Informasi yang dibutuhkan | Tingkat detail | Kapan dibutuhkan |
|---|---|---|---|
| Kepala perpustakaan | Kemajuan, risiko, keputusan lingkup dan perubahan | Ringkas, tingkat fitur | Tiap akhir hari dan saat ada perubahan |
| Petugas | Cara kerja fitur kelola buku dan laporan, jadwal UAT | Menengah, tingkat alur kerja | Sebelum review prototipe dan UAT |
| Perwakilan anggota | Cara daftar, cari, pinjam, kembali | Ringkas, tingkat alur kerja | Saat review prototipe |
| Developer | Kebutuhan rinci, umpan balik, persetujuan | Rinci | Sepanjang proyek |

Teknologi komunikasi: aplikasi pesan (cepat, tidak formal), email (resmi, dapat ditelusuri), video call (rapat jarak jauh), Swagger UI (demo), repositori Git (dokumen dan kode).

---

## 3. Stakeholder register

| ID | Nama/peran | Peran proyek | Kepentingan | Pengaruh | Harapan | Strategi |
|---|---|---|---|---|---|---|
| SH-01 | Kepala perpustakaan (fiktif) | Sponsor dan klien | Tinggi | Tinggi | Sistem selesai tepat waktu, data stok akurat, laporan untuk pengadaan | Kelola erat: laporan harian, persetujuan perubahan |
| SH-02 | Petugas perpustakaan (fiktif) | Pengguna ADMIN | Tinggi | Sedang | Mengelola buku mudah, stok tidak salah | Libatkan: wawancara, review prototipe, UAT |
| SH-03 | Perwakilan anggota (fiktif) | Pengguna akhir MEMBER | Sedang | Rendah | Pinjam dan kembali tanpa antre | Jaga informasi: review prototipe |
| SH-04 | Kandidat | Developer dan manajer proyek | Tinggi | Tinggi | Produk lulus UAT, dokumentasi lengkap | Pelaksana |

---

## 4. Communications management plan

| No | Informasi | Pengirim | Penerima | Metode | Frekuensi | Media |
|---|---|---|---|---|---|---|
| C-01 | Laporan kinerja (kemajuan, risiko, isu) | Developer | Kepala | Push | Harian (akhir hari) | Email |
| C-02 | Rapat kebutuhan dan review | Developer | Kepala, petugas, anggota | Interaktif | 2 kali (28 Nov) | Video call atau tatap muka |
| C-03 | Notulen rapat | Developer | Semua peserta | Push | Maksimal 1 jam setelah rapat | Email |
| C-04 | Dokumen SRS, arsitektur, UAT | Developer | Kepala, petugas | Pull | Setiap versi baru | Repositori Git (`docs/`) |
| C-05 | Demo API dan prototipe | Developer | Petugas, anggota | Interaktif | 29 Nov | Swagger UI `/docs` |
| C-06 | Pertanyaan harian dan klarifikasi | Developer dan petugas | Satu sama lain | Interaktif | Sesuai kebutuhan | Aplikasi pesan |
| C-07 | Permintaan perubahan | Pemangku kepentingan mana pun | Developer, lalu kepala | Push, lalu keputusan interaktif | Saat muncul | Formulir CR (bagian 9), email |
| C-08 | Hasil UAT dan serah terima | Developer | Kepala, petugas | Push dan interaktif | 30 Nov | Dokumen UAT, rapat singkat |
| C-09 | Eskalasi isu yang menghalangi | Developer | Kepala | Push | Segera, maksimal 2 jam | Pesan, lalu email |

Aturan:
- Keputusan lingkup, jadwal, dan perubahan hanya sah jika disetujui kepala secara tertulis (email atau notulen).
- Informasi sensitif (password, kunci JWT, `.env`) tidak dikirim lewat pesan atau email. Hanya `.env.example` yang dibagikan.
- Bahasa: Indonesia. Istilah teknis diberi penjelasan singkat untuk anggota dan petugas.

---

## 5. Model dan metode komunikasi (KUK 1.2, 2.2)

### 5.1 Model komunikasi

Model sederhana pengirim-penerima: pengirim menyusun pesan, memilih media, penerima menerima dan memberi umpan balik. Hambatan (noise) yang diantisipasi:

| Hambatan | Contoh | Penanganan |
|---|---|---|
| Istilah teknis | Petugas tidak paham "409" | Pesan error dibuat jelas. Penjelasan lisan saat demo. |
| Salah tafsir | "Cari judul" dianggap harus sama persis | Konfirmasi tertulis di notulen dan SRS (F-01) |
| Jarak | Petugas tidak di lokasi developer | Video call dan Swagger UI |

Umpan balik dikonfirmasi lewat balasan email ("Setuju", "Perlu revisi: ...") atau tanda tangan notulen.

### 5.2 Metode komunikasi

| Metode | Arti | Dipakai pada |
|---|---|---|
| Push | Pengirim mengirim ke penerima, tanpa menunggu diminta | Laporan harian, notulen, hasil UAT |
| Pull | Penerima mengambil sendiri dari tempat penyimpanan | SRS dan dokumen di repositori `docs/` |
| Interaktif | Dua arah dan langsung | Rapat, demo Swagger, pesan harian |

---

## 6. Notulen rapat (KUK 1.2)

### Notulen Rapat 1: Kickoff dan kebutuhan

| Atribut | Isi |
|---|---|
| Tanggal | 2026-11-28, 09.00-09.45 |
| Peserta | Kepala perpustakaan, petugas, perwakilan anggota, developer |
| Notulis | Developer |
| Agenda | Tujuan sistem, kebutuhan, aturan peminjaman, jadwal |

Pembahasan dan keputusan:

| No | Pokok bahasan | Keputusan |
|---|---|---|
| 1 | Tujuan | Anggota pinjam dan kembali mandiri, petugas kelola katalog. Hanya API dulu, tanpa tampilan. |
| 2 | Aturan pinjam | Maksimal 3 buku aktif, lama 7 hari, tidak ada denda (BR-01, BR-02, BR-05). |
| 3 | Pendaftaran | Anggota daftar sendiri. Petugas hanya dari data awal (seed). |
| 4 | Stok | Stok harus akurat meski dua orang pinjam bersamaan. Dipenuhi dengan transaksi database (BR-04). |
| 5 | Hapus buku | Buku yang sedang dipinjam tidak boleh dihapus (hasil review F-02). |
| 6 | Jadwal | Review prototipe 29 Nov, UAT akhir dan serah terima 30 Nov. |

Tindak lanjut:

| No | Tindakan | Penanggung jawab | Tenggat |
|---|---|---|---|
| T-01 | Menulis SRS v1.0 dan review | Developer | 2026-11-28 |
| T-02 | Menyiapkan Swagger UI untuk demo | Developer | 2026-11-29 |
| T-03 | Menyiapkan 5 contoh judul buku untuk data uji | Petugas | 2026-11-29 |

### Notulen Rapat 2: Review SRS dan perubahan

| Atribut | Isi |
|---|---|
| Tanggal | 2026-11-28, 15.00-15.40 |
| Peserta | Kepala perpustakaan, petugas, perwakilan anggota, developer |
| Notulis | Developer |
| Agenda | Review SRS v1.0, usulan perubahan |

Pembahasan dan keputusan:

| No | Pokok bahasan | Keputusan |
|---|---|---|
| 1 | Hasil review SRS v1.0 (F-01, F-02, F-03) | Tiga temuan diterima dan diperbaiki ke v1.1. |
| 2 | Alur anggota dan petugas pada SRS | Diterima. Review lewat prototipe Swagger dijadwalkan 29 Nov. |
| 3 | Usulan kepala: laporan buku paling sering dipinjam untuk pengadaan | Diajukan sebagai CR-01. Disetujui (lihat bagian 9). |
| 4 | Dampak CR-01 pada jadwal | Tambahan 1 endpoint, estimasi 2 jam. Jadwal 30 Nov tidak bergeser. |

Tindak lanjut:

| No | Tindakan | Penanggung jawab | Tenggat |
|---|---|---|---|
| T-04 | Menambah FR-10 ke SRS (v1.1), membuat endpoint dan UAT-25, UAT-26 | Developer | 2026-11-30 |
| T-05 | Hadir pada review prototipe | Petugas, anggota | 2026-11-29 |
| T-06 | Hadir pada UAT akhir | Petugas, kepala | 2026-11-30 |

---

## 7. Laporan kinerja mingguan (KUK 2.1, 2.2)

Proyek berjalan 3 hari, jadi periode laporan memakai satu minggu kalender yang mencakup seluruh proyek. Laporan harian dikirim lewat email (C-01) dengan format yang sama.

**Laporan kinerja: minggu 2026-11-28 sampai 2026-11-30**

| Bagian | Isi |
|---|---|
| Periode | 2026-11-28 sampai 2026-11-30 |
| Status umum | Hijau (sesuai jadwal) |
| Rencana vs realisasi | Lihat tabel di bawah |
| Risiko aktif | R-01 stok salah saat pinjam bersamaan (ditangani: transaksi). R-02 waktu terbatas (ditangani: lingkup dikunci, CR dinilai dampaknya) |
| Isu terbuka | Lihat issue log (bagian 8) |
| Permintaan perubahan | CR-01 disetujui |
| Rencana berikutnya | Serah terima dan penutupan proyek |

| Paket kerja | Rencana | Realisasi | Status |
|---|---|---|---|
| SRS dan review | 28 Nov | 28 Nov | Selesai |
| Rancangan arsitektur dan ERD | 28 Nov | 28 Nov | Selesai |
| FR-01..FR-09 | 28-29 Nov | 28 Nov | Selesai |
| FR-10 (CR-01) | 30 Nov | 28 Nov | Selesai, lebih cepat dari rencana |
| UAT dan serah terima | 30 Nov | 28 Nov | UAT selesai (simulasi, 30 lulus, 0 gagal). Serah terima saat pengiriman portofolio. |

Data kinerja (work performance data) yang dikumpulkan: jumlah FR selesai, jumlah UAT lulus dari 30, jumlah isu terbuka. Nilai diisi saat laporan dikirim.

---

## 8. Issue log (KUK 3.1)

| ID | Tanggal | Isu | Dampak | Pemilik | Tindakan | Status |
|---|---|---|---|---|---|---|
| I-01 | 2026-11-28 | Istilah "cari judul" ambigu (F-01) | Hasil pencarian bisa tidak sesuai harapan | Developer | Diklarifikasi: contains dan case-insensitive | Selesai |
| I-02 | 2026-11-28 | Hapus buku saat dipinjam belum diatur (F-02) | Data pinjaman rusak | Developer | Tolak 409 | Selesai |
| I-03 | 2026-11-28 | Register menerima role dari body (F-03) | Pendaftar jadi ADMIN | Developer | Role dikunci MEMBER | Selesai |
| I-04 | 2026-11-29 | Pesan error stok habis kurang jelas (U-01, dari review prototipe) | Anggota bingung | Developer | Perjelas pesan | Terbuka sampai 30 Nov |
| I-05 | 2026-11-29 | Petugas belum menyiapkan daftar judul untuk data uji | UAT-07 tertunda | Petugas | Developer memakai data contoh sampai daftar tiba | Terbuka |

---

## 9. Permintaan perubahan

### CR-01: Laporan buku populer (FR-10)

| Atribut | Isi |
|---|---|
| ID | CR-01 |
| Tanggal | 2026-11-28 |
| Pengusul | Kepala perpustakaan |
| Deskripsi | Tambah endpoint `GET /reports/popular-books` untuk ADMIN: 10 buku paling sering dipinjam. |
| Alasan | Dasar keputusan pengadaan buku. |
| Dampak lingkup | +1 FR (FR-10), +2 UAT (UAT-25, UAT-26), perubahan SRS bagian 3 dan 6 |
| Dampak jadwal | +2 jam. Tidak menggeser tenggat 30 Nov. |
| Dampak biaya | Tidak ada (proyek internal). |
| Dampak risiko | Rendah. Query hanya membaca (`$queryRaw`) dan tidak mengubah data. |
| Alternatif | Tunda ke tahap berikut. Ditolak kepala karena dibutuhkan sebelum pengadaan. |
| Keputusan | Disetujui oleh kepala perpustakaan pada Rapat 2 (2026-11-28). |
| Tindak lanjut | SRS naik ke v1.1. Endpoint dan uji ditambah. |

Tanda tangan persetujuan: tidak ada, karena kepala perpustakaan adalah tokoh fiktif (simulasi).

Alur permintaan perubahan: pengusul mengirim CR, developer menilai dampak (lingkup, jadwal, risiko), kepala memutuskan, developer memperbarui SRS, UAT, dan jadwal, lalu menginformasikan semua pihak lewat notulen atau email.

---

## 10. Pengendalian komunikasi (KUK 3.1, 3.2)

### 10.1 Masukan pengendalian (KUK 3.1)

| Masukan | Sumber di proyek ini |
|---|---|
| Rencana manajemen proyek | Jadwal dan lingkup (bagian awal dokumen, SRS 1.2) |
| Komunikasi proyek | Notulen (bagian 6), email harian, pesan |
| Issue log | Bagian 8 |
| Data kinerja pekerjaan | Jumlah FR selesai, UAT lulus, isu terbuka (bagian 7) |
| SOP perusahaan | Aturan sederhana: keputusan tertulis, dokumen versi di Git |
| Media komunikasi yang dibolehkan | Email, aplikasi pesan, video call, Swagger UI, Git. Tidak untuk rahasia. |
| Kebijakan dan persyaratan keamanan | Rahasia hanya di `.env` (di `.gitignore`). Tidak dikirim lewat pesan atau email. |

### 10.2 Alat dan teknik (KUK 3.2)

| Alat | Pemakaian | Keluaran |
|---|---|---|
| Sistem manajemen informasi | Repositori Git menyimpan dokumen dan kode dengan riwayat versi. Issue log di dokumen ini. | Satu sumber kebenaran, dapat ditelusuri |
| Pertimbangan ahli (expert judgment) | Kepala menilai dampak CR. Developer menilai dampak teknis. | Keputusan CR |
| Hasil rapat | Notulen dan tindak lanjut dipantau sampai selesai | Informasi kinerja dan daftar tindakan |

### 10.3 Keluaran pengendalian

| Keluaran | Isi |
|---|---|
| Informasi kinerja pekerjaan | Laporan kinerja (bagian 7), status isu (bagian 8) |
| Permintaan perubahan | CR-01 (bagian 9) |

### 10.4 Cara mengendalikan

1. Developer memeriksa tiap akhir hari: apakah pesan dan email sudah dijawab, apakah tindak lanjut notulen selesai, apakah isu baru perlu dicatat.
2. Isu yang menghalangi dieskalasi ke kepala dalam 2 jam (C-09).
3. Perubahan hanya lewat CR. Perubahan tanpa CR ditolak.
4. Jika rencana komunikasi tidak efektif (misal pesan tidak dibalas), developer mengganti media (pesan ke video call) dan mencatat perubahan di bagian 4.
5. Saat serah terima, developer memeriksa semua isu dan CR sudah berstatus selesai atau diterima, lalu menutup proyek dengan notulen penutup.
