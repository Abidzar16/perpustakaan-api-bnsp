-- FR-06.3: menghapus buku mengarsipkannya, riwayat peminjaman tidak ikut terhapus (IT-05).
ALTER TABLE "books" ADD COLUMN "deleted_at" TIMESTAMP(3);
