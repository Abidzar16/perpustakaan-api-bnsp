# Akses Basis Data

Unit J.620100.021.02. Sistem: REST API Peminjaman Buku Perpustakaan. Peta KUK: [00-matriks-kuk.md](00-matriks-kuk.md). Arsitektur: [02-arsitektur.md](02-arsitektur.md).

Semua angka dan pesan error di dokumen ini berasal dari pengujian nyata pada 2026-11-28. Perintah untuk mengulanginya ada di setiap bagian.

Lingkungan pengukuran: Windows 11, Docker Desktop, PostgreSQL 16.16 (image `postgres:16`, konfigurasi bawaan, `shared_buffers` 128 MB), Prisma 6.19.3. Database `perpustakaan`, service Compose `db`, port host 5433.

## Operasi data

Aplikasi memakai Prisma Client (`src/db.ts`):

```ts
import { PrismaClient } from "@prisma/client";
export const prisma = new PrismaClient(); // memakai DATABASE_URL = app_user
```

Skema model ada di `prisma/schema.prisma`. DDL dibuat oleh Prisma Migrate dan disimpan di `prisma/migrations/`.

### Create, read, update, delete (CRUD) lewat Prisma

Contoh dari `src/routes/books.ts`:

| Operasi | Kode | SQL yang dihasilkan (inti) |
|---|---|---|
| Create (FR-04) | `prisma.book.create({ data })` | `INSERT INTO books (title, author, isbn, stock) VALUES (...)` |
| Read, cari (FR-03) | `prisma.book.findMany({ where: { deletedAt: null, title: { contains: q, mode: "insensitive" } }, orderBy: { id: "asc" } })` | `SELECT ... FROM books WHERE deleted_at IS NULL AND title ILIKE '%q%' ORDER BY id ASC` |
| Update (FR-05) | `prisma.book.update({ where: { id, deletedAt: null }, data })` | `UPDATE books SET ... WHERE id = ? AND deleted_at IS NULL` |
| Delete (FR-06) | lihat di bawah | `UPDATE books SET deleted_at = now()` dalam satu transaksi (arsip, bukan `DELETE`) |

Penghapusan buku (`src/routes/books.ts`):

```ts
await prisma.$transaction(async (tx) => {
  // Kunci baris buku: peminjaman paralel atas buku ini antre sampai transaksi selesai.
  const found = await tx.$queryRaw<{ id: number }[]>`
    SELECT id FROM books WHERE id = ${id} AND deleted_at IS NULL FOR UPDATE`;
  if (found.length === 0) throw new HttpError(404, "Buku tidak ditemukan");
  const active = await tx.loan.count({ where: { bookId: id, returnedAt: null } });
  if (active > 0) throw new HttpError(409, "Buku masih dipinjam");
  await tx.book.update({ where: { id }, data: { deletedAt: new Date() } });
});
res.status(204).end();
```

Perilaku: pinjaman aktif menghasilkan 409. Jika tidak ada, buku diarsipkan: kolom `deleted_at` diisi, buku hilang dari katalog, dan riwayat pinjamannya tetap tersimpan sehingga laporan buku populer tetap utuh (SRS v2.0, FR-06.3 dan IT-05). Buku yang tidak ada atau sudah diarsipkan menghasilkan 404. Migrasi: `prisma/migrations/20261204060000_arsip_buku`.

Pembuatan akun (`src/routes/auth.ts`) memakai `prisma.user.create` dengan `passwordHash` dari `bcrypt.hash(password, 10)`. Role selalu `MEMBER`.

### Transaksi (`$transaction`) pada pinjam buku

`src/routes/loans.ts`, FR-07. Semua langkah berjalan dalam satu transaksi (BR-04):

```ts
const loan = await prisma.$transaction(async (tx) => {
  // Kunci baris buku dulu (urutan kunci: buku lalu user), supaya hapus buku paralel antre (FR-06).
  const book = await tx.$queryRaw<{ id: number }[]>`
    SELECT id FROM books WHERE id = ${bookId} AND deleted_at IS NULL FOR UPDATE`;
  if (book.length === 0) throw new HttpError(404, "Buku tidak ditemukan");

  // Kunci baris user: pinjaman paralel dari user yang sama antre di sini (BR-01).
  await tx.$queryRaw`SELECT id FROM users WHERE id = ${userId} FOR UPDATE`;

  const active = await tx.loan.count({ where: { userId, returnedAt: null } });
  if (active >= MAX_ACTIVE) throw new HttpError(409, "Maksimal 3 pinjaman aktif"); // BR-01

  const sameBook = await tx.loan.count({ where: { userId, bookId, returnedAt: null } });
  if (sameBook > 0) throw new HttpError(409, "Buku ini masih Anda pinjam"); // BR-06

  // BR-03: update bersyarat; dua pinjaman paralel tidak bisa membuat stok minus.
  const dec = await tx.book.updateMany({
    where: { id: bookId, stock: { gt: 0 } },
    data: { stock: { decrement: 1 } },
  });
  if (dec.count === 0) throw new HttpError(409, "Stok buku habis");

  const dueAt = new Date(Date.now() + LOAN_DAYS * 24 * 60 * 60 * 1000); // BR-02
  return tx.loan.create({ data: { userId, bookId, dueAt } });
});
```

Cara kerja dan batasnya:

- `HttpError` yang dilempar di dalam callback membatalkan transaksi (`ROLLBACK`). Tidak ada stok atau pinjaman setengah jadi.
- Pengurangan stok adalah satu `UPDATE ... WHERE id = ? AND stock > 0`. PostgreSQL mengunci baris itu. Jika dua transaksi berebut salinan terakhir, yang kedua menunggu, melihat `stock = 0`, lalu mendapat 0 baris berubah dan 409. Hasil uji: lihat "Skenario pengujian" (UAT-20, 10 kali).
- Isolation level memakai bawaan PostgreSQL (`READ COMMITTED`). Sebelum menghitung pinjaman aktif, transaksi mengunci baris user dengan `SELECT id FROM users WHERE id = ... FOR UPDATE`. Tanpa kunci ini, dua permintaan paralel dari anggota yang sama pada buku berbeda bisa sama-sama lolos cek dan membuat pinjaman ke-4. Tes "6 pinjaman paralel: tepat 3 berhasil" di `tests/api.test.ts` membuktikan kunci ini bekerja. Saat kunci dimatikan, tes yang sama gagal 3 dari 3 kali.

Pengembalian (`POST /loans/:id/return`) juga satu transaksi: cek pinjaman dan pemilik, `updateMany WHERE id AND returned_at IS NULL` (0 baris berarti 409, jadi stok tidak naik dua kali), lalu `stock + 1`.

### SQL mentah (`$queryRaw`)

`src/routes/reports.ts`, FR-10. Laporan ini memakai `JOIN`, `GROUP BY`, `ORDER BY`, dan `LIMIT`. SQL ditulis langsung supaya jelas:

```ts
const rows = await prisma.$queryRaw<{ bookId: number; title: string; totalLoans: bigint }[]>`
  SELECT b.id AS "bookId", b.title, COUNT(l.id) AS "totalLoans"
  FROM books b
  JOIN loans l ON l.book_id = b.id
  GROUP BY b.id, b.title
  ORDER BY "totalLoans" DESC, b.id
  LIMIT 10`;
res.json(rows.map((r) => ({ ...r, totalLoans: Number(r.totalLoans) })));
```

Catatan:

- `$queryRaw` dipakai sebagai template tag, jadi nilai disisipkan sebagai parameter, bukan digabung sebagai string. Query ini tidak punya parameter dari pengguna.
- `COUNT` bertipe `bigint`. JSON tidak dapat membawanya, jadi diubah ke `number`.
- Bentuk respons: `[{ "bookId": 2, "title": "Bumi Manusia", "totalLoans": 7 }, ...]`.
- Kapan memakai Prisma Client: CRUD dan filter sederhana. Kapan memakai SQL mentah: agregasi dengan join dan urutan hasil hitung.

### Migrasi

| Migrasi | Isi |
|---|---|
| `prisma/migrations/20261128060630_init` | `CREATE TYPE "Role"`, tabel `users`, `books`, `loans`, index unik, index `loans(user_id, returned_at)`, foreign key |
| `prisma/migrations/20261128060955_title_trigram` | `CREATE EXTENSION pg_trgm`, hapus `books_title_idx` (B-tree), buat `books_title_trgm_idx` (GIN trigram) |

Jalankan: `npm run setup` (berisi `prisma migrate deploy`, pembuatan `app_user`, lalu seed). Migrasi memakai `directUrl = ADMIN_DATABASE_URL` (owner), bukan `app_user`.

## Index dan kinerja

Tujuan: membuktikan index mempercepat akses (KUK 1.3) dan mengukur kinerja (KUK 4.2, 4.3). Hasil ditampilkan apa adanya, termasuk kasus saat index tidak membantu.

Catatan dari pelaksanaan UAT-29 (2026-11-28): tepat setelah `npm run seed:10k`, planner memilih Seq Scan (sekitar 3,6 ms), walaupun index ada. Penyebabnya dua. Index GIN menyimpan entri baru di antrean (pending list), dan statistik tabel belum diperbarui. Setelah `VACUUM ANALYZE books`, planner memilih Bitmap Index Scan (median 0,079 ms dari 3 kali, tanpa index 3,524 ms, pada 10.023 buku). Karena itu, `scripts/explain.sql` sekarang menjalankan `VACUUM ANALYZE books` lebih dulu.

### Index yang diuji

| Index | Query yang dilayani | Definisi |
|---|---|---|
| `books_title_trgm_idx` | Pencarian judul FR-03: `title ILIKE '%kata%'` | GIN, `gin_trgm_ops` (ekstensi `pg_trgm`) |
| `loans_user_id_returned_at_idx` | Hitung pinjaman aktif BR-01: `WHERE user_id = ? AND returned_at IS NULL` | B-tree `(user_id, returned_at)` |

Index B-tree biasa tidak bisa melayani `ILIKE '%kata%'` karena kata bisa ada di tengah judul. Trigram memecah judul menjadi potongan 3 huruf, sehingga pola dengan minimal 3 karakter bisa memakai index.

### Cara mengukur (dapat diulang)

Metode: tiga skrip di folder `scripts/`. Skrip tidak mengubah data. Perbandingan "tanpa index" memakai `DROP INDEX` di dalam transaksi yang di-`ROLLBACK`, jadi index kembali utuh.

```bash
# 1. Mulai dari database bersih
docker compose down -v && docker compose up -d && npm run setup

# 2. 10.000 buku (total 10.015 baris)
npm run seed:10k
docker compose exec -T db psql -U postgres -d perpustakaan -c "ANALYZE"
docker compose exec -T db psql -U postgres -d perpustakaan -v pola="'%kota kecil 1234%'" < scripts/explain.sql
docker compose exec -T db psql -U postgres -d perpustakaan -v pola="'%kota%'" < scripts/explain.sql
docker compose exec -T db psql -U postgres -d perpustakaan -v pola="'%x%'" < scripts/explain.sql
# (ulangi tiap baris 3 kali, ambil median "Execution Time")

# 3. 200.000 buku, 2.002 pengguna, 500.000 pinjaman
docker compose exec -T db psql -U postgres -d perpustakaan < scripts/seed-large.sql
# ulangi tiga perintah explain.sql di atas, 3 kali masing-masing

# 4. Hitung pinjaman aktif (500.000 baris loans)
docker compose exec -T db psql -U postgres -d perpustakaan < scripts/explain-loans.sql
```

`scripts/explain.sql` menjalankan `EXPLAIN ANALYZE` tiga kali per pola:

- **A**: dengan index, rencana pilihan planner.
- **B**: dengan index, `SET LOCAL enable_seqscan = off` (memaksa planner memakai index).
- **C**: tanpa index (`DROP INDEX` di transaksi, lalu `ROLLBACK`).

Tiga pola uji:

| Pola | Sifat | Baris cocok (10.015 / 200.015 baris) |
|---|---|---|
| `%kota kecil 1234%` | Panjang, sangat selektif | 1 / 1 |
| `%kota%` | Pendek (4 huruf), banyak cocok | 1.248 / 25.000 |
| `%x%` | 1 karakter, di bawah 3 huruf (tidak ada trigram) | 0 / 0 |

### Hasil: pencarian judul, 10.015 baris

Waktu eksekusi dalam milidetik (ms). Format: median (tiga ulangan).

| Pola | A. Dengan index, pilihan planner | B. Dengan index, dipaksa | C. Tanpa index |
|---|---|---|---|
| `%kota kecil 1234%` | **0,224** Bitmap Index Scan (0,206 / 0,270 / 0,224) | 0,081 Bitmap Index Scan (0,107 / 0,077 / 0,081) | **3,668** Seq Scan (3,668 / 3,779 / 3,551) |
| `%kota%` | **0,791** Bitmap Index Scan (0,791 / 0,713 / 0,792) | 0,643 Bitmap Index Scan (0,643 / 0,642 / 0,817) | **3,155** Seq Scan (3,155 / 3,087 / 3,754) |
| `%x%` | **3,052** Seq Scan (3,052 / 3,017 / 3,310) | 5,330 Bitmap Index Scan (5,590 / 4,742 / 5,330) | **3,229** Seq Scan (2,950 / 3,325 / 3,229) |

### Hasil: pencarian judul, 200.015 baris

| Pola | A. Dengan index, pilihan planner | B. Dengan index, dipaksa | C. Tanpa index |
|---|---|---|---|
| `%kota kecil 1234%` | **1,956** Bitmap Index Scan (1,845 / 2,220 / 1,956) | 1,292 Bitmap Index Scan (1,191 / 1,356 / 1,292) | **78,048** Seq Scan (76,141 / 78,048 / 78,492) |
| `%kota%` | **14,093** Bitmap Index Scan (14,360 / 14,093 / 14,082) | 13,589 Bitmap Index Scan (13,589 / 13,753 / 13,364) | **71,482** Seq Scan (70,419 / 71,482 / 75,140) |
| `%x%` | **64,978** Seq Scan (64,978 / 64,781 / 65,807) | 104,941 Bitmap Index Scan (106,326 / 104,941 / 104,699) | **65,013** Seq Scan (65,745 / 63,492 / 65,013) |

Kutipan rencana (200.015 baris, pola `%kota kecil 1234%`):

```
-- A (dengan index)
Bitmap Heap Scan on books  (actual time=1.870..1.870 rows=1 loops=1)
  ->  Bitmap Index Scan on books_title_trgm_idx  (actual time=1.862..1.862 rows=1 loops=1)
Execution Time: 1.956 ms
-- C (tanpa index)
Seq Scan on books  (actual time=0.484..78.479 rows=1 loops=1)
  Rows Removed by Filter: 200014
Execution Time: 78.492 ms
```

### Hasil: hitung pinjaman aktif, 500.000 baris `loans`

Query: `SELECT count(*) FROM loans WHERE user_id = 500 AND returned_at IS NULL` (3 baris cocok dari 500.000. Seluruh tabel punya 6.000 pinjaman aktif).

| | Rencana | Waktu eksekusi (ms), median (tiga ulangan) |
|---|---|---|
| Dengan `loans_user_id_returned_at_idx` | Index Only Scan | **0,080** (0,065 / 0,080 / 0,121) |
| Tanpa index | Parallel Seq Scan | **13,241** (12,800 / 13,417 / 13,241) |

### Kesimpulan yang jujur

1. **Pencarian selektif.** Index trigram mempercepat pencarian 16 kali pada 10.015 baris (3,668 ms menjadi 0,224 ms). Pada 200.015 baris, percepatannya 40 kali (78,048 ms menjadi 1,956 ms). Planner memilih index sendiri pada kedua ukuran. Pada 10.015 baris selisihnya hanya sekitar 3 ms, jadi pengguna tidak merasakannya. Pada 200.015 baris selisihnya 76 ms.
2. **Pola umum.** Jika pola cocok dengan banyak baris (`%kota%`, 12,5 persen baris), keuntungan index mengecil. Pada 200.015 baris: 14,093 ms dengan index dan 71,482 ms tanpa index (5 kali lebih cepat). Sebagian besar waktu dipakai membaca 25.000 baris hasil.
3. **Pola di bawah 3 karakter.** Trigram tidak bisa dipakai. Pada `%x%` planner memilih Seq Scan, dan itu keputusan yang benar: rencana yang dipaksa memakai index lebih lambat (5,330 ms dibanding 3,052 ms pada 10.015 baris, dan 104,941 ms dibanding 64,978 ms pada 200.015 baris). Pada kasus ini index tidak membantu dan waktu pencarian hanya sekitar 3 ms pada 10.015 baris. Ini sesuai dengan pengamatan awal bahwa pencarian satu karakter di 10.000 buku memakai Seq Scan.
4. **Hitung pinjaman aktif.** Index `(user_id, returned_at)` mengubah rencana dari Parallel Seq Scan (13,241 ms) menjadi Index Only Scan (0,080 ms). Itu sekitar 165 kali lebih cepat pada 500.000 baris. Query ini berjalan di setiap `POST /loans`, jadi manfaatnya langsung terasa.
5. **Batas pengukuran.** Pengukuran dilakukan di satu laptop, cache hangat, tanpa beban paralel, dengan data buatan yang polanya teratur. Angka mutlak akan berbeda di mesin lain. Yang bisa dipercaya adalah perbandingan relatif dan jenis rencana (Seq Scan atau Bitmap Index Scan). Tiga ulangan memberi median kasar, bukan statistik yang kuat.
6. **Pertanyaan umum asesor.** "Apakah index selalu dipakai?" Tidak. Planner memilih berdasarkan perkiraan biaya. Untuk tabel kecil atau pola yang terlalu pendek, Seq Scan lebih murah.

Dampak ke kriteria NFR-03 ([01-srs.md](01-srs.md)): terpenuhi untuk pola dengan 3 karakter atau lebih. Tidak terpenuhi dan tidak bisa dipenuhi trigram untuk pola 1 sampai 2 karakter.

### Jumlah statement per request (KUK 4.2)

| Endpoint | Statement ke database | Catatan |
|---|---|---|
| `POST /loans` | `BEGIN`, `SELECT` buku, `SELECT COUNT`, `UPDATE` stok, `INSERT` pinjaman, `COMMIT` | Tiga statement membaca atau menulis data, semuanya lewat index (primary key, `loans_user_id_returned_at_idx`). Stok memakai satu `UPDATE` bersyarat, bukan baca lalu tulis. |
| `POST /loans/:id/return` | `BEGIN`, `SELECT` pinjaman, `UPDATE` pinjaman bersyarat, `UPDATE` stok, `SELECT` pinjaman, `COMMIT` | `findUniqueOrThrow` di akhir membaca ulang baris untuk respons. |
| `GET /books?q=` | Satu `SELECT ... ILIKE` | Tanpa `LIMIT`: hasil pencarian umum bisa besar (25.000 baris pada `%kota%`). Belum ada paginasi. Lihat catatan di bawah. |
| `GET /reports/popular-books` | Satu `SELECT` agregat | `GROUP BY` seluruh `loans`. Belum diukur. |

Catatan keterbatasan: `GET /books` tidak memakai paginasi. Itu keputusan lingkup (tidak ada di SRS), tetapi pada data besar respons akan besar.

## Koneksi dan keamanan

Teknologi koneksi: Prisma Client dengan driver PostgreSQL bawaan Prisma, memakai connection URL dari environment. Prisma mengelola kumpulan koneksi (pool) sendiri.

`prisma/schema.prisma`:

```prisma
datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")       // app_user, dipakai aplikasi
  directUrl = env("ADMIN_DATABASE_URL") // owner, dipakai migrasi (prisma migrate)
}
```

`.env.example` (nilai contoh). `.env` asli tidak masuk Git:

```
POSTGRES_PASSWORD=admin_pass_contoh
APP_USER_PASSWORD=app_pass_contoh
ADMIN_DATABASE_URL=postgresql://postgres:admin_pass_contoh@127.0.0.1:5433/perpustakaan
DATABASE_URL=postgresql://app_user:app_pass_contoh@127.0.0.1:5433/perpustakaan
JWT_SECRET=ganti-dengan-rahasia-panjang
PORT=3000
```

| Kontrol | Penerapan | Bukti |
|---|---|---|
| Rahasia tidak di kode | Password dan `JWT_SECRET` hanya di `.env` | `.gitignore` berisi `.env` |
| Port database tertutup | Hanya `127.0.0.1` | `docker-compose.yml`: `"127.0.0.1:5433:5432"` |
| Hak minimum | Aplikasi memakai `app_user`, bukan `postgres` | `src/db.ts`, `prisma/sql/app-user.sql` |
| Dua URL | Migrasi dan seed lewat owner. Aplikasi lewat `app_user`. | `schema.prisma`, `prisma/seed.ts` |
| Password pengguna | bcrypt (`hash(password, 10)`) | `src/routes/auth.ts`. Kolom `password_hash` berawalan `$2b$`. |
| SQL injection | Query berparameter (Prisma). `$queryRaw` hanya template tag. | `src/routes/reports.ts` |
| Otorisasi | JWT 1 jam, role dicek middleware | `src/auth.ts` |

Bukti hash di database:

```
 email                 | awalan
 admin@perpus.test     | $2b$
 anggota@perpus.test   | $2b$
```

Middleware autentikasi dan role (`src/auth.ts`):

```ts
export const signToken = (u: AuthUser) =>
  jwt.sign({ id: u.id, role: u.role }, process.env.JWT_SECRET!, { expiresIn: "1h" }); // NFR-01

export function requireLogin(req, res, next) {
  const token = req.headers.authorization?.replace(/^Bearer /, "");
  if (!token) return res.status(401).json({ message: "Token tidak ada" });
  try {
    const p = jwt.verify(token, process.env.JWT_SECRET!) as AuthUser;
    req.user = { id: p.id, role: p.role };
    next();
  } catch {
    res.status(401).json({ message: "Token tidak valid atau kedaluwarsa" });
  }
}

export const requireRole = (role) => (req, res, next) =>
  req.user?.role === role ? next() : res.status(403).json({ message: `Hanya ${role} yang boleh` });
```

Pengukuran: selisih `exp - iat` pada token hasil login adalah 3600 detik.

Keterbatasan yang diketahui: koneksi ke database tidak memakai TLS (hanya localhost). Untuk database di jaringan lain, tambahkan `sslmode=require` pada URL. Tidak ada pembatasan laju (rate limit) untuk login.

## Hak pengguna

Dua pengguna database:

| User | Fungsi | Hak |
|---|---|---|
| `postgres` | Owner. Migrasi, seed, skrip ukur. | Penuh |
| `app_user` | Aplikasi saat berjalan | `SELECT, INSERT, UPDATE, DELETE` pada tabel. `USAGE, SELECT` pada sequence. Bukan superuser, tidak bisa membuat database atau role. |

`prisma/sql/app-user.sql` Owner menjalankannya lewat `scripts/app-user.ts`. Skrip mengganti `__APP_PASSWORD__` dengan `APP_USER_PASSWORD` dari `.env`:

```sql
IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'app_user') THEN
  CREATE ROLE app_user LOGIN PASSWORD '__APP_PASSWORD__';
END IF;

GRANT CONNECT ON DATABASE perpustakaan TO app_user;
GRANT USAGE ON SCHEMA public TO app_user;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO app_user;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO app_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO app_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT USAGE, SELECT ON SEQUENCES TO app_user;
```

Hak pada tabel `books` (`\dp books` sebagai owner). `arwd` berarti INSERT (a), SELECT (r), UPDATE (w), DELETE (d):

```
 Schema | Name  | Type  |     Access privileges
 public | books | table | postgres=arwdDxt/postgres+
        |       |       | app_user=arwd/postgres
```

Atribut role: `rolsuper = f`, `rolcreatedb = f`, `rolcreaterole = f`.

### Bukti: perintah DDL ditolak untuk `app_user`

Dijalankan 2026-11-28 lewat:

```bash
set -a; source .env; set +a
docker compose exec -T -e PGPASSWORD="$APP_USER_PASSWORD" db psql -h 127.0.0.1 -U app_user -d perpustakaan \
  -c "DROP TABLE books;" -c "CREATE TABLE x(i int);" -c "TRUNCATE books;" \
  -c "ALTER TABLE books ADD COLUMN z int;" -c "CREATE INDEX zz ON books(author);" \
  -c "SELECT count(*) FROM books;"
```

Hasil nyata:

```
ERROR:  must be owner of table books                 -- DROP TABLE books
ERROR:  permission denied for schema public          -- CREATE TABLE x(i int)
ERROR:  permission denied for table books            -- TRUNCATE books
ERROR:  must be owner of table books                 -- ALTER TABLE books ADD COLUMN z int
ERROR:  must be owner of table books                 -- CREATE INDEX zz ON books(author)
 count
-------
 200015                                              -- SELECT count(*) berhasil
```

Jadi `app_user` bisa membaca dan menulis data, tetapi tidak bisa mengubah struktur atau mengosongkan tabel.

### Hak di tingkat aplikasi (role JWT)

| Role | Boleh | Ditolak (403) |
|---|---|---|
| Tanpa token | `POST /auth/register`, `POST /auth/login`, `/docs` | semua endpoint lain (401) |
| MEMBER | `GET /books`, `POST /loans`, `POST /loans/:id/return` (pinjaman sendiri), `GET /loans/me` | `POST/PUT/DELETE /books`, `GET /loans`, `GET /reports/popular-books`, pengembalian pinjaman orang lain |
| ADMIN | `GET /books`, `POST/PUT/DELETE /books`, `GET /loans`, `GET /loans/me`, `POST /loans/:id/return` (pinjaman siapa pun), `GET /reports/popular-books` | `POST /loans` |

## Skenario pengujian

### Uji otomatis

`tests/api.test.ts` memakai `node:test` dan supertest. Tes berjalan ke database sungguhan lewat aplikasi Express (tanpa membuka port). Data tes dibuat sendiri dan dihapus di akhir.

Perintah: `npm test`.

| Suite | Tes | Memeriksa |
|---|---|---|
| auth | login berhasil mengembalikan token | FR-02, respons `{ token }` |
| auth | login gagal dengan password salah (401) | FR-02, ada `message` |
| books | MEMBER ditolak 403 pada `POST /books` | NFR-01, role |
| loans | pinjam berhasil: stok turun 1, jatuh tempo 7 hari | FR-07, BR-02, BR-03 |
| loans | pinjam gagal 409 saat stok 0 | BR-03 |
| loans | pinjam ke-4 yang masih aktif ditolak 409 | BR-01 |
| loans | kembalikan buku: stok naik 1, `returnedAt` terisi | FR-08, BR-03 |
| loans | 6 pinjaman paralel: tepat 3 berhasil | BR-01, kunci baris user |
| hapus buku (FR-06) | hapus dan pinjam bersamaan (20 kali): hanya 409+201 atau 204+404 | FR-06, BR-04, kunci baris buku |
| hapus buku (FR-06) | 409 saat masih dipinjam, 204 setelah dikembalikan, lalu 404 | FR-06 |
| hapus buku (FR-06) | anggota lain tidak boleh mengembalikan pinjaman orang lain (403) | FR-08 |
| endpoint lain | register membuat MEMBER (201), email ganda 409 | FR-01 |
| endpoint lain | cari judul tidak peka huruf besar-kecil | FR-03 |
| endpoint lain | ubah buku 200, id tidak ada 404 | FR-05 |
| endpoint lain | laporan buku populer berisi `bookId`, `title`, `totalLoans` (number) | FR-10 |
| endpoint lain | tanpa token 401, body tidak valid 400, keduanya `{ message }` | NFR-04 |
| perbaikan isu SRS v2.0 | pencarian tanpa hasil mengembalikan daftar kosong (200) | FR-03.4 |
| perbaikan isu SRS v2.0 | kembalikan peminjaman yang tidak ada ditolak 404 | FR-08.4 |
| perbaikan isu SRS v2.0 | kembali setelah jatuh tempo diterima tanpa denda (200) | FR-08.6, BR-05 |
| perbaikan isu SRS v2.0 | laporan hanya memuat buku yang pernah dipinjam | FR-10.4 |
| perbaikan isu SRS v2.0 | judul yang sama tidak bisa dipinjam dua kali sekaligus (409) | BR-06 |
| perbaikan isu SRS v2.0 | dua permintaan bersamaan atas judul yang sama, tepat satu berhasil | BR-06, kunci baris user |
| perbaikan isu SRS v2.0 | petugas mencatat pengembalian pinjaman anggota (200, stok naik) | FR-08.7 |
| perbaikan isu SRS v2.0 | petugas melihat semua peminjaman dan yang lewat jatuh tempo; anggota ditolak 403 | FR-12, FR-11 |
| perbaikan isu SRS v2.0 | urutan lewat jatuh tempo, urutan default, dan tampilan selesai | FR-12.2, FR-12.4 |
| perbaikan isu SRS v2.0 | buku yang dihapus tetap dihitung dalam laporan buku populer | FR-06.3, FR-10 |
| perbaikan isu SRS v2.0 | hapus buku menyimpan riwayat pinjaman; buku hilang dari katalog, ubah dan pinjam 404 | FR-06.3 |

Hapus buku dan pinjam buku sama-sama mengunci baris buku (`SELECT id FROM books WHERE id = ... FOR UPDATE`) di awal transaksi. Kedua proses jadi antre. Sebelum kunci ini ditambahkan, tes "hapus dan pinjam bersamaan" gagal dengan hasil `204+409`: buku sudah terhapus, tetapi peminjam mendapat pesan "Stok buku habis", bukan 404.

Hasil nyata `npm test` (2026-12-04, setelah perbaikan isu SRS v2.0 dan dua tes tambahan; dijalankan 3 kali, hasil sama):

```
# tests 27
# suites 6
# pass 27
# fail 0
# cancelled 0
# skipped 0
# todo 0
```

### Skrip UAT (curl) terhadap server berjalan

Skrip di [04-validasi-uat.md](04-validasi-uat.md) bagian 4 dijalankan sekali terhadap server (`npx tsx --env-file=.env src/server.ts`). Hasil per langkah:

| Kelompok | UAT | Status dan hasil teramati |
|---|---|---|
| Autentikasi | 01..05 | 201 (role MEMBER), 409, 400 (`email: Invalid input...`), role ADMIN dari body diabaikan lalu `POST /books` 403, token muncul, 401. Sesuai harapan. |
| Buku | 06..15 | 200, hasil `q=bUMI` memuat "Bumi Manusia" dan "Bumi", 401, 403, 400, 200, 404, 204, 409. Sesuai harapan. |
| Peminjaman | 16..19, 24 | 201 (stok 2 menjadi 1), 409 stok habis, pinjam ke-4 409 `Maksimal 3 pinjaman aktif`, ADMIN 403 `Hanya MEMBER yang boleh`, 3 baris di `/loans/me`. Sesuai harapan. |
| Pengembalian | 21..23 | 403 (pemilik lain), 200 (`returnedAt` terisi, tanpa field denda), 409 (kembali dua kali). Sesuai harapan. |
| Balapan | 20 | Satu kali di skrip, lalu 10 ulangan: tiap ulangan satu 201 dan satu 409, stok akhir 0. 10 dari 10 sesuai harapan. |
| Laporan | 25..26 | 200 dan 403. Sesuai harapan. |
| Non-fungsional | 27, 28 | Hash `$2b$`, `exp - iat` = 3600, DDL `app_user` ditolak (lihat bagian Hak pengguna). Sesuai harapan. |
| Non-fungsional | 29 | Lihat bagian "Index dan kinerja". |

Ini hasil uji pengembang. Kolom "Lulus/Gagal" resmi di dokumen UAT diisi dalam sesi UAT bersama pemangku kepentingan.

### Skenario yang belum ada di uji otomatis

- Pinjam paralel (UAT-20) diuji lewat skrip curl, bukan `npm test`.
- Hapus buku dengan riwayat pinjaman (FR-06.3): sejak 2026-12-04 diuji otomatis ("hapus buku menyimpan riwayat pinjaman") dan lewat skrip UAT-38.
- Dua tes tambahan (urutan dan tampilan FR-12, laporan setelah hapus buku) diperiksa dengan sengaja merusak kodenya: membalik urutan jatuh tempo dan menyaring buku terhapus dari laporan. Keduanya gagal seperti seharusnya, lalu kode dikembalikan.
- Batas atas 3 pinjaman pada permintaan paralel dari anggota yang sama: diuji oleh tes "6 pinjaman paralel" (lihat bagian "Operasi data").
