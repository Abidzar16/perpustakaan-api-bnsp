# Spesifikasi Kebutuhan Perangkat Lunak (SRS)

REST API Peminjaman Buku Perpustakaan

| Atribut | Nilai |
|---|---|
| Versi | 1.1 |
| Tanggal | 2026-11-28 |
| Penulis | Kandidat (developer) |
| Status | Sudah direview ([03-review-kebutuhan.md](03-review-kebutuhan.md)) |

## Daftar isi

1. Pendahuluan
2. Deskripsi umum
3. Kebutuhan fungsional
4. Kebutuhan non-fungsional
5. Kebutuhan antarmuka
6. Matriks keterlacakan

---

## 1. Pendahuluan

### 1.1 Tujuan

Dokumen ini menetapkan kebutuhan fungsional dan non-fungsional REST API Peminjaman Buku Perpustakaan. Pembaca dokumen: developer, kepala perpustakaan, petugas, dan asesor.

### 1.2 Ruang lingkup

Sistem bernama **API Perpustakaan**. Sistem hanya berupa API (tanpa antarmuka web). Demo dan prototipe memakai Swagger UI di `/docs`.

Sistem melakukan:
- Pendaftaran dan login pengguna.
- Pengelolaan data buku oleh ADMIN.
- Peminjaman dan pengembalian buku oleh MEMBER.
- Laporan buku paling sering dipinjam untuk ADMIN.

Sistem tidak melakukan:
- Denda keterlambatan (BR-05).
- Reservasi buku, notifikasi, pembayaran, dan antarmuka web.
- Pengelolaan akun oleh ADMIN (ubah role, hapus pengguna).

### 1.3 Definisi dan singkatan

| Istilah | Arti |
|---|---|
| API | Application Programming Interface |
| REST | Gaya API berbasis HTTP dan sumber daya |
| JWT | JSON Web Token, token masuk yang ditandatangani |
| ADMIN | Petugas perpustakaan |
| MEMBER | Anggota perpustakaan |
| Pinjaman aktif | Baris `loans` dengan `returned_at` bernilai null |
| FR | Functional Requirement (kebutuhan fungsional) |
| NFR | Non-Functional Requirement |
| BR | Business Rule (aturan bisnis) |
| UAT | User Acceptance Test |
| ERD | Entity Relationship Diagram |

### 1.4 Referensi

- IEEE Std 830-1998, Recommended Practice for Software Requirements Specifications.
- ISO/IEC/IEEE 29148:2018, Requirements engineering.
- Skema Sertifikasi Backend Developer, LSP TIK Indonesia (KUK unit J.62SAD00.008.1).
- Dokumen terkait: [02-arsitektur.md](02-arsitektur.md), [03-review-kebutuhan.md](03-review-kebutuhan.md), [04-validasi-uat.md](04-validasi-uat.md).

### 1.5 Template dan standar yang dipakai

**Identifikasi (KUK 1.1).** Dokumen ini memakai kerangka IEEE 830 (struktur bagian: pendahuluan, deskripsi umum, kebutuhan spesifik). Dokumen juga mengikuti ISO/IEC/IEEE 29148, yang menggantikan IEEE 830. Dari 29148 dokumen mengambil atribut mutu kebutuhan (lengkap, tidak ambigu, dapat diuji, dapat dilacak), ID unik, prioritas, dan matriks keterlacakan.

**Adaptasi (KUK 1.2).** Proyek kecil, satu developer, hanya API. Template disesuaikan seperti tabel berikut.

| Bagian standar | Keputusan | Alasan |
|---|---|---|
| Pendahuluan (tujuan, lingkup, definisi, referensi) | Dipakai penuh | Wajib di kedua standar |
| Perspektif produk, fungsi produk, karakteristik pengguna, batasan, asumsi | Dipakai penuh | Memberi konteks bagi asesor |
| Kebutuhan fungsional | Dipakai, dengan format tabel per FR: ID, deskripsi, aktor, input, proses, output, error, prioritas | Memudahkan uji dan keterlacakan |
| Kebutuhan non-fungsional | Dipakai, tiap NFR punya kriteria penerimaan terukur | Syarat "dapat diuji" |
| Antarmuka eksternal | Hanya antarmuka API dan basis data | Tidak ada UI, perangkat keras, atau antarmuka komunikasi lain |
| Antarmuka pengguna dan perangkat keras | Dibuang | Tidak relevan untuk API |
| Atribut kualitas (ketersediaan, pemeliharaan, dan lain-lain) | Digabung ke NFR, dibatasi lima NFR | Sesuai skala proyek |
| Lampiran model analisis | Diganti ERD di [02-arsitektur.md](02-arsitektur.md) | Hindari duplikasi |
| Matriks keterlacakan | Ditambah (bagian 6) | Anjuran 29148, membantu asesmen |

---

## 2. Deskripsi umum

### 2.1 Perspektif produk

API Perpustakaan adalah sistem baru dan mandiri. Klien (Swagger UI, curl, atau aplikasi lain) memanggil API lewat HTTP. API menyimpan data di PostgreSQL 16 (Docker Compose, port host `127.0.0.1:5433`).

Stack: Node.js 22, TypeScript (dijalankan dengan `tsx`), Express, Prisma. Rancangan lengkap ada di [02-arsitektur.md](02-arsitektur.md).

### 2.2 Fungsi produk

| Kelompok | FR |
|---|---|
| Autentikasi | FR-01 daftar, FR-02 login |
| Katalog buku | FR-03 daftar dan cari, FR-04 tambah, FR-05 ubah, FR-06 hapus |
| Peminjaman | FR-07 pinjam, FR-08 kembalikan, FR-09 pinjaman saya |
| Laporan | FR-10 buku populer |

### 2.3 Karakteristik pengguna

| Aktor | Deskripsi | Hak akses |
|---|---|---|
| Pengunjung (belum login) | Calon anggota | FR-01, FR-02 |
| MEMBER | Anggota perpustakaan, keahlian teknis rendah, memakai klien yang dibangun pihak lain | FR-03, FR-07, FR-08, FR-09 |
| ADMIN | Petugas perpustakaan, mengelola katalog dan laporan | FR-03, FR-04, FR-05, FR-06, FR-09, FR-10 |

Catatan: ADMIN tidak meminjam buku (FR-07 khusus MEMBER).

### 2.4 Batasan

- B-01: Hanya API. Tidak ada UI.
- B-02: Basis data PostgreSQL 16. Aplikasi memakai user `app_user` dengan hak minimum.
- B-03: Node.js 22, TypeScript, Express, Prisma.
- B-04: Dijalankan lokal dengan `docker compose up -d`, `npm install`, `npm run setup`.
- B-05: Rahasia (password DB, kunci JWT) hanya di `.env`.

### 2.5 Asumsi dan ketergantungan

- A-01: Satu perpustakaan dengan satu salinan katalog. Tidak ada cabang.
- A-02: Satu baris `books` mewakili satu judul dengan jumlah `stock`. Salinan fisik tidak dilacak satu per satu.
- A-03: ADMIN pertama dibuat lewat seed. Akun ADMIN tidak dibuat lewat API.
- A-04: Docker tersedia di mesin demo.
- A-05: Pengguna memiliki email unik.

---

## 3. Kebutuhan fungsional

Prioritas memakai tiga tingkat: **Wajib** (sistem tidak berfungsi tanpanya), **Penting** (bernilai, boleh menyusul), **Opsional**.

Format error umum dijelaskan di bagian 5.2. Kode umum untuk endpoint yang butuh login: 401 (token hilang, salah, atau kedaluwarsa) dan 403 (role tidak sesuai). Kode ini tidak diulang di setiap FR kecuali relevan.

### FR-01 Daftar akun

| Atribut | Isi |
|---|---|
| Deskripsi | Pengunjung mendaftar sebagai anggota. |
| Endpoint | `POST /auth/register` |
| Aktor | Pengunjung |
| Input | `name` (teks, wajib), `email` (format email, wajib), `password` (minimal 6 karakter, wajib) |
| Proses | Validasi input. Cek email belum terpakai. Hash password dengan bcrypt. Simpan user dengan role `MEMBER`. Role dari body diabaikan. |
| Output | 201. Data user (`id`, `name`, `email`, `role`). Tanpa `password_hash`. |
| Error | 400 input tidak valid. 409 email sudah terdaftar. |
| Prioritas | Wajib |

### FR-02 Login

| Atribut | Isi |
|---|---|
| Deskripsi | Pengguna login dan menerima JWT. |
| Endpoint | `POST /auth/login` |
| Aktor | Pengunjung (ADMIN atau MEMBER) |
| Input | `email`, `password` |
| Proses | Cari user berdasarkan email. Bandingkan password dengan hash bcrypt. Buat JWT berlaku 1 jam, berisi id dan role. |
| Output | 200. `{ token }`. |
| Error | 400 input tidak valid. 401 email atau password salah (pesan sama untuk keduanya). |
| Prioritas | Wajib |

### FR-03 Daftar dan cari buku

| Atribut | Isi |
|---|---|
| Deskripsi | Pengguna login melihat daftar buku dan mencari berdasarkan judul. |
| Endpoint | `GET /books?q=` |
| Aktor | MEMBER, ADMIN |
| Input | Query `q` (opsional). |
| Proses | Tanpa `q`: kembalikan semua buku. Dengan `q`: kembalikan buku yang judulnya **mengandung** `q`, tanpa membedakan huruf besar dan kecil. |
| Output | 200. Array buku (`id`, `title`, `author`, `isbn`, `stock`). Array kosong jika tidak ada hasil. |
| Error | 401. |
| Prioritas | Wajib |

### FR-04 Tambah buku

| Atribut | Isi |
|---|---|
| Deskripsi | ADMIN menambah buku. |
| Endpoint | `POST /books` |
| Aktor | ADMIN |
| Input | `title`, `author`, `isbn` (wajib, teks), `stock` (bilangan bulat >= 0) |
| Proses | Validasi. Cek ISBN unik. Simpan. |
| Output | 201. Data buku. |
| Error | 400 input tidak valid (misal stok negatif). 401. 403 bukan ADMIN. 409 ISBN sudah ada. |
| Prioritas | Wajib |

### FR-05 Ubah buku

| Atribut | Isi |
|---|---|
| Deskripsi | ADMIN mengubah data buku. |
| Endpoint | `PUT /books/:id` |
| Aktor | ADMIN |
| Input | Path `id`. Body sama dengan FR-04. |
| Proses | Validasi. Cek buku ada. Cek ISBN tidak bentrok dengan buku lain. Simpan. |
| Output | 200. Data buku terbaru. |
| Error | 400. 401. 403. 404 buku tidak ada. 409 ISBN bentrok. |
| Prioritas | Wajib |

### FR-06 Hapus buku

| Atribut | Isi |
|---|---|
| Deskripsi | ADMIN menghapus buku yang tidak sedang dipinjam. |
| Endpoint | `DELETE /books/:id` |
| Aktor | ADMIN |
| Input | Path `id`. |
| Proses | Cek tidak ada pinjaman aktif untuk buku itu (409 jika ada). Dalam satu transaksi: hapus riwayat pinjaman yang sudah dikembalikan, lalu hapus buku. Buku yang tidak ada menghasilkan 404. |
| Output | 204 tanpa isi. |
| Error | 401. 403. 404. 409 masih ada pinjaman aktif. |
| Prioritas | Wajib |

### FR-07 Pinjam buku

| Atribut | Isi |
|---|---|
| Deskripsi | MEMBER meminjam satu buku. |
| Endpoint | `POST /loans` |
| Aktor | MEMBER |
| Input | `{ "bookId": <angka> }` |
| Proses | Dalam satu transaksi (BR-04): cek buku ada, cek stok > 0, hitung pinjaman aktif anggota (< 3), insert loan dengan `due_at = borrowed_at + 7 hari`, kurangi stok 1. |
| Output | 201. Data pinjaman (`id`, `userId`, `bookId`, `borrowedAt`, `dueAt`, `returnedAt` null). |
| Error | 400 `bookId` tidak valid. 401. 403 bukan MEMBER. 404 buku tidak ada. 409 stok 0. 409 sudah 3 pinjaman aktif. |
| Prioritas | Wajib |

### FR-08 Kembalikan buku

| Atribut | Isi |
|---|---|
| Deskripsi | MEMBER pemilik pinjaman mengembalikan buku. |
| Endpoint | `POST /loans/:id/return` |
| Aktor | MEMBER pemilik pinjaman |
| Input | Path `id` pinjaman. |
| Proses | Dalam satu transaksi: cek pinjaman ada, cek milik pemanggil, cek belum dikembalikan, isi `returned_at`, tambah stok 1. |
| Output | 200. Data pinjaman dengan `returnedAt` terisi. |
| Error | 401. 403 bukan pemilik. 404 pinjaman tidak ada. 409 sudah dikembalikan. |
| Prioritas | Wajib |

### FR-09 Pinjaman saya

| Atribut | Isi |
|---|---|
| Deskripsi | Pengguna melihat pinjaman miliknya sendiri. |
| Endpoint | `GET /loans/me` |
| Aktor | MEMBER, ADMIN |
| Input | Tidak ada. |
| Proses | Ambil pinjaman milik user dari token, urut terbaru, sertakan judul buku. |
| Output | 200. Array pinjaman (aktif dan sudah kembali). |
| Error | 401. |
| Prioritas | Wajib |

### FR-10 Laporan buku populer

| Atribut | Isi |
|---|---|
| Deskripsi | ADMIN melihat 10 buku yang paling sering dipinjam. |
| Endpoint | `GET /reports/popular-books` |
| Aktor | ADMIN |
| Input | Tidak ada. |
| Proses | Query SQL mentah (`$queryRaw`): gabung `loans` dan `books`, kelompokkan per buku, hitung jumlah pinjaman (semua waktu), urut menurun, batasi 10. |
| Output | 200. Array `{ bookId, title, totalLoans }`, maksimal 10 elemen. |
| Error | 401. 403. |
| Prioritas | Penting (berasal dari [CR-01](05-komunikasi-proyek.md)) |

### Aturan bisnis

| ID | Aturan | Dipakai di | Penegakan |
|---|---|---|---|
| BR-01 | Maksimal 3 pinjaman aktif per anggota. Pinjaman ke-4 ditolak 409. | FR-07 | Dalam transaksi pinjam |
| BR-02 | Lama pinjam 7 hari: `due_at = borrowed_at + 7 hari`. | FR-07 | Dalam transaksi pinjam |
| BR-03 | Stok turun 1 saat pinjam, naik 1 saat kembali. Stok 0 ditolak 409. | FR-07, FR-08 | Dalam transaksi: `UPDATE ... WHERE stock > 0` (bersyarat). Input stok negatif ditolak zod. Tidak ada `CHECK` di database |
| BR-04 | Cek stok, cek batas pinjaman, insert loan, dan update stok berjalan dalam satu transaksi database. | FR-07 | `prisma.$transaction` di `src/routes/loans.ts` |
| BR-05 | Tidak ada denda. | FR-08 | Tidak ada kolom atau perhitungan denda |

---

## 4. Kebutuhan non-fungsional

| ID | Kategori | Kebutuhan | Kriteria penerimaan (terukur) | Cara uji |
|---|---|---|---|---|
| NFR-01 | Keamanan | Password di-hash dengan bcrypt. JWT berlaku 1 jam. Role dicek middleware. | (a) Kolom `password_hash` tidak berisi teks asli. (b) Klaim `exp` token = `iat` + 3600 detik. (c) MEMBER yang memanggil endpoint ADMIN menerima 403 pada 100% percobaan. | UAT-27, UAT-10, UAT-26 |
| NFR-02 | Keamanan koneksi | Aplikasi memakai `app_user` dengan hak minimum. Rahasia di `.env`. Port DB hanya localhost. | (a) `app_user` ditolak saat `DROP TABLE` atau `CREATE TABLE`. (b) `.env` ada di `.gitignore`. (c) Port DB terikat ke `127.0.0.1:5433`. | UAT-28 |
| NFR-03 | Kinerja | Pencarian judul pada 10.000 buku memakai index. | `EXPLAIN ANALYZE` pada 10.000 buku menunjukkan rencana memakai index pada `title`, dan waktu eksekusi lebih rendah daripada tanpa index. Hasil ukur (median 3 kali, pola `%kota kecil 1234%`): 10.015 baris 0,224 ms dengan index dan 3,668 ms tanpa index. 200.015 baris 1,956 ms dengan index dan 78,048 ms tanpa index. Pola di bawah 3 karakter tidak bisa memakai index trigram (lihat [06-akses-basis-data.md](06-akses-basis-data.md)). | UAT-29, `scripts/explain.sql` |
| NFR-04 | Validasi input | Request tidak valid menghasilkan 400 dengan pesan jelas. | Body kosong, tipe salah, `stock` negatif, dan email salah format menghasilkan 400 dengan pesan yang menyebut field bermasalah. | UAT-03, UAT-11 |
| NFR-05 | Portabilitas | Berjalan dari nol dengan `docker compose up -d`, `npm install`, `npm run setup`. | Pada mesin bersih dengan Docker dan Node.js 22, tiga perintah selesai tanpa error dan `GET /docs` menjawab 200. | UAT-00 |

---

## 5. Kebutuhan antarmuka

### 5.1 Antarmuka API

| Aspek | Ketentuan |
|---|---|
| Protokol | HTTP/1.1, basis URL `http://localhost:3000` |
| Format | JSON (`Content-Type: application/json`) untuk request dan response |
| Autentikasi | Header `Authorization: Bearer <JWT>` untuk semua endpoint kecuali FR-01 dan FR-02 |
| Dokumentasi | OpenAPI di Swagger UI `/docs` (`src/openapi.ts`) |

Ringkasan endpoint:

| ID | Method | Path | Akses | Sukses |
|---|---|---|---|---|
| FR-01 | POST | /auth/register | publik | 201 |
| FR-02 | POST | /auth/login | publik | 200 |
| FR-03 | GET | /books?q= | login | 200 |
| FR-04 | POST | /books | ADMIN | 201 |
| FR-05 | PUT | /books/:id | ADMIN | 200 |
| FR-06 | DELETE | /books/:id | ADMIN | 204 |
| FR-07 | POST | /loans | MEMBER | 201 |
| FR-08 | POST | /loans/:id/return | MEMBER pemilik | 200 |
| FR-09 | GET | /loans/me | login | 200 |
| FR-10 | GET | /reports/popular-books | ADMIN | 200 |

### 5.2 Format error

Semua error memakai JSON dengan satu field pesan:

```json
{ "message": "Stok buku habis" }
```

| Kode | Arti | Contoh |
|---|---|---|
| 400 | Input tidak valid | `stock` negatif |
| 401 | Belum login atau token tidak valid | Header `Authorization` hilang |
| 403 | Role tidak berhak | MEMBER memanggil `POST /books` |
| 404 | Data tidak ditemukan | `PUT /books/9999` |
| 409 | Konflik aturan bisnis atau data ganda | Stok 0, ISBN ganda, pinjaman ke-4 |
| 500 | Kesalahan server | Pesan umum tanpa detail internal |

### 5.3 Antarmuka basis data

- API terhubung ke PostgreSQL lewat Prisma Client memakai `DATABASE_URL` (user `app_user`).
- Migrasi dan seed memakai `ADMIN_DATABASE_URL` (user `postgres`).
- Tabel: `users`, `books`, `loans`. Skema ada di `prisma/schema.prisma`.

---

## 6. Matriks keterlacakan

| Kebutuhan | Endpoint | File kode | UAT |
|---|---|---|---|
| FR-01 | POST /auth/register | `src/routes/auth.ts` | UAT-01, 02, 03 |
| FR-02 | POST /auth/login | `src/routes/auth.ts`, `src/auth.ts` | UAT-04, 05 |
| FR-03 | GET /books?q= | `src/routes/books.ts` | UAT-06, 07, 08 |
| FR-04 | POST /books | `src/routes/books.ts`, `src/auth.ts` | UAT-09, 10, 11 |
| FR-05 | PUT /books/:id | `src/routes/books.ts` | UAT-12, 13 |
| FR-06 | DELETE /books/:id | `src/routes/books.ts` | UAT-14, 15 |
| FR-07 | POST /loans | `src/routes/loans.ts` | UAT-16, 17, 18, 19, 20 |
| FR-08 | POST /loans/:id/return | `src/routes/loans.ts` | UAT-21, 22, 23 |
| FR-09 | GET /loans/me | `src/routes/loans.ts` | UAT-24 |
| FR-10 | GET /reports/popular-books | `src/routes/reports.ts` | UAT-25, 26 |
| BR-01 | POST /loans | `src/routes/loans.ts` | UAT-18 |
| BR-02 | POST /loans | `src/routes/loans.ts` | UAT-16 |
| BR-03 | POST /loans, POST /loans/:id/return | `src/routes/loans.ts` | UAT-16, 17, 21 |
| BR-04 | POST /loans | `src/routes/loans.ts` | UAT-20 |
| BR-05 | POST /loans/:id/return | `src/routes/loans.ts` | UAT-21 |
| NFR-01 | semua | `src/auth.ts`, `src/routes/auth.ts` | UAT-10, 26, 27 |
| NFR-02 | (koneksi DB) | `src/db.ts`, `prisma/sql/app-user.sql`, `docker-compose.yml`, `.env.example` | UAT-28 |
| NFR-03 | GET /books?q= | `prisma/schema.prisma`, `scripts/seed-10k.ts`, `scripts/explain.sql`, `scripts/seed-large.sql` | UAT-29 |
| NFR-04 | semua yang menerima input | `src/routes/*.ts` | UAT-03, 11 |
| NFR-05 | (instalasi) | `docker-compose.yml`, `package.json`, `README.md` | UAT-00 |

Uji otomatis: `tests/api.test.ts` (dijalankan dengan `npm test`).
