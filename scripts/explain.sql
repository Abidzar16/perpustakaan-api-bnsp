-- Jalankan (pola selektif): docker compose exec -T db psql -U postgres -d perpustakaan -v pola="'%kota kecil 1234%'" < scripts/explain.sql
-- Pola umum (banyak cocok):  ... -v pola="'%kota%'" ...
-- Ulangi 3 kali dan ambil median "Execution Time". Query sama dengan yang dihasilkan Prisma
-- (contains + mode insensitive => ILIKE). Skrip ini tidak mengubah data (DROP INDEX di-ROLLBACK).
-- Setelah insert massal, index GIN menyimpan entri baru di antrean (pending list) dan
-- statistik tabel masih lama, sehingga planner memilih Seq Scan. VACUUM mengosongkan
-- antrean itu, ANALYZE memperbarui statistik.
VACUUM ANALYZE books;

\echo === Jumlah baris books
SELECT count(*) FROM books;

\echo === A. Dengan index books_title_trgm_idx, rencana pilihan planner
EXPLAIN ANALYZE SELECT * FROM books WHERE title ILIKE :pola;

\echo === B. Dengan index, Seq Scan dimatikan (memaksa planner memakai index)
BEGIN;
SET LOCAL enable_seqscan = off;
EXPLAIN ANALYZE SELECT * FROM books WHERE title ILIKE :pola;
ROLLBACK;

\echo === C. Tanpa index (DROP INDEX di dalam transaksi, lalu ROLLBACK)
BEGIN;
DROP INDEX books_title_trgm_idx;
EXPLAIN ANALYZE SELECT * FROM books WHERE title ILIKE :pola;
ROLLBACK;
