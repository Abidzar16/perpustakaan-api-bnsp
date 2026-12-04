# Spesifikasi bersama (sumber kebenaran untuk kode dan dokumen)

Project: REST API Peminjaman Buku Perpustakaan. Portofolio uji kompetensi BNSP skema Backend Developer (LSP TIK Indonesia).
Hanya API, demo lewat Swagger UI di `/docs`. Dokumen dalam Bahasa Indonesia, kode (identifier) dalam bahasa Inggris.

## Stack
Node.js 22, TypeScript dijalankan dengan `tsx` (tanpa build), Express, Prisma, PostgreSQL 16 di Docker Compose (port host 127.0.0.1:5433).
Tes: `node:test` lewat `tsx --test` + `supertest`.

## Pengguna database
- `postgres` (owner): hanya untuk migrasi dan seed. URL di `.env` sebagai `ADMIN_DATABASE_URL`.
- `app_user`: dipakai aplikasi saat berjalan. Hanya `SELECT, INSERT, UPDATE, DELETE` pada tabel dan `USAGE` pada sequence. Bukan superuser, tidak bisa DDL. URL di `.env` sebagai `DATABASE_URL`.
- Password hanya di `.env` (masuk `.gitignore`). `.env.example` berisi nilai contoh.

## Tabel
- `users`: id, name, email (unique), password_hash, role (`ADMIN` | `MEMBER`), created_at.
- `books`: id, title, author, isbn (unique), stock (int), created_at. Stok tidak minus karena zod (`min(0)`) dan update bersyarat `stock > 0`. Tidak ada `CHECK` di database. Index GIN trigram (`pg_trgm`) pada `title`, karena pencarian memakai `ILIKE '%x%'`.
- `loans`: id, user_id -> users, book_id -> books, borrowed_at, due_at, returned_at (null = masih dipinjam). Index pada (user_id, returned_at).

## Endpoint (ID kebutuhan fungsional)
| ID | Method | Path | Akses | Keterangan |
|---|---|---|---|---|
| FR-01 | POST | /auth/register | publik | Daftar sebagai MEMBER |
| FR-02 | POST | /auth/login | publik | Mengembalikan `{ token }` (JWT) |
| FR-03 | GET | /books?q= | login | Daftar buku, cari judul (case-insensitive, contains) |
| FR-04 | POST | /books | ADMIN | Tambah buku |
| FR-05 | PUT | /books/:id | ADMIN | Ubah buku |
| FR-06 | DELETE | /books/:id | ADMIN | Hapus buku. 409 jika masih ada pinjaman aktif. Jika tidak, buku diarsipkan (`deleted_at` diisi, 204): hilang dari katalog, riwayat pinjaman tetap ada. 404 jika tidak ada atau sudah dihapus |
| FR-07 | POST | /loans | MEMBER | Pinjam buku `{ bookId }` |
| FR-08 | POST | /loans/:id/return | MEMBER pemilik atau ADMIN | Kembalikan buku. ADMIN mencatat pengembalian di meja layanan |
| FR-09 | GET | /loans/me | login | Pinjaman milik sendiri |
| FR-10 | GET | /reports/popular-books | ADMIN | 10 buku paling sering dipinjam, memakai `$queryRaw` (SQL mentah). Respons `[{ bookId, title, totalLoans }]` |
| FR-12 | GET | /loans?status= | ADMIN | Semua peminjaman beserta anggota dan judul. `status`: `active`, `overdue`, `returned` |

## Aturan bisnis
- BR-01: Maksimal 3 pinjaman aktif per anggota (409 jika lebih).
- BR-02: Lama pinjam 7 hari (`due_at = borrowed_at + 7 hari`).
- BR-03: Stok berkurang 1 saat pinjam, bertambah 1 saat kembali. Stok 0 -> 409.
- BR-04: Transaksi mengunci baris buku lalu baris user (`FOR UPDATE`). Lalu cek buku, cek batas pinjaman, update stok bersyarat (`stock > 0`), dan insert loan berjalan dalam satu transaksi database (`prisma.$transaction`).
- BR-05: Tidak ada denda.
- BR-06: Anggota tidak boleh punya dua pinjaman aktif untuk buku yang sama (409). Dicek di transaksi yang sama, setelah baris user dikunci.

## Kebutuhan non-fungsional
- NFR-01 Keamanan: password di-hash bcrypt, JWT berlaku 1 jam, role dicek middleware.
- NFR-02 Keamanan koneksi: aplikasi memakai `app_user` dengan hak minimum, rahasia di `.env`, port DB hanya localhost.
- NFR-03 Kinerja: pencarian judul dengan pola minimal 3 karakter memakai index trigram (dibuktikan `EXPLAIN ANALYZE` pada 10.015 dan 200.015 buku). Pola 1 sampai 2 karakter tidak bisa memakai index.
- NFR-04 Validasi input: request tidak valid -> 400. Semua error berbentuk `{ "message": "..." }`.
- NFR-05 Portabilitas: berjalan dari nol dengan `docker compose up -d`, `npm install`, `npm run setup`.

## Struktur file
```
docker-compose.yml  .env.example  .gitignore  package.json  tsconfig.json  README.md
prisma/schema.prisma  prisma/migrations/  prisma/seed.ts  prisma/sql/app-user.sql
src/server.ts  src/app.ts  src/db.ts  src/auth.ts  src/openapi.ts
src/routes/auth.ts  src/routes/books.ts  src/routes/loans.ts  src/routes/reports.ts
tests/api.test.ts
scripts/app-user.ts  scripts/seed-10k.ts  scripts/seed-large.sql  scripts/explain.sql  scripts/explain-loans.sql
docs/00-matriks-kuk.md  docs/01-srs.md  docs/02-arsitektur.md  docs/03-review-kebutuhan.md
docs/04-validasi-uat.md  docs/05-komunikasi-proyek.md  docs/06-akses-basis-data.md
```

## Akun seed
- admin@perpus.test / admin123 (ADMIN)
- anggota@perpus.test / anggota123 (MEMBER)
