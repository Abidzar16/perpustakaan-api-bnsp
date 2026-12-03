// Seed dijalankan sebagai owner (ADMIN_DATABASE_URL).
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient({ datasourceUrl: process.env.ADMIN_DATABASE_URL });

const users = [
  { name: "Admin", email: "admin@perpus.test", password: "admin123", role: "ADMIN" as const },
  { name: "Anggota", email: "anggota@perpus.test", password: "anggota123", role: "MEMBER" as const },
];
const books = [
  ["Laskar Pelangi", "Andrea Hirata"], ["Bumi Manusia", "Pramoedya Ananta Toer"],
  ["Negeri 5 Menara", "Ahmad Fuadi"], ["Ronggeng Dukuh Paruk", "Ahmad Tohari"],
  ["Cantik Itu Luka", "Eka Kurniawan"], ["Pulang", "Leila S. Chudori"],
  ["Laut Bercerita", "Leila S. Chudori"], ["Bumi", "Tere Liye"],
  ["Ayat-Ayat Cinta", "Habiburrahman El Shirazy"], ["Supernova", "Dee Lestari"],
  ["Perahu Kertas", "Dee Lestari"], ["Filosofi Teras", "Henry Manampiring"],
  ["Sapiens", "Yuval Noah Harari"], ["Clean Code", "Robert C. Martin"],
  ["Atomic Habits", "James Clear"],
];

for (const u of users) {
  await prisma.user.upsert({
    where: { email: u.email },
    update: {},
    create: { name: u.name, email: u.email, role: u.role, passwordHash: await bcrypt.hash(u.password, 10) },
  });
}
for (const [i, [title, author]] of books.entries()) {
  const isbn = `978-0-00-${String(i + 1).padStart(5, "0")}`;
  await prisma.book.upsert({ where: { isbn }, update: {}, create: { title, author, isbn, stock: 3 } });
}
console.log("Seed selesai");
await prisma.$disconnect();
