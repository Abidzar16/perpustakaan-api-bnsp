import { Router } from "express";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "../db.js";
import { signToken } from "../auth.js";

export const authRouter = Router();

const registerSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(6, "Password minimal 6 karakter"),
});
const loginSchema = z.object({ email: z.string().email(), password: z.string().min(1) });

// FR-01
authRouter.post("/register", async (req, res) => {
  const { name, email, password } = registerSchema.parse(req.body);
  if (await prisma.user.findUnique({ where: { email } })) {
    return res.status(409).json({ message: "Email sudah terdaftar" });
  }
  const user = await prisma.user.create({
    data: { name, email, role: "MEMBER", passwordHash: await bcrypt.hash(password, 10) },
  });
  res.status(201).json({ id: user.id, name, email, role: user.role });
});

// FR-02
authRouter.post("/login", async (req, res) => {
  const { email, password } = loginSchema.parse(req.body);
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({ message: "Email atau password salah" });
  }
  res.json({ token: signToken({ id: user.id, role: user.role }) });
});
