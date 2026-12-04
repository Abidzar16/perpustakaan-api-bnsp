# Rancangan Arsitektur Perangkat Lunak

Unit J.62SAD00.011.1. Sistem: REST API Peminjaman Buku Perpustakaan. Spesifikasi: [01-srs.md](01-srs.md). Peta KUK: [00-matriks-kuk.md](00-matriks-kuk.md).

Dokumen ini menjelaskan apa yang kode lakukan sekarang. Setiap klaim bisa dicek di file yang disebut.

## Gaya arsitektur

Sistem memakai tiga gaya yang saling melengkapi:

| Gaya | Penerapan | Bukti |
|---|---|---|
| Client-server | Klien (Swagger UI, curl, aplikasi lain) memanggil API lewat HTTP. API memanggil database lewat TCP. | `src/server.ts`, `docker-compose.yml` |
| REST berlapis (layered) | Tiap request melewati lapisan yang tetap urutannya: middleware, route, akses data. Lapisan atas hanya memanggil lapisan di bawahnya. | `src/app.ts`, `src/routes/`, `src/auth.ts`, `src/db.ts` |
| Stateless | Server tidak menyimpan sesi. Identitas pengguna ada di JWT yang ikut setiap request. | `src/auth.ts` |

Alasan memilih gaya berlapis: sistem kecil, satu developer, satu tim. Lapisan memisahkan tanggung jawab tanpa biaya tambahan seperti microservice. Memisahkan aturan akses (middleware) dari aturan bisnis (route) juga membuat tiap bagian mudah diuji.

Lapisan dan tanggung jawabnya:

| Lapisan | File | Tanggung jawab |
|---|---|---|
| Entri | `src/server.ts` | Membaca `PORT`, menjalankan `app.listen`. |
| Aplikasi | `src/app.ts` | Memasang `express.json()`, Swagger UI `/docs`, router, dan satu error handler. |
| Keamanan | `src/auth.ts` | `requireLogin` memeriksa JWT. `requireRole` memeriksa role. `signToken` membuat JWT 1 jam. |
| Route (logika bisnis) | `src/routes/auth.ts`, `books.ts`, `loans.ts`, `reports.ts` | Validasi input dengan zod, aturan bisnis BR-01..BR-06, panggilan Prisma. |
| Akses data | `src/db.ts` | Satu `PrismaClient` yang memakai `DATABASE_URL` (`app_user`). |
| Penyimpanan | PostgreSQL 16 | Tabel `users`, `books`, `loans`, index, foreign key. |

Error ditangani di satu tempat: error handler di `src/app.ts`. Handler mengubah error zod menjadi 400, `HttpError` menjadi status bisnis (404, 409), kode Prisma `P2002` menjadi 409, `P2025` menjadi 404, dan sisanya menjadi 500. Bentuk respons selalu `{ "message": "..." }`.

## Data-centered

Gaya data-centered berarti satu penyimpanan data bersama menjadi pusat sistem. Komponen lain membaca dan menulis ke sana.

Di sistem ini pusatnya PostgreSQL. Satu database `perpustakaan` menyimpan semua status: akun, buku, stok, dan pinjaman. API tidak menyimpan status apa pun di memori. Karena itu:

- Beberapa proses API bisa berjalan bersamaan dan tetap melihat data yang sama.
- Kebenaran data dijaga di database, bukan di kode klien. Contoh:
  - `email` dan `isbn` unik (unique index). Duplikat ditolak database dengan kode `P2002`.
  - Foreign key `loans.user_id` dan `loans.book_id` memakai `ON DELETE RESTRICT`. Database menolak menghapus buku atau pengguna yang masih dirujuk pinjaman.
  - Pengurangan stok memakai satu perintah bersyarat `UPDATE books SET stock = stock - 1 WHERE id = ? AND stock > 0`. Database yang memutuskan, sehingga dua pinjaman paralel tidak membuat stok minus.
  - Cek batas 3 pinjaman, pengurangan stok, dan insert pinjaman berjalan dalam satu transaksi (BR-04).
- Laporan buku populer dihitung di database dengan SQL mentah (`GROUP BY`, `ORDER BY`, `LIMIT`), bukan di kode (`src/routes/reports.ts`).

Batas yang perlu diketahui: tidak ada `CHECK (stock >= 0)` di database. Stok tidak minus karena dua hal: zod menolak `stock` negatif pada input buku (`min(0)`), dan pengurangan stok bersyarat `stock > 0`. Menambah `CHECK` sebagai pengaman kedua adalah perbaikan lanjutan.

## Struktur umum

Diagram komponen:

```mermaid
flowchart LR
  C["Klien<br/>Swagger UI / curl"]
  subgraph API["Proses API: Node.js 22 + Express 5"]
    direction TB
    S["server.ts<br/>listen PORT"]
    A["app.ts<br/>express.json, /docs, router, error handler"]
    M["auth.ts<br/>requireLogin, requireRole, signToken"]
    R1["routes/auth.ts<br/>register, login"]
    R2["routes/books.ts<br/>CRUD buku"]
    R3["routes/loans.ts<br/>pinjam, kembali, pinjaman saya, pantau"]
    R4["routes/reports.ts<br/>buku populer"]
    D["db.ts<br/>PrismaClient (app_user)"]
    S --> A
    A --> R1 & R2 & R3 & R4
    R2 & R3 & R4 -. dipasang di depan .-> M
    R1 & R2 & R3 & R4 --> D
  end
  subgraph DB["Container Docker: PostgreSQL 16"]
    P[("perpustakaan<br/>users, books, loans")]
  end
  C -- "HTTP + JSON<br/>Bearer JWT" --> A
  D -- "TCP 127.0.0.1:5433" --> P
```

Struktur folder dan hubungannya dengan diagram:

```
src/
  server.ts          entri, app.listen
  app.ts             rakit middleware, router, error handler
  auth.ts            JWT dan cek role
  db.ts              PrismaClient
  openapi.ts         dokumentasi OpenAPI untuk /docs
  routes/
    auth.ts          FR-01, FR-02
    books.ts         FR-03..FR-06
    loans.ts         FR-07..FR-09, FR-12
    reports.ts       FR-10
prisma/
  schema.prisma      model data (sumber kebenaran skema)
  migrations/        DDL hasil Prisma Migrate
  sql/app-user.sql   pembuatan app_user dan GRANT
  seed.ts            akun dan buku awal
scripts/             app-user.ts, seed-10k.ts, seed-large.sql, explain*.sql
tests/api.test.ts    tes integrasi (supertest)
```

Aturan ketergantungan: route boleh memakai `auth.ts` dan `db.ts`. `auth.ts` tidak memakai route. `db.ts` tidak memakai apa pun dari aplikasi. `HttpError` ada di `src/errors.ts`. Route melemparnya, dan error handler di `src/app.ts` mengubahnya menjadi respons `{ message }`.

Pemasangan middleware per route:

| Router | Middleware |
|---|---|
| `/auth` | Tidak ada (publik) |
| `/books` | `requireLogin` untuk semua. `requireRole("ADMIN")` untuk POST, PUT, DELETE. |
| `/loans` | `requireLogin` untuk semua. `requireRole("MEMBER")` untuk POST `/`. `requireRole("ADMIN")` untuk GET `/`. POST `/:id/return` terbuka untuk MEMBER pemilik dan ADMIN (dicek di route). |
| `/reports` | `requireLogin` lalu `requireRole("ADMIN")` |
| `/docs` | Tidak ada (Swagger UI publik) |

## Sistem terdistribusi

Jawaban jujur: sistem ini **bukan** sistem terdistribusi dalam arti penuh. Tidak ada banyak node API, tidak ada replikasi data, tidak ada layanan terpisah per fungsi. Yang ada adalah pemisahan tiga proses yang berkomunikasi lewat jaringan:

| Proses | Teknologi | Lokasi | Protokol |
|---|---|---|---|
| Klien | Swagger UI, curl, aplikasi lain | Browser atau terminal | HTTP/1.1 dan JSON ke API (port 3000) |
| API | Node.js 22, Express 5, Prisma | Proses di host (`npm run dev`) | TCP ke database |
| Database | PostgreSQL 16 | Container Docker, service `db` | TCP 5432 di container, dipetakan ke `127.0.0.1:5433` di host |

Konfigurasi koneksi ada di `docker-compose.yml` (`ports: "127.0.0.1:5433:5432"`) dan `.env` (`DATABASE_URL=postgresql://app_user:...@127.0.0.1:5433/perpustakaan`). Port database hanya terbuka di localhost, jadi komputer lain tidak bisa menjangkaunya (NFR-02).

Akibat pemisahan ini:

- API dan database bisa dimulai, dihentikan, dan diganti terpisah.
- Kegagalan database terlihat di API sebagai error 500 (`Terjadi kesalahan server`). Tidak ada percobaan ulang otomatis.
- Setiap request membawa semua informasi yang dibutuhkan (JWT), jadi API stateless.

Cara skala yang mungkin, belum dikerjakan:

```mermaid
flowchart LR
  C1[Klien] --> LB["Load balancer"]
  C2[Klien] --> LB
  LB --> A1["API replika 1"]
  LB --> A2["API replika 2"]
  A1 --> DB[("PostgreSQL")]
  A2 --> DB
```

- Jalankan beberapa replika API di belakang load balancer. Ini aman karena API stateless dan semua replika memakai `JWT_SECRET` yang sama.
- Aturan stok tetap benar pada banyak replika, karena dijaga transaksi dan update bersyarat di PostgreSQL (bukan di memori proses).
- Titik sempit ada di database. Langkah berikutnya: connection pooler (misal PgBouncer), replika baca untuk laporan, dan cache.
- Syarat tambahan: JWT_SECRET dikelola di secret manager, dan `prisma migrate deploy` dijalankan sekali per rilis, bukan oleh tiap replika.

## Arsitektur database

Database: PostgreSQL 16, nama `perpustakaan`. Skema ada di `prisma/schema.prisma`. DDL ada di `prisma/migrations/`.

ERD (sama dengan `schema.prisma`):

```mermaid
erDiagram
  users ||--o{ loans : "meminjam"
  books ||--o{ loans : "dipinjam"
  users {
    int id PK
    string name
    string email UK
    string password_hash
    Role role "ADMIN atau MEMBER"
    datetime created_at
  }
  books {
    int id PK
    string title
    string author
    string isbn UK
    int stock
    datetime created_at
    datetime deleted_at "null = masih di katalog"
  }
  loans {
    int id PK
    int user_id FK
    int book_id FK
    datetime borrowed_at
    datetime due_at
    datetime returned_at "null = masih dipinjam"
  }
```

Relasi dan constraint (dari migrasi `20261128060630_init`):

| Objek | Definisi |
|---|---|
| Primary key | `id SERIAL` di tiga tabel |
| Unique | `users.email` (`users_email_key`), `books.isbn` (`books_isbn_key`) |
| Foreign key | `loans.user_id -> users.id`, `loans.book_id -> books.id`, keduanya `ON DELETE RESTRICT ON UPDATE CASCADE` |
| Tipe enum | `Role` = `ADMIN`, `MEMBER` |
| Default | `created_at` dan `borrowed_at` = `CURRENT_TIMESTAMP` |
| Nullable | `loans.returned_at` (null berarti pinjaman masih aktif) dan `books.deleted_at` (null berarti buku masih di katalog). |

Index:

| Index | Tabel dan kolom | Alasan |
|---|---|---|
| `books_title_trgm_idx` (GIN, `gin_trgm_ops`) | `books(title)` | Pencarian `ILIKE '%kata%'` (FR-03). Dibuat di migrasi `20261128060955_title_trigram` dan menggantikan index B-tree `books_title_idx`, yang tidak bisa melayani pencarian di tengah kata. |
| `loans_user_id_returned_at_idx` | `loans(user_id, returned_at)` | Hitung pinjaman aktif per anggota (BR-01). |
| `users_email_key`, `books_isbn_key` | unique | Login dan cek duplikat. |

Hasil ukur index ada di [06-akses-basis-data.md](06-akses-basis-data.md), bagian "Index dan kinerja".

Pengguna database:

| User | Dipakai oleh | Hak |
|---|---|---|
| `postgres` (owner) | Migrasi, seed, skrip uji kinerja (`ADMIN_DATABASE_URL`) | Penuh |
| `app_user` | Aplikasi saat berjalan (`DATABASE_URL`) | `SELECT, INSERT, UPDATE, DELETE` pada tabel. `USAGE, SELECT` pada sequence. Tidak ada DDL. |

Catatan perilaku: `DELETE /books/:id` tidak menghapus baris. Buku diarsipkan dengan mengisi `books.deleted_at`, sehingga hilang dari katalog tetapi riwayat pinjamannya tetap ada dan tetap dihitung di laporan buku populer (FR-06.3, SRS v2.0 IT-05). Jika masih ada pinjaman aktif, API menjawab 409 sebelum mengubah apa pun. Foreign key `RESTRICT` tetap menjaga agar baris `loans` tidak pernah kehilangan bukunya.

## Data-flow

Aliran data utama: `POST /loans` (FR-07). Inilah satu-satunya alur yang memakai transaksi multi-langkah untuk penulisan.

```mermaid
sequenceDiagram
  autonumber
  actor K as Klien (MEMBER)
  participant E as Express (app.ts)
  participant Au as auth.ts
  participant L as routes/loans.ts
  participant P as Prisma ($transaction)
  participant DB as PostgreSQL

  K->>E: POST /loans {bookId} + Bearer JWT
  E->>E: express.json() mem-parse body
  E->>Au: requireLogin
  Au-->>E: req.user = {id, role} (atau 401)
  E->>Au: requireRole("MEMBER")
  Au-->>E: lanjut (atau 403)
  E->>L: handler POST /
  L->>L: zod: bookId bilangan bulat positif (atau 400)
  L->>P: prisma.$transaction(tx => ...)
  P->>DB: BEGIN
  P->>DB: SELECT id FROM books WHERE id = bookId AND deleted_at IS NULL FOR UPDATE
  DB-->>P: baris buku terkunci (atau kosong: HttpError 404)
  P->>DB: SELECT id FROM users WHERE id = userId FOR UPDATE
  DB-->>P: baris user terkunci
  P->>DB: SELECT COUNT(*) FROM loans WHERE user_id AND returned_at IS NULL
  DB-->>P: jumlah aktif (jika >= 3: HttpError 409)
  P->>DB: SELECT COUNT(*) FROM loans WHERE user_id AND book_id AND returned_at IS NULL
  DB-->>P: jumlah aktif judul ini (jika > 0: HttpError 409, BR-06)
  P->>DB: UPDATE books SET stock = stock - 1 WHERE id AND stock > 0
  DB-->>P: jumlah baris berubah (jika 0: HttpError 409)
  P->>DB: INSERT INTO loans (user_id, book_id, due_at = sekarang + 7 hari)
  DB-->>P: baris pinjaman
  P->>DB: COMMIT (atau ROLLBACK jika ada error)
  P-->>L: loan
  L-->>K: 201 + JSON pinjaman
```

Penjelasan langkah:

1. Klien mengirim JSON dan token. Express mem-parse body.
2. `requireLogin` memverifikasi tanda tangan dan masa berlaku JWT (`JWT_SECRET`). Gagal: 401.
3. `requireRole("MEMBER")` membandingkan `role` di token. ADMIN menerima 403.
4. Route memvalidasi body dengan zod. Gagal: 400.
5. Semua pembacaan dan penulisan data berjalan dalam satu transaksi. Error apa pun (`HttpError` atau error database) membatalkan seluruh transaksi (`ROLLBACK`). Tidak ada pinjaman setengah jadi dan stok tidak berubah.
6. Error ditangkap error handler di `app.ts` dan diubah menjadi `{ "message": "..." }`.

Aliran data ringkas untuk endpoint lain:

| Endpoint | Aliran |
|---|---|
| `POST /auth/login` | body -> zod -> `findUnique(email)` -> `bcrypt.compare` -> `signToken` -> `{ token }` |
| `GET /books?q=` | JWT -> `findMany({ title contains, mode insensitive })` -> SQL `ILIKE '%q%'` -> array buku |
| `POST /loans/:id/return` | JWT MEMBER atau ADMIN -> transaksi: cari pinjaman (404), MEMBER bukan pemilik (403), `updateMany WHERE returned_at IS NULL` (0 baris: 409), stok +1 -> pinjaman |
| `DELETE /books/:id` | JWT ADMIN -> transaksi: kunci buku yang belum diarsipkan (404), hitung pinjaman aktif (409 jika ada), isi `deleted_at` -> 204 |
| `GET /loans?status=` | JWT ADMIN -> zod `status` (400) -> `findMany` dengan data anggota dan judul -> array pinjaman |
| `GET /reports/popular-books` | JWT ADMIN -> `$queryRaw` `JOIN` + `GROUP BY` + `LIMIT 10` -> `[{ bookId, title, totalLoans }]` |

## Sistem operasi

| Komponen | Lingkungan jalan |
|---|---|
| Host pengembangan | Windows 11. Node.js 22 dan Docker Desktop terpasang. API berjalan sebagai proses Node di host. |
| Database | Container `postgres:16` (Debian, Linux). Data ada di volume Docker `pgdata`. |
| Aplikasi | Node.js 22 dengan `tsx` (tanpa langkah build). Kode tidak memakai API khusus sistem operasi. |

Penjelasan:

- Database selalu berjalan di Linux (di dalam container), apa pun sistem operasi host. Versi PostgreSQL dan konfigurasi sama di semua mesin.
- API berjalan di host. Pengujian dilakukan di Windows 11. Kode memakai jalur file relatif dan `node:fs`, jadi seharusnya jalan juga di Linux dan macOS. Hal itu belum diuji di sini.
- Skrip `npm run setup` memakai `prisma migrate deploy`, `tsx`, dan `prisma db execute` lewat shell. Skrip ini diuji di Windows 11.
- Port: API di 3000 (`PORT`), database di `127.0.0.1:5433`.
- Untuk produksi, API juga bisa dibungkus container (Dockerfile). Itu belum dibuat dan di luar lingkup tugas ini.
