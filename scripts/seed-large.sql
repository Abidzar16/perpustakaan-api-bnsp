-- Data besar untuk uji kinerja. Jalankan sebagai owner, setelah `npm run seed:10k`:
--   docker compose exec -T db psql -U postgres -d perpustakaan < scripts/seed-large.sql
-- Menambah 190.000 buku (total sekitar 200.000), 2.000 pengguna, dan 500.000 pinjaman
-- (250 per pengguna, 3 di antaranya masih aktif). Data ini palsu; hapus dengan `docker compose down -v`.
INSERT INTO books (title, author, isbn, stock)
SELECT (ARRAY['Dasar','Rahasia','Sejarah','Seni','Kisah','Panduan','Petualangan','Dunia'])[i % 8 + 1] || ' ' ||
       (ARRAY['Hutan','Laut','Kota','Bintang','Pemrograman','Dapur','Gunung','Malam'])[(i / 8) % 8 + 1] || ' ' ||
       (ARRAY['Nusantara','Modern','Kuno','Kecil','Besar','Terakhir','Pertama','Ajaib'])[(i / 64) % 8 + 1] || ' ' || (i + 100000),
       'Penulis ' || (i % 500), 'BIG-' || i, i % 5
FROM generate_series(0, 189999) AS i;

INSERT INTO users (name, email, password_hash, role)
SELECT 'Fake ' || i, 'fake' || i || '@perpus.test', 'x', 'MEMBER' FROM generate_series(1, 2000) AS i;

INSERT INTO loans (user_id, book_id, borrowed_at, due_at, returned_at)
SELECT u.id, b.ids[(u.id * 131 + n * 7919) % 10000 + 1],
       now() - interval '30 days', now() - interval '23 days',
       CASE WHEN n < 3 THEN NULL ELSE now() - interval '25 days' END
FROM (SELECT id FROM users WHERE email LIKE 'fake%') u, generate_series(0, 249) AS n,
     (SELECT array_agg(id ORDER BY id) AS ids FROM (SELECT id FROM books ORDER BY id LIMIT 10000) s) b;

ANALYZE;
