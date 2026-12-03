# Review Kebutuhan Perangkat Lunak

Objek review: [01-srs.md](01-srs.md) versi 1.1 (REST API Peminjaman Buku Perpustakaan).

| Atribut | Isi |
|---|---|
| Tanggal review | 2026-11-28 |
| Reviewer | Kandidat (developer) dan kepala perpustakaan (fiktif, mewakili klien) |
| Metode | Inspeksi dokumen terhadap checklist dan kriteria kualitas. Hasil dibahas dalam rapat singkat (lihat [notulen rapat 1](05-komunikasi-proyek.md)). |
| Hasil akhir | Lulus review setelah 3 temuan diperbaiki (SRS naik dari v1.0 ke v1.1) |

---

## 1. Kriteria kualitas kebutuhan

Kriteria berasal dari ISO/IEC/IEEE 29148 (karakteristik kebutuhan yang baik) dan IEEE 830 (atribut SRS yang baik).

| No | Kriteria | Definisi | Pertanyaan review |
|---|---|---|---|
| K1 | Lengkap | Kebutuhan memuat semua informasi untuk membangun dan menguji. | Apakah input, proses, output, dan error semua terisi? |
| K2 | Benar | Kebutuhan mencerminkan keperluan pemangku kepentingan. | Apakah klien setuju isinya? |
| K3 | Tidak ambigu | Hanya ada satu tafsiran. | Apakah dua developer akan membangun hal yang sama? |
| K4 | Konsisten | Tidak bertentangan dengan kebutuhan lain. | Apakah ada FR, BR, atau NFR yang saling bertabrakan? |
| K5 | Dapat diverifikasi/diuji | Ada cara objektif untuk membuktikan terpenuhi. | Apakah ada UAT atau kriteria terukur? |
| K6 | Dapat dilacak | Punya ID unik dan terhubung ke kode dan uji. | Apakah ada di matriks keterlacakan? |
| K7 | Layak | Dapat dibangun dengan stack, waktu, dan sumber daya yang ada. | Apakah dapat selesai 28-30 November 2026 oleh satu developer? |
| K8 | Prioritas jelas | Tingkat kepentingan tertulis. | Apakah ada kolom prioritas? |

Skala hasil: **OK** (memenuhi), **Perbaiki** (ada temuan, lihat bagian 4), **Gagal**.

---

## 2. Checklist kelengkapan dokumen SRS

| No | Bagian yang diperiksa | Ada? | Lokasi di SRS | Catatan |
|---|---|---|---|---|
| 1 | Tujuan | [x] | 1.1 | |
| 2 | Ruang lingkup (termasuk yang tidak dikerjakan) | [x] | 1.2 | Denda dan reservasi dinyatakan di luar lingkup |
| 3 | Definisi dan singkatan | [x] | 1.3 | |
| 4 | Referensi | [x] | 1.4 | |
| 5 | Template dan standar disebut, adaptasi dijelaskan | [x] | 1.5 | |
| 6 | Perspektif produk | [x] | 2.1 | |
| 7 | Fungsi produk | [x] | 2.2 | |
| 8 | Karakteristik pengguna | [x] | 2.3 | ADMIN dan MEMBER |
| 9 | Batasan | [x] | 2.4 | |
| 10 | Asumsi dan ketergantungan | [x] | 2.5 | |
| 11 | Kebutuhan fungsional dengan ID unik | [x] | 3 | FR-01..FR-10 |
| 12 | Aturan bisnis | [x] | 3 | BR-01..BR-05 |
| 13 | Kebutuhan non-fungsional terukur | [x] | 4 | NFR-01..NFR-05 |
| 14 | Antarmuka eksternal (API, DB) | [x] | 5 | |
| 15 | Format error | [x] | 5.2 | Ditambah setelah temuan F-05 |
| 16 | Prioritas tiap kebutuhan | [x] | 3 | |
| 17 | Matriks keterlacakan | [x] | 6 | |
| 18 | Riwayat versi dan status dokumen | [x] | Judul | |

Hasil: 18 dari 18 bagian ada pada versi 1.1. Pada versi 1.0 bagian 15 belum ada.

---

## 3. Review per kebutuhan

Tanda: OK = memenuhi, P = perbaiki (lihat temuan). Kolom K1..K8 sesuai bagian 1. Hasil memakai kondisi **setelah perbaikan** pada v1.1. Kolom temuan menyebut kondisi **sebelum** perbaikan bila ada.

| ID | K1 | K2 | K3 | K4 | K5 | K6 | K7 | K8 | Hasil | Temuan |
|---|---|---|---|---|---|---|---|---|---|---|
| FR-01 | OK | OK | OK | OK | OK | OK | OK | OK | Lulus | F-03: role dari body bisa dipakai membuat ADMIN. Diperbaiki. |
| FR-02 | OK | OK | OK | OK | OK | OK | OK | OK | Lulus | Pesan 401 sengaja sama untuk email salah dan password salah. |
| FR-03 | OK | OK | OK | OK | OK | OK | OK | OK | Lulus | F-01: "cari judul" ambigu. Diperbaiki. |
| FR-04 | OK | OK | OK | OK | OK | OK | OK | OK | Lulus | Tidak ada. |
| FR-05 | OK | OK | OK | OK | OK | OK | OK | OK | Lulus | Tidak ada. |
| FR-06 | OK | OK | OK | OK | OK | OK | OK | OK | Lulus | F-02: aturan hapus buku yang dipinjam belum ada. Diperbaiki. |
| FR-07 | OK | OK | OK | OK | OK | OK | OK | OK | Lulus | Tidak ada. Urutan cek diatur dalam BR-04. |
| FR-08 | OK | OK | OK | OK | OK | OK | OK | OK | Lulus | Tidak ada. |
| FR-09 | OK | OK | OK | OK | OK | OK | OK | OK | Lulus | Tidak ada. |
| FR-10 | OK | OK | OK | OK | OK | OK | OK | OK | Lulus | Berasal dari [CR-01](05-komunikasi-proyek.md). Periode laporan = semua waktu (dicatat di FR-10). |
| BR-01 | OK | OK | OK | OK | OK | OK | OK | OK | Lulus | "Pinjaman aktif" didefinisikan di 1.3. |
| BR-02 | OK | OK | OK | OK | OK | OK | OK | OK | Lulus | Tidak ada. |
| BR-03 | OK | OK | OK | OK | OK | OK | OK | OK | Lulus | Tidak ada. |
| BR-04 | OK | OK | OK | OK | OK | OK | OK | OK | Lulus | Diuji lewat UAT-20 (dua peminjam, satu stok). |
| BR-05 | OK | OK | OK | OK | OK | OK | OK | OK | Lulus | Tidak ada denda. Disetujui klien. |
| NFR-01 | OK | OK | OK | OK | OK | OK | OK | OK | Lulus | Kriteria terukur ditambah (klaim `exp`). |
| NFR-02 | OK | OK | OK | OK | OK | OK | OK | OK | Lulus | Tidak ada. |
| NFR-03 | OK | OK | OK | OK | OK | OK | OK | OK | Lulus | Nilai ambang waktu tidak ditetapkan. Kriteria berupa rencana memakai index dan waktu lebih rendah. Disetujui klien. |
| NFR-04 | OK | OK | OK | OK | OK | OK | OK | OK | Lulus | Tidak ada. |
| NFR-05 | OK | OK | OK | OK | OK | OK | OK | OK | Lulus | Tidak ada. |

---

## 4. Daftar temuan dan tindak lanjut

| ID | Kebutuhan | Temuan | Kriteria | Tingkat | Tindak lanjut | Status |
|---|---|---|---|---|---|---|
| F-01 | FR-03 | Kalimat v1.0 "pengguna dapat mencari judul buku" ambigu. Tidak jelas apakah judul harus sama persis, huruf besar-kecil diperhatikan, atau cukup mengandung kata. | K3, K5 | Sedang | Diklarifikasi: pencarian **case-insensitive** dan **contains**. Contoh uji ditambah: `q=bumi` menemukan "Bumi Manusia". | Selesai (v1.1) |
| F-02 | FR-06 | v1.0 tidak mengatur penghapusan buku yang sedang dipinjam. Hapus bisa merusak data pinjaman atau gagal dengan error database. | K1, K4 | Tinggi | Aturan ditambah: hapus ditolak **409** jika masih ada pinjaman aktif. Skenario UAT-15 dibuat. | Selesai (v1.1) |
| F-03 | FR-01 | v1.0 menerima field `role` dari body. Pendaftar bisa menjadikan dirinya ADMIN. | K2, K1 | Tinggi (keamanan) | Diperbaiki: register **selalu MEMBER**. Field `role` di body diabaikan. ADMIN hanya dari seed. Skenario UAT-03 menguji ini. | Selesai (v1.1) |
| F-04 | FR-10 | Periode laporan buku populer tidak disebut. | K3 | Rendah | Ditetapkan: hitung semua waktu. Periode per bulan dicatat sebagai pengembangan lanjutan. | Selesai (v1.1) |
| F-05 | Bagian 5 | Format error belum seragam di dokumen. | K1, K4 | Rendah | Bagian 5.2 ditambah dengan format `{ "message": "..." }` dan tabel kode. | Selesai (v1.1) |
| F-06 | FR-07 | Admin tidak boleh meminjam, tetapi belum tertulis di tabel pengguna. | K3 | Rendah | Catatan ditambah di SRS 2.3. | Selesai (v1.1) |
| F-07 | NFR-03 | Ambang waktu pencarian (misal < 50 ms) tidak ditetapkan. | K5 | Rendah | Ditunda. Waktu bergantung pada mesin, jadi kriteria dibuat relatif (dengan index lebih cepat daripada tanpa index). Hasil sudah diukur: lihat [06-akses-basis-data.md](06-akses-basis-data.md), bagian "Index dan kinerja". | Diterima apa adanya |

Ringkasan: 7 temuan, 6 diperbaiki, 1 diterima dengan alasan tertulis. Tidak ada temuan terbuka.

Tiga temuan yang dibahas dalam demo: F-01 (ambigu), F-02 (aturan hilang), F-03 (celah keamanan).

---

## 5. Pengesahan review

| Peran | Nama | Tanda tangan | Tanggal |
|---|---|---|---|
| Reviewer 1 (developer) | Kandidat | ______________ | 2026-11-28 |
| Reviewer 2 (kepala perpustakaan, klien) | (fiktif) | simulasi, tanpa tanda tangan | 2026-11-28 |
