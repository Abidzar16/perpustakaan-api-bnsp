import { Router } from "express";
import { prisma } from "../db.js";
import { requireLogin, requireRole } from "../auth.js";

export const reportsRouter = Router();

// FR-10: SQL mentah (JOIN + GROUP BY + ORDER BY + LIMIT)
reportsRouter.get("/popular-books", requireLogin, requireRole("ADMIN"), async (_req, res) => {
  const rows = await prisma.$queryRaw<{ bookId: number; title: string; totalLoans: bigint }[]>`
    SELECT b.id AS "bookId", b.title, COUNT(l.id) AS "totalLoans"
    FROM books b
    JOIN loans l ON l.book_id = b.id
    GROUP BY b.id, b.title
    ORDER BY "totalLoans" DESC, b.id
    LIMIT 10`;
  // COUNT bertipe bigint, JSON tidak bisa membawanya -> ubah ke number
  res.json(rows.map((r) => ({ ...r, totalLoans: Number(r.totalLoans) })));
});
