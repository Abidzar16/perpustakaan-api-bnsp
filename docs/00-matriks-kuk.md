# Matriks KUK dan Bukti Portofolio

Proyek: REST API Peminjaman Buku Perpustakaan. Skema: Backend Developer (LSP TIK Indonesia).
Sumber KUK: `panduan-backend-developer.pdf` halaman 5-9.

Cara membaca: setiap baris menghubungkan satu KUK dengan bukti dan cara menunjukkannya saat asesmen.
Semua tautan relatif terhadap folder `docs/`.

Daftar dokumen bukti:

| Dokumen | Isi |
|---|---|
| [01-srs.md](01-srs.md) | Spesifikasi kebutuhan (SRS) v2.0 |
| [diagram/](diagram/) | Diagram UML SRS: sumber PlantUML (`.puml`) dan gambar (`.png`, `.svg`) |
| [02-arsitektur.md](02-arsitektur.md) | Rancangan arsitektur |
| [03-review-kebutuhan.md](03-review-kebutuhan.md) | Review kebutuhan |
| [04-validasi-uat.md](04-validasi-uat.md) | Validasi, prototipe, UAT |
| [05-komunikasi-proyek.md](05-komunikasi-proyek.md) | Manajemen komunikasi proyek |
| [06-akses-basis-data.md](06-akses-basis-data.md) | Akses basis data |

---

## Unit 1: J.62SAD00.008.1 - Membuat Spesifikasi Kebutuhan Perangkat Lunak

| KUK | Bunyi singkat | Bukti | Cara menunjukkan saat asesmen |
|---|---|---|---|
| 1.1 | Template/standar SRS diidentifikasi | [01-srs.md](01-srs.md), bagian "1.5 Template dan standar yang dipakai" (IEEE 830 dan ISO/IEC/IEEE 29148) | Buka bagian 1.5. Sebut dua standar dan alasan memilihnya. |
| 1.2 | Template disesuaikan dengan kebutuhan | [01-srs.md](01-srs.md), bagian "1.5", tabel keputusan per bagian standar | Tunjukkan tabel: bagian yang dipakai, dipisah, ditambah, dan dibuang beserta alasannya. |
| 2.1 | Kebutuhan fungsional disusun | [01-srs.md](01-srs.md), bagian "3. Kebutuhan fungsional": 3.1 kebutuhan per fitur (FR-01..FR-12), 3.2 aturan bisnis (BR-01..BR-06), 3.3 spesifikasi use case (UC-01..UC-11) | Buka FR-07. Tunjukkan ID, prioritas, sumber, dan pernyataan "Sistem harus ..." tanpa detail proses, modul, atau teknis. Lalu buka UC-07 untuk alur interaksinya. |
| 2.2 | Kebutuhan non-fungsional disusun | [01-srs.md](01-srs.md), bagian "4. Kebutuhan non-fungsional" (NFR-01..NFR-07) | Buka NFR-03. Tunjukkan kriteria terukur dan cara uji. |
| 2.3 | Dokumen sesuai bagian-bagian standar | [01-srs.md](01-srs.md), bagian 1-5, "6. Model kebutuhan (diagram UML)" (use case, activity, sequence, class, component; sumber di [diagram/](diagram/)), "7. Matriks keterlacakan", dan "8. Isu terbuka dan penyelesaiannya" | Telusuri daftar isi dan cocokkan dengan bagian standar. Buka bagian 6 dan tunjukkan notasi UML tiap diagram. |

## Unit 2: J.62SAD00.011.1 - Merancang Struktur Perangkat Lunak

Bukti utama: [02-arsitektur.md](02-arsitektur.md).

| KUK | Bunyi singkat | Bukti | Cara menunjukkan saat asesmen |
|---|---|---|---|
| 1.1 | Architectural style didefinisikan | [02-arsitektur.md](02-arsitektur.md), bagian "Gaya arsitektur" | Jelaskan gaya berlapis (route, auth/middleware, akses data) dan alasannya. |
| 1.2 | Data-centered architecture didefinisikan | [02-arsitektur.md](02-arsitektur.md), bagian "Data-centered" | Tunjukkan PostgreSQL sebagai pusat data bersama. Aturan stok dan pinjaman bertumpu pada data. |
| 1.3 | Struktur umum diidentifikasi | [02-arsitektur.md](02-arsitektur.md), bagian "Struktur umum". Kode: `src/app.ts`, `src/routes/`, `src/auth.ts`, `src/db.ts` | Tunjukkan diagram komponen, lalu buka struktur folder `src/`. |
| 1.4 | Sistem terdistribusi diidentifikasi | [02-arsitektur.md](02-arsitektur.md), bagian "Sistem terdistribusi". Kode: `docker-compose.yml` | Jelaskan klien, API, dan DB sebagai proses terpisah. Tunjukkan `docker-compose.yml`. |
| 1.5 | Database architecture didefinisikan | [02-arsitektur.md](02-arsitektur.md), bagian "Arsitektur database". Kode: `prisma/schema.prisma` | Tunjukkan ERD (users, books, loans) dan `schema.prisma`. |
| 1.6 | Data-flow architecture didefinisikan | [02-arsitektur.md](02-arsitektur.md), bagian "Data-flow" | Telusuri aliran data satu request pinjam dari klien sampai DB. |
| 1.7 | Operating systems didefinisikan | [02-arsitektur.md](02-arsitektur.md), bagian "Sistem operasi". Kode: `docker-compose.yml` | Jelaskan lingkungan jalan (Node.js 22, PostgreSQL 16 di Docker, lintas OS). |
| 2.1 | Architectural style dirancang | [02-arsitektur.md](02-arsitektur.md), "Gaya arsitektur". Kode: `src/app.ts` | Tunjukkan rancangan menjadi kode: `app.ts` memasang middleware dan route. |
| 2.2 | Data-centered architecture dirancang | [02-arsitektur.md](02-arsitektur.md), "Data-centered". Kode: `src/routes/loans.ts` | Buka transaksi pinjam: aturan bisnis dijaga di data (BR-04). |
| 2.3 | Struktur umum dirancang | [02-arsitektur.md](02-arsitektur.md), "Struktur umum". Kode: `src/` | Cocokkan diagram dengan file nyata. |
| 2.4 | Sistem terdistribusi dirancang | [02-arsitektur.md](02-arsitektur.md), "Sistem terdistribusi". Kode: `docker-compose.yml`, `.env.example` | Tunjukkan konfigurasi koneksi API ke DB (port 5433, localhost). |
| 2.5 | Database architecture dirancang | [02-arsitektur.md](02-arsitektur.md), "Arsitektur database". Kode: `prisma/schema.prisma`, `prisma/migrations/` | Tunjukkan relasi, constraint, dan index pada migrasi. |

## Unit 3: J.62SAD00.009.1 - Meninjau Ulang (Review) Kebutuhan Perangkat Lunak

Bukti utama: [03-review-kebutuhan.md](03-review-kebutuhan.md).

| KUK | Bunyi singkat | Bukti | Cara menunjukkan saat asesmen |
|---|---|---|---|
| 1.1 | Kelengkapan dokumen SRS di-review | [03-review-kebutuhan.md](03-review-kebutuhan.md), bagian "2. Checklist kelengkapan dokumen SRS" | Tunjukkan checklist yang sudah dicentang. |
| 1.2 | Kelengkapan dokumen diidentifikasi | [03-review-kebutuhan.md](03-review-kebutuhan.md), bagian "2" (daftar bagian wajib dan statusnya) | Tunjukkan daftar bagian wajib dan temuan yang kurang. |
| 1.3 | Kriteria kualitas di-review | [03-review-kebutuhan.md](03-review-kebutuhan.md), bagian "1. Kriteria kualitas kebutuhan" dan "3. Review per kebutuhan" | Pilih satu FR. Tunjukkan nilai tiap kriteria. |
| 1.4 | Kriteria kualitas diidentifikasi | [03-review-kebutuhan.md](03-review-kebutuhan.md), bagian "1" (8 kriteria dan definisinya) | Sebut 8 kriteria dan definisinya. |
| 2.1 | Review dilaksanakan sesuai kriteria | [03-review-kebutuhan.md](03-review-kebutuhan.md), bagian "3" (tabel per ID kebutuhan) | Tunjukkan satu baris per ID dengan hasil dan temuan. |
| 2.2 | Review didokumentasikan | [03-review-kebutuhan.md](03-review-kebutuhan.md), bagian "4. Daftar temuan dan tindak lanjut" | Tunjukkan temuan yang sudah diperbaiki, lalu cocokkan perbaikannya di [01-srs.md](01-srs.md). |

## Unit 4: J.62SAD00.010.1 - Validasi Spesifikasi dan Uji Penerimaan Pengguna

Bukti utama: [04-validasi-uat.md](04-validasi-uat.md).

| KUK | Bunyi singkat | Bukti | Cara menunjukkan saat asesmen |
|---|---|---|---|
| 1.1 | Spesifikasi diidentifikasi sesuai kebutuhan | [04-validasi-uat.md](04-validasi-uat.md), bagian "1. Validasi spesifikasi" (kolom kebutuhan pemangku kepentingan). [01-srs.md](01-srs.md) | Tunjukkan tabel pemetaan FR ke kebutuhan pemangku kepentingan. |
| 1.2 | Spesifikasi divalidasi | [04-validasi-uat.md](04-validasi-uat.md), bagian "1" (kolom hasil validasi) | Tunjukkan hasil validasi dan catatan pengesahan. |
| 2.1 | Kriteria review lewat prototipe diidentifikasi | [04-validasi-uat.md](04-validasi-uat.md), bagian "2. Review melalui prototipe" (kriteria review) | Jelaskan mengapa Swagger UI (`/docs`, `src/openapi.ts`) dipakai sebagai prototipe. |
| 2.2 | Review lewat prototipe dilaksanakan | [04-validasi-uat.md](04-validasi-uat.md), bagian "2" (sesi review). demo `/docs` | Buka `http://localhost:3000/docs` dan jalankan satu alur. |
| 2.3 | Review prototipe didokumentasikan | [04-validasi-uat.md](04-validasi-uat.md), bagian "2" (tabel umpan balik dan hasil) | Tunjukkan umpan balik dan tindak lanjutnya. |
| 3.1 | Skenario UAT disusun | [04-validasi-uat.md](04-validasi-uat.md), bagian "3. Skenario UAT" (UAT-00..UAT-38) | Tunjukkan satu skenario: pra-kondisi, langkah, data uji, hasil diharapkan. |
| 3.2 | Skrip UAT disusun | [04-validasi-uat.md](04-validasi-uat.md), bagian "4. Skrip UAT" (perintah curl; 4.9 untuk UAT-30..UAT-38) | Jalankan satu skrip curl langsung. |

## Unit 5: J.620100.021.02 - Menerapkan Akses Basis Data

Bukti utama: kode dan [06-akses-basis-data.md](06-akses-basis-data.md).

| KUK | Bunyi singkat | Bukti | Cara menunjukkan saat asesmen |
|---|---|---|---|
| 1.1 | Data dapat disimpan/diubah ke format basis data | [06-akses-basis-data.md](06-akses-basis-data.md), bagian "Operasi data". Kode: `prisma/schema.prisma`, `src/routes/books.ts`, `src/routes/loans.ts` | Tambah buku lewat Swagger, lalu lihat barisnya di DB. |
| 1.2 | Informasi diperoleh lewat query | [06-akses-basis-data.md](06-akses-basis-data.md), "Operasi data". Kode: `src/routes/reports.ts` (`$queryRaw`), `GET /books?q=` | Jalankan `GET /reports/popular-books` dan tunjukkan SQL-nya. |
| 1.3 | Indeks mempercepat akses | [06-akses-basis-data.md](06-akses-basis-data.md), "Index dan kinerja". Kode: `prisma/schema.prisma`, `scripts/seed-10k.ts`, `scripts/explain.sql` | Tunjukkan `EXPLAIN ANALYZE` dengan dan tanpa index pada 10.015 dan 200.015 buku (tabel di dokumen 06). |
| 2.1 | Library akses basis data diterapkan | [06-akses-basis-data.md](06-akses-basis-data.md), "Operasi data". Kode: `src/db.ts` (Prisma Client) | Buka `src/db.ts` dan satu route yang memakainya. |
| 2.2 | Perintah akses data relevan diterapkan | [06-akses-basis-data.md](06-akses-basis-data.md), "Operasi data". Kode: `src/routes/loans.ts` (`$transaction`), `src/routes/reports.ts` (`$queryRaw`) | Jelaskan kapan memakai Prisma Client dan kapan SQL mentah. |
| 3.1 | Teknologi koneksi dipilih | [06-akses-basis-data.md](06-akses-basis-data.md), "Koneksi dan keamanan". Kode: `src/db.ts`, `.env.example` | Jelaskan pilihan Prisma dengan driver PostgreSQL dan connection URL. |
| 3.2 | Keamanan koneksi ditentukan | [06-akses-basis-data.md](06-akses-basis-data.md), "Koneksi dan keamanan". Kode: `.env.example`, `.gitignore`, `docker-compose.yml` | Tunjukkan password di `.env` (tidak di git) dan port DB hanya `127.0.0.1:5433`. |
| 3.3 | Hak setiap pengguna ditentukan | [06-akses-basis-data.md](06-akses-basis-data.md), "Hak pengguna". Kode: `prisma/sql/app-user.sql` | Tunjukkan `GRANT`. Coba `DROP TABLE` sebagai `app_user` dan tunjukkan ditolak. |
| 4.1 | Skenario pengujian disiapkan | [06-akses-basis-data.md](06-akses-basis-data.md), "Skenario pengujian". Kode: `tests/api.test.ts` | Jalankan `npm test`. |
| 4.2 | Logika mengacu pada kinerja statement | [06-akses-basis-data.md](06-akses-basis-data.md), "Index dan kinerja" dan "Skenario pengujian". Kode: `src/routes/loans.ts` | Jelaskan urutan statement dalam transaksi dan jumlah query per request. |
| 4.3 | Performansi diuji | [06-akses-basis-data.md](06-akses-basis-data.md), "Index dan kinerja". Kode: `scripts/explain.sql`, `scripts/explain-loans.sql`, `scripts/seed-large.sql` | Jalankan `scripts/explain.sql` dan bandingkan waktu eksekusi. Angka median 3 kali sudah ada di dokumen 06. |

## Unit 6: M.702090.007.01 - Mengelola Komunikasi Proyek

Bukti utama: [05-komunikasi-proyek.md](05-komunikasi-proyek.md).

| KUK | Bunyi singkat | Bukti | Cara menunjukkan saat asesmen |
|---|---|---|---|
| 1.1 | Masukan perencanaan komunikasi diidentifikasi | [05-komunikasi-proyek.md](05-komunikasi-proyek.md), bagian "1. Masukan perencanaan" dan "3. Stakeholder register" | Tunjukkan tabel masukan (rencana proyek, stakeholder register, infrastruktur, jalur komunikasi, dan lain-lain). |
| 1.2 | Tools & techniques menghasilkan rencana komunikasi | [05-komunikasi-proyek.md](05-komunikasi-proyek.md), bagian "2. Analisis kebutuhan komunikasi", "4. Communications management plan", "5. Model dan metode komunikasi", "6. Notulen rapat" | Telusuri dari analisis kebutuhan ke matriks rencana komunikasi. |
| 2.1 | Masukan pengelolaan komunikasi diidentifikasi | [05-komunikasi-proyek.md](05-komunikasi-proyek.md), bagian "4" (rencana) dan "7. Laporan kinerja mingguan" | Tunjukkan rencana komunikasi dan laporan kinerja sebagai masukan. |
| 2.2 | Tools & techniques menghasilkan komunikasi proyek | [05-komunikasi-proyek.md](05-komunikasi-proyek.md), bagian "5", "6", "7" (notulen, laporan, media yang dipakai) | Tunjukkan notulen dan laporan sebagai keluaran komunikasi. |
| 3.1 | Masukan pengendalian komunikasi diidentifikasi | [05-komunikasi-proyek.md](05-komunikasi-proyek.md), bagian "8. Issue log" dan "10. Pengendalian komunikasi" | Tunjukkan issue log dan daftar masukan pengendalian. |
| 3.2 | Tools & techniques menghasilkan informasi kinerja dan permintaan perubahan | [05-komunikasi-proyek.md](05-komunikasi-proyek.md), bagian "9. Permintaan perubahan (CR-01)" dan "10" | Tunjukkan CR-01 (laporan buku populer, FR-10) dan alurnya sampai disetujui. |

---

## Ringkasan kecukupan bukti

| Unit | Bukti utama | Demo pendukung |
|---|---|---|
| J.62SAD00.008.1 | 01-srs.md, diagram/ | Buka SRS: FR-07, UC-07, NFR-03, diagram bagian 6 |
| J.62SAD00.011.1 | 02-arsitektur.md | Diagram arsitektur dan ERD |
| J.62SAD00.009.1 | 03-review-kebutuhan.md | Tabel review dan temuan |
| J.62SAD00.010.1 | 04-validasi-uat.md | Swagger `/docs`, skrip curl |
| J.620100.021.02 | Kode + 06-akses-basis-data.md | `EXPLAIN ANALYZE`, `GRANT`, `npm test` |
| M.702090.007.01 | 05-komunikasi-proyek.md | Notulen, issue log, CR-01 |

