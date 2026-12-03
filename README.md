# REST API Peminjaman Buku Perpustakaan

Proyek portofolio uji kompetensi BNSP skema Backend Developer. Hanya API (tanpa tampilan). Demo lewat Swagger UI.
Stack: Node.js 22, TypeScript (`tsx`), Express 5, Prisma 6, PostgreSQL 16 (Docker), JWT, zod.

## Prasyarat
- Node.js 22 dan npm
- Docker (Docker Compose)

## Menjalankan dari nol
```
copy .env.example .env      # (Linux/macOS: cp)  lalu ubah password bila perlu
docker compose up -d
npm install
npm run setup
```
`npm run setup` menjalankan migrasi, membuat `app_user` (hak minimum, lihat `prisma/sql/app-user.sql`), dan mengisi data awal.
Migrasi dan seed memakai `ADMIN_DATABASE_URL` (owner). Aplikasi memakai `DATABASE_URL` (`app_user`).

## Perintah
- `npm run dev` : jalankan server (auto-reload) di http://localhost:3000
- `npm test` : tes integrasi (butuh database berjalan dan sudah di-setup)
- `npm run seed:10k` : tambah 10.000 buku palsu untuk uji kinerja
- `scripts/explain.sql`, `scripts/explain-loans.sql`, `scripts/seed-large.sql` : ukur kinerja index. Perintah ada di [docs/06-akses-basis-data.md](docs/06-akses-basis-data.md)

## Swagger UI
http://localhost:3000/docs (klik Authorize, tempel token dari `POST /auth/login`)

## Akun seed
| Email | Password | Role |
|---|---|---|
| admin@perpus.test | admin123 | ADMIN |
| anggota@perpus.test | anggota123 | MEMBER |

## Dokumentasi
Lihat folder [docs/](docs/) (SRS, arsitektur, UAT, akses basis data, dan lainnya). Spesifikasi lengkap ada di [SPEC.md](SPEC.md).
