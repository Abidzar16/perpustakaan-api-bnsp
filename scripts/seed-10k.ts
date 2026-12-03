// Menambah 10.000 buku palsu untuk uji kinerja pencarian (NFR-03). Jalankan: npm run seed:10k
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient({ datasourceUrl: process.env.ADMIN_DATABASE_URL });

const a = ["Dasar", "Rahasia", "Sejarah", "Seni", "Kisah", "Panduan", "Petualangan", "Dunia"];
const b = ["Hutan", "Laut", "Kota", "Bintang", "Pemrograman", "Dapur", "Gunung", "Malam"];
const c = ["Nusantara", "Modern", "Kuno", "Kecil", "Besar", "Terakhir", "Pertama", "Ajaib"];
const pick = (x: string[], i: number) => x[i % x.length];

const stamp = Date.now(); // supaya ISBN unik jika dijalankan berulang
const data = Array.from({ length: 10000 }, (_, i) => ({
  title: `${pick(a, i)} ${pick(b, Math.floor(i / 8))} ${pick(c, Math.floor(i / 64))} ${i}`,
  author: `Penulis ${i % 500}`,
  isbn: `FAKE-${stamp}-${i}`,
  stock: i % 5,
}));
const r = await prisma.book.createMany({ data });
console.log(`Ditambahkan ${r.count} buku`);
await prisma.$disconnect();
