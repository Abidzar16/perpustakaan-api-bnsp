-- Jalankan: docker compose exec -T db psql -U postgres -d perpustakaan < scripts/explain-loans.sql
-- Prasyarat: data besar dari scripts/seed-large.sql. Ulangi 3 kali dan ambil median "Execution Time".
-- Query hitung pinjaman aktif (BR-01) seperti di src/routes/loans.ts.
\echo === Jumlah baris loans
SELECT count(*) FROM loans;

\echo === A. Dengan index loans_user_id_returned_at_idx
EXPLAIN ANALYZE SELECT count(*) FROM loans WHERE user_id = 500 AND returned_at IS NULL;

\echo === B. Tanpa index (DROP INDEX di dalam transaksi, lalu ROLLBACK)
BEGIN;
DROP INDEX loans_user_id_returned_at_idx;
EXPLAIN ANALYZE SELECT count(*) FROM loans WHERE user_id = 500 AND returned_at IS NULL;
ROLLBACK;
