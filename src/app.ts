import express, { type NextFunction, type Request, type Response } from "express";
import swaggerUi from "swagger-ui-express";
import { Prisma } from "@prisma/client";
import { ZodError } from "zod";
import { openapi } from "./openapi.js";
import { authRouter } from "./routes/auth.js";
import { booksRouter } from "./routes/books.js";
import { HttpError } from "./errors.js";
import { loansRouter } from "./routes/loans.js";
import { reportsRouter } from "./routes/reports.js";

export const app = express();
app.use(express.json());
app.use("/docs", swaggerUi.serve, swaggerUi.setup(openapi));
app.use("/auth", authRouter);
app.use("/books", booksRouter);
app.use("/loans", loansRouter);
app.use("/reports", reportsRouter);

// Semua error dijadikan { message } (Express 5 meneruskan error async ke sini).
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof ZodError) {
    return res.status(400).json({ message: err.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ") });
  }
  if (err instanceof HttpError) return res.status(err.status).json({ message: err.message });
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2002") return res.status(409).json({ message: "Data duplikat (email/ISBN sudah ada)" });
    if (err.code === "P2025") return res.status(404).json({ message: "Data tidak ditemukan" });
  }
  if (err instanceof SyntaxError) return res.status(400).json({ message: "JSON tidak valid" });
  console.error(err);
  res.status(500).json({ message: "Terjadi kesalahan server" });
});
