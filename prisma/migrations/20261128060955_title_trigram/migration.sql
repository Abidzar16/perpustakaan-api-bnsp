-- Pencarian "contains" (ILIKE %x%) tidak bisa memakai B-tree; pakai trigram GIN (NFR-03).
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- DropIndex
DROP INDEX "books_title_idx";

-- CreateIndex
CREATE INDEX "books_title_trgm_idx" ON "books" USING GIN ("title" gin_trgm_ops);
