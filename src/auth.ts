import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";

export type AuthUser = { id: number; role: "ADMIN" | "MEMBER" };

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export const signToken = (u: AuthUser) =>
  jwt.sign({ id: u.id, role: u.role }, process.env.JWT_SECRET!, { expiresIn: "1h" }); // NFR-01

// Middleware: wajib login, isi req.user dari JWT.
export function requireLogin(req: Request, res: Response, next: NextFunction) {
  const token = req.headers.authorization?.replace(/^Bearer /, "");
  if (!token) return res.status(401).json({ message: "Token tidak ada" });
  try {
    const p = jwt.verify(token, process.env.JWT_SECRET!) as AuthUser;
    req.user = { id: p.id, role: p.role };
    next();
  } catch {
    res.status(401).json({ message: "Token tidak valid atau kedaluwarsa" });
  }
}

// Middleware: cek role setelah login (NFR-01).
export const requireRole = (role: AuthUser["role"]) => (req: Request, res: Response, next: NextFunction) =>
  req.user?.role === role ? next() : res.status(403).json({ message: `Hanya ${role} yang boleh` });
