import { Router } from "express";
import { z } from "zod";
import { prisma } from "../db.js";
import { requireLogin, requireRole } from "../auth.js";
import { HttpError } from "../errors.js";

export const booksRouter = Router();
booksRouter.use(requireLogin);

const bookSchema = z.object({
  title: z.string().min(1),
  author: z.string().min(1),
  isbn: z.string().min(1),
  stock: z.number().int().min(0),
});
const idOf = (s: unknown) => z.coerce.number().int().positive().parse(s);
const notDeleted = { deletedAt: null }; // buku yang diarsipkan tidak tampil di katalog

// FR-03
booksRouter.get("/", async (req, res) => {
  const q = typeof req.query.q === "string" ? req.query.q : undefined;
  const books = await prisma.book.findMany({
    where: q ? { ...notDeleted, title: { contains: q, mode: "insensitive" } } : notDeleted,
    orderBy: { id: "asc" },
  });
  res.json(books);
});

// FR-04
booksRouter.post("/", requireRole("ADMIN"), async (req, res) => {
  const data = bookSchema.parse(req.body);
  res.status(201).json(await prisma.book.create({ data }));
});

// FR-05 (buku yang sudah dihapus dianggap tidak ada -> 404 lewat P2025)
booksRouter.put("/:id", requireRole("ADMIN"), async (req, res) => {
  const data = bookSchema.parse(req.body);
  res.json(await prisma.book.update({ where: { id: idOf(req.params.id), ...notDeleted }, data }));
});

// FR-06: hapus = arsipkan. Riwayat pinjaman tetap ada, sehingga laporan FR-10 tetap utuh (IT-05).
booksRouter.delete("/:id", requireRole("ADMIN"), async (req, res) => {
  const id = idOf(req.params.id);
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
});
