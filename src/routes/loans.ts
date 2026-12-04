import { Router } from "express";
import { z } from "zod";
import { prisma } from "../db.js";
import { requireLogin, requireRole } from "../auth.js";
import { HttpError } from "../errors.js";

export const loansRouter = Router();
loansRouter.use(requireLogin);

const MAX_ACTIVE = 3; // BR-01
const LOAN_DAYS = 7; // BR-02

// FR-12: petugas memantau peminjaman. ?status=active|overdue|returned (tanpa status = semua).
const statusSchema = z.enum(["active", "overdue", "returned"]).optional();
loansRouter.get("/", requireRole("ADMIN"), async (req, res) => {
  const status = statusSchema.parse(req.query.status);
  const where =
    status === "active"
      ? { returnedAt: null }
      : status === "overdue"
        ? { returnedAt: null, dueAt: { lt: new Date() } }
        : status === "returned"
          ? { returnedAt: { not: null } }
          : {};
  const loans = await prisma.loan.findMany({
    where,
    include: {
      user: { select: { id: true, name: true, email: true } },
      book: { select: { title: true } },
    },
    orderBy: status === "overdue" ? { dueAt: "asc" } : { id: "desc" },
  });
  res.json(loans);
});

// FR-09 (didaftarkan sebelum "/:id/..." agar tidak tertukar)
loansRouter.get("/me", async (req, res) => {
  const loans = await prisma.loan.findMany({
    where: { userId: req.user!.id },
    include: { book: { select: { title: true } } },
    orderBy: { id: "desc" },
  });
  res.json(loans);
});

// FR-07
loansRouter.post("/", requireRole("MEMBER"), async (req, res) => {
  const { bookId } = z.object({ bookId: z.number().int().positive() }).parse(req.body);
  const userId = req.user!.id;

  // BR-04: cek buku, cek batas, kurangi stok, insert loan = satu transaksi.
  const loan = await prisma.$transaction(async (tx) => {
    // Kunci baris buku dulu (urutan kunci: buku lalu user), supaya hapus buku paralel antre (FR-06).
    // Buku yang sudah dihapus (diarsipkan) dianggap tidak ada.
    const book = await tx.$queryRaw<{ id: number }[]>`
      SELECT id FROM books WHERE id = ${bookId} AND deleted_at IS NULL FOR UPDATE`;
    if (book.length === 0) throw new HttpError(404, "Buku tidak ditemukan");

    // Kunci baris user: pinjaman paralel dari user yang sama antre di sini,
    // sehingga hitungan pinjaman aktif di bawah tidak bisa basi (BR-01, BR-06).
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
  res.status(201).json(loan);
});

// FR-08: anggota mengembalikan pinjamannya sendiri; petugas boleh mencatat pengembalian siapa pun (FR-08.7).
loansRouter.post("/:id/return", async (req, res) => {
  const id = z.coerce.number().int().positive().parse(req.params.id);
  const loan = await prisma.$transaction(async (tx) => {
    const found = await tx.loan.findUnique({ where: { id } });
    if (!found) throw new HttpError(404, "Pinjaman tidak ditemukan");
    if (req.user!.role === "MEMBER" && found.userId !== req.user!.id) {
      throw new HttpError(403, "Bukan pinjaman Anda");
    }
    // update bersyarat: pengembalian ganda tidak menambah stok dua kali
    const done = await tx.loan.updateMany({ where: { id, returnedAt: null }, data: { returnedAt: new Date() } });
    if (done.count === 0) throw new HttpError(409, "Buku sudah dikembalikan");
    await tx.book.update({ where: { id: found.bookId }, data: { stock: { increment: 1 } } });
    return tx.loan.findUniqueOrThrow({ where: { id } });
  });
  res.json(loan);
});
