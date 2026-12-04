// Tes integrasi ke database sungguhan. Data tes dibuat sendiri dan dihapus di akhir.
import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import { app } from "../src/app.js";
import { prisma } from "../src/db.js";

const run = Date.now();
const memberEmail = `tes-${run}@perpus.test`;
let adminToken = "";
let memberToken = "";
let books: { id: number }[] = []; // 4 buku stok 5, 1 buku stok 0

const auth = (t: string) => ({ Authorization: `Bearer ${t}` });
const borrow = (bookId: number) => request(app).post("/loans").set(auth(memberToken)).send({ bookId });

before(async () => {
  const a = await request(app).post("/auth/login").send({ email: "admin@perpus.test", password: "admin123" });
  adminToken = a.body.token;

  await request(app).post("/auth/register").send({ name: "Tes", email: memberEmail, password: "rahasia123" });
  const m = await request(app).post("/auth/login").send({ email: memberEmail, password: "rahasia123" });
  memberToken = m.body.token;

  for (let i = 0; i < 5; i++) {
    const r = await request(app)
      .post("/books")
      .set(auth(adminToken))
      .send({ title: `Buku Tes ${run} ${i}`, author: "Tes", isbn: `TES-${run}-${i}`, stock: i === 4 ? 0 : 5 });
    books.push(r.body);
  }
});

after(async () => {
  const testUsers = { email: { startsWith: `tes-${run}` } };
  await prisma.loan.deleteMany({ where: { user: testUsers } });
  await prisma.user.deleteMany({ where: testUsers });
  await prisma.book.deleteMany({ where: { isbn: { startsWith: `TES-${run}-` } } });
  await prisma.$disconnect();
});

describe("auth", () => {
  it("login berhasil mengembalikan token", async () => {
    const r = await request(app).post("/auth/login").send({ email: "admin@perpus.test", password: "admin123" });
    assert.equal(r.status, 200);
    assert.ok(r.body.token);
  });

  it("login gagal dengan password salah (401)", async () => {
    const r = await request(app).post("/auth/login").send({ email: "admin@perpus.test", password: "salah" });
    assert.equal(r.status, 401);
    assert.ok(r.body.message);
  });
});

describe("books", () => {
  it("MEMBER ditolak 403 pada POST /books", async () => {
    const r = await request(app)
      .post("/books")
      .set(auth(memberToken))
      .send({ title: "x", author: "x", isbn: "x", stock: 1 });
    assert.equal(r.status, 403);
  });
});

describe("loans", () => {
  it("pinjam berhasil: stok turun 1, jatuh tempo 7 hari", async () => {
    const r = await borrow(books[0].id);
    assert.equal(r.status, 201);
    const days = (new Date(r.body.dueAt).getTime() - new Date(r.body.borrowedAt).getTime()) / 86400000;
    assert.ok(Math.abs(days - 7) < 0.01);
    assert.equal((await prisma.book.findUnique({ where: { id: books[0].id } }))!.stock, 4);
  });

  it("pinjam gagal 409 saat stok 0", async () => {
    const r = await borrow(books[4].id);
    assert.equal(r.status, 409);
  });

  it("pinjam ke-4 yang masih aktif ditolak 409", async () => {
    // pinjaman aktif: buku 0 (dari tes sebelumnya) + buku 1 + buku 2 = 3
    assert.equal((await borrow(books[1].id)).status, 201);
    assert.equal((await borrow(books[2].id)).status, 201);
    const r = await borrow(books[3].id);
    assert.equal(r.status, 409);
    assert.match(r.body.message, /3/);
  });

  it("kembalikan buku: stok naik 1, returnedAt terisi", async () => {
    const mine = await request(app).get("/loans/me").set(auth(memberToken));
    const loan = mine.body.find((l: { bookId: number }) => l.bookId === books[0].id);
    const r = await request(app).post(`/loans/${loan.id}/return`).set(auth(memberToken));
    assert.equal(r.status, 200);
    assert.ok(r.body.returnedAt);
    assert.equal((await prisma.book.findUnique({ where: { id: books[0].id } }))!.stock, 5);
  });

  it("6 pinjaman paralel: tepat 3 berhasil (BR-01 tahan race)", async () => {
    const mine = await request(app).get("/loans/me").set(auth(memberToken));
    for (const l of mine.body.filter((l: { returnedAt: string | null }) => !l.returnedAt)) {
      await request(app).post(`/loans/${l.id}/return`).set(auth(memberToken));
    }
    const rs = await Promise.all([0, 1, 2, 3, 0, 1].map((i) => borrow(books[i].id)));
    assert.equal(rs.filter((r) => r.status === 201).length, 3);
    assert.equal(await prisma.loan.count({ where: { user: { email: memberEmail }, returnedAt: null } }), 3);
  });
});

// Anggota kedua: anggota pertama sudah memakai 3 pinjaman aktif di atas.
describe("hapus buku (FR-06)", () => {
  let token2 = "";
  let n = 0;
  const newBook = async (stock: number) =>
    (
      await request(app)
        .post("/books")
        .set(auth(adminToken))
        .send({ title: `Buku Hapus ${run} ${n}`, author: "Tes", isbn: `TES-${run}-h${n++}`, stock })
    ).body as { id: number };
  const borrow2 = (bookId: number) => request(app).post("/loans").set(auth(token2)).send({ bookId });
  const del = (bookId: number) => request(app).delete(`/books/${bookId}`).set(auth(adminToken));

  before(async () => {
    const email = `tes-${run}-b@perpus.test`;
    await request(app).post("/auth/register").send({ name: "Tes B", email, password: "rahasia123" });
    token2 = (await request(app).post("/auth/login").send({ email, password: "rahasia123" })).body.token;
  });

  it("hapus dan pinjam bersamaan: hanya 409+201 atau 204+404", async () => {
    for (let i = 0; i < 20; i++) {
      const book = await newBook(1);
      const [d, b] = await Promise.all([del(book.id), borrow2(book.id)]);
      const outcome = `${d.status}+${b.status}`;
      assert.ok(["409+201", "204+404"].includes(outcome), `run ${i}: hapus+pinjam = ${outcome}`);
      if (b.status === 201) {
        await request(app).post(`/loans/${b.body.id}/return`).set(auth(token2));
        assert.equal((await del(book.id)).status, 204);
      }
    }
  });

  it("409 saat masih dipinjam, 204 setelah dikembalikan, lalu 404", async () => {
    const book = await newBook(2);
    const loan = await borrow2(book.id);
    assert.equal((await del(book.id)).status, 409);
    await request(app).post(`/loans/${loan.body.id}/return`).set(auth(token2));
    assert.equal((await del(book.id)).status, 204);
    assert.equal((await del(book.id)).status, 404);
  });

  it("FR-08: anggota lain tidak boleh mengembalikan pinjaman orang lain (403)", async () => {
    const mine = await request(app).get("/loans/me").set(auth(memberToken));
    const r = await request(app).post(`/loans/${mine.body[0].id}/return`).set(auth(token2));
    assert.equal(r.status, 403);
  });
});

describe("endpoint lain", () => {
  it("FR-01: register membuat MEMBER (201), email ganda 409", async () => {
    const body = { name: "Tes C", email: `tes-${run}-c@perpus.test`, password: "rahasia123" };
    const r = await request(app).post("/auth/register").send(body);
    assert.equal(r.status, 201);
    assert.equal(r.body.role, "MEMBER");
    assert.equal((await request(app).post("/auth/register").send(body)).status, 409);
  });

  it("FR-03: cari judul tidak peka huruf besar-kecil", async () => {
    const r = await request(app).get("/books").query({ q: `bUKU tES ${run} 3` }).set(auth(memberToken));
    assert.equal(r.status, 200);
    assert.deepEqual(r.body.map((b: { id: number }) => b.id), [books[3].id]);
  });

  it("FR-05: ubah buku 200, id tidak ada 404", async () => {
    const data = { title: `Buku Tes ${run} 4 edisi 2`, author: "Tes", isbn: `TES-${run}-4`, stock: 2 };
    const r = await request(app).put(`/books/${books[4].id}`).set(auth(adminToken)).send(data);
    assert.equal(r.status, 200);
    assert.equal(r.body.title, data.title);
    assert.equal(r.body.stock, 2);
    const missing = await request(app).put("/books/999999999").set(auth(adminToken)).send(data);
    assert.equal(missing.status, 404);
  });

  it("FR-10: laporan buku populer berisi bookId, title, totalLoans (number)", async () => {
    const r = await request(app).get("/reports/popular-books").set(auth(adminToken));
    assert.equal(r.status, 200);
    assert.ok(r.body.length >= 1 && r.body.length <= 10);
    const row = r.body[0];
    assert.deepEqual(Object.keys(row).sort(), ["bookId", "title", "totalLoans"]);
    assert.equal(typeof row.totalLoans, "number");
  });

  it("NFR-04: tanpa token 401, body tidak valid 400, keduanya { message }", async () => {
    const noToken = await request(app).get("/books");
    assert.equal(noToken.status, 401);
    assert.ok(noToken.body.message);
    const invalid = await request(app).post("/auth/register").send({ email: "bukan-email" });
    assert.equal(invalid.status, 400);
    assert.ok(invalid.body.message);
  });
});

// Perbaikan isu terbuka SRS v2.0 (IT-01 sampai IT-05). Anggota ketiga dengan kuota pinjaman kosong.
describe("perbaikan isu SRS v2.0", () => {
  let token3 = "";
  let n = 0;
  const newBook = async (stock: number) =>
    (
      await request(app)
        .post("/books")
        .set(auth(adminToken))
        .send({ title: `Buku Isu ${run} ${n}`, author: "Tes", isbn: `TES-${run}-i${n++}`, stock })
    ).body as { id: number };
  const borrow3 = (bookId: number) => request(app).post("/loans").set(auth(token3)).send({ bookId });
  const giveBack = (loanId: number, token: string) => request(app).post(`/loans/${loanId}/return`).set(auth(token));
  const stockOf = async (id: number) => (await prisma.book.findUnique({ where: { id } }))!.stock;

  before(async () => {
    const email = `tes-${run}-d@perpus.test`;
    await request(app).post("/auth/register").send({ name: "Tes D", email, password: "rahasia123" });
    token3 = (await request(app).post("/auth/login").send({ email, password: "rahasia123" })).body.token;
  });

  it("FR-03.4: pencarian tanpa hasil mengembalikan daftar kosong (200)", async () => {
    const r = await request(app).get("/books").query({ q: `tidak-ada-${run}` }).set(auth(token3));
    assert.equal(r.status, 200);
    assert.deepEqual(r.body, []);
  });

  it("FR-08.4: kembalikan peminjaman yang tidak ada ditolak 404", async () => {
    const r = await giveBack(999999999, token3);
    assert.equal(r.status, 404);
    assert.ok(r.body.message);
  });

  it("FR-08.6: kembali setelah jatuh tempo diterima tanpa denda (200)", async () => {
    const book = await newBook(1);
    const loan = (await borrow3(book.id)).body;
    await prisma.loan.update({ where: { id: loan.id }, data: { dueAt: new Date(Date.now() - 3 * 86400000) } });
    const r = await giveBack(loan.id, token3);
    assert.equal(r.status, 200);
    assert.ok(r.body.returnedAt);
    assert.ok(!Object.keys(r.body).some((k) => /denda|fine/i.test(k)));
    assert.equal(await stockOf(book.id), 1);
  });

  it("FR-10.4: laporan hanya memuat buku yang pernah dipinjam", async () => {
    const never = await newBook(1);
    const r = await request(app).get("/reports/popular-books").set(auth(adminToken));
    assert.equal(r.status, 200);
    assert.ok(r.body.every((row: { totalLoans: number }) => row.totalLoans >= 1));
    assert.ok(!r.body.some((row: { bookId: number }) => row.bookId === never.id));
  });

  it("BR-06: judul yang sama tidak bisa dipinjam dua kali sekaligus (409)", async () => {
    const book = await newBook(3);
    const first = await borrow3(book.id);
    assert.equal(first.status, 201);
    const again = await borrow3(book.id);
    assert.equal(again.status, 409);
    assert.match(again.body.message, /masih Anda pinjam/);
    assert.equal(await stockOf(book.id), 2);
    await giveBack(first.body.id, token3);
  });

  it("BR-06: dua permintaan bersamaan atas judul yang sama, tepat satu berhasil", async () => {
    const book = await newBook(3);
    const rs = await Promise.all([borrow3(book.id), borrow3(book.id)]);
    assert.deepEqual(rs.map((r) => r.status).sort(), [201, 409]);
    assert.equal(await stockOf(book.id), 2);
    await giveBack(rs.find((r) => r.status === 201)!.body.id, token3);
  });

  it("FR-08.7: petugas mencatat pengembalian pinjaman anggota (200, stok naik)", async () => {
    const book = await newBook(1);
    const loan = (await borrow3(book.id)).body;
    assert.equal(await stockOf(book.id), 0);
    const r = await giveBack(loan.id, adminToken);
    assert.equal(r.status, 200);
    assert.ok(r.body.returnedAt);
    assert.equal(await stockOf(book.id), 1);
    assert.equal((await giveBack(loan.id, adminToken)).status, 409);
  });

  it("FR-12: petugas melihat semua peminjaman dan yang lewat jatuh tempo; anggota ditolak 403", async () => {
    const late = await newBook(1);
    const fresh = await newBook(1);
    const lateLoan = (await borrow3(late.id)).body;
    const freshLoan = (await borrow3(fresh.id)).body;
    await prisma.loan.update({ where: { id: lateLoan.id }, data: { dueAt: new Date(Date.now() - 86400000) } });

    const list = (status?: string) =>
      request(app).get("/loans").query(status ? { status } : {}).set(auth(adminToken));
    type Row = { id: number; returnedAt: string | null; user: { email: string }; book: { title: string } };

    const all = await list();
    assert.equal(all.status, 200);
    const mine = all.body.filter((l: Row) => l.user.email === `tes-${run}-d@perpus.test`);
    assert.ok(mine.length >= 2);
    assert.ok(mine.every((l: Row) => l.book.title));

    const overdue = (await list("overdue")).body as Row[];
    assert.ok(overdue.some((l) => l.id === lateLoan.id));
    assert.ok(!overdue.some((l) => l.id === freshLoan.id));

    const active = (await list("active")).body as Row[];
    assert.ok(active.every((l) => l.returnedAt === null));
    assert.ok(active.some((l) => l.id === freshLoan.id));

    assert.equal((await list("salah")).status, 400);
    assert.equal((await request(app).get("/loans").set(auth(token3))).status, 403);

    await giveBack(lateLoan.id, token3);
    await giveBack(freshLoan.id, token3);
  });

  it("FR-12.2 dan FR-12.4: urutan lewat jatuh tempo, urutan default, dan tampilan selesai", async () => {
    const a = await newBook(1);
    const b = await newBook(1);
    const loanA = (await borrow3(a.id)).body;
    const loanB = (await borrow3(b.id)).body;
    const day = 86400000;
    // A lewat 3 hari, B lewat 1 hari: A harus muncul lebih dulu (jatuh tempo paling lama).
    await prisma.loan.update({ where: { id: loanA.id }, data: { dueAt: new Date(Date.now() - 3 * day) } });
    await prisma.loan.update({ where: { id: loanB.id }, data: { dueAt: new Date(Date.now() - 1 * day) } });

    const get = async (status?: string) =>
      (await request(app).get("/loans").query(status ? { status } : {}).set(auth(adminToken))).body as {
        id: number;
        dueAt: string;
        returnedAt: string | null;
      }[];

    const overdue = await get("overdue");
    const dues = overdue.map((l) => new Date(l.dueAt).getTime());
    assert.deepEqual(dues, [...dues].sort((x, y) => x - y), "lewat jatuh tempo diurutkan dari jatuh tempo paling lama");
    assert.ok(overdue.findIndex((l) => l.id === loanA.id) < overdue.findIndex((l) => l.id === loanB.id));

    for (const view of [undefined, "active", "returned"]) {
      const ids = (await get(view)).map((l) => l.id);
      assert.deepEqual(ids, [...ids].sort((x, y) => y - x), `tampilan ${view ?? "semua"} diurutkan dari terbaru`);
    }

    await giveBack(loanA.id, token3);
    await giveBack(loanB.id, token3);
    const returned = await get("returned");
    assert.ok(returned.length > 0 && returned.every((l) => l.returnedAt !== null));
    assert.ok(returned.some((l) => l.id === loanA.id) && returned.some((l) => l.id === loanB.id));
    assert.ok(!(await get("active")).some((l) => l.id === loanA.id || l.id === loanB.id));
  });

  it("FR-06.3: buku yang dihapus tetap dihitung dalam laporan buku populer", async () => {
    // Buat buku ini menjadi yang paling sering dipinjam, lalu hapus. Laporan harus tetap memuatnya.
    const top = (await request(app).get("/reports/popular-books").set(auth(adminToken))).body as { totalLoans: number }[];
    const target = (top[0]?.totalLoans ?? 0) + 1;
    const book = await newBook(1);
    const user = await prisma.user.findUniqueOrThrow({ where: { email: `tes-${run}-d@perpus.test` } });
    const past = new Date(Date.now() - 86400000);
    await prisma.loan.createMany({
      data: Array.from({ length: target }, () => ({
        userId: user.id,
        bookId: book.id,
        borrowedAt: past,
        dueAt: past,
        returnedAt: past,
      })),
    });
    assert.equal((await request(app).delete(`/books/${book.id}`).set(auth(adminToken))).status, 204);

    const report = (await request(app).get("/reports/popular-books").set(auth(adminToken))).body as {
      bookId: number;
      totalLoans: number;
    }[];
    const row = report.find((r) => r.bookId === book.id);
    assert.ok(row, "buku yang dihapus tetap muncul di laporan");
    assert.equal(row.totalLoans, target);
  });

  it("FR-06.3: hapus buku menyimpan riwayat pinjaman; buku hilang dari katalog, ubah dan pinjam 404", async () => {
    const book = await newBook(1);
    const loan = (await borrow3(book.id)).body;
    await giveBack(loan.id, token3);
    assert.equal((await request(app).delete(`/books/${book.id}`).set(auth(adminToken))).status, 204);

    assert.ok(await prisma.loan.findUnique({ where: { id: loan.id } }), "riwayat pinjaman harus tetap ada");
    const history = (await request(app).get("/loans/me").set(auth(token3))).body;
    assert.ok(history.some((l: { id: number; book: { title: string } }) => l.id === loan.id && l.book.title));

    const catalog = (await request(app).get("/books").query({ q: `Buku Isu ${run}` }).set(auth(token3))).body;
    assert.ok(!catalog.some((b: { id: number }) => b.id === book.id));

    const data = { title: "x", author: "x", isbn: `TES-${run}-x`, stock: 1 };
    assert.equal((await request(app).put(`/books/${book.id}`).set(auth(adminToken)).send(data)).status, 404);
    assert.equal((await borrow3(book.id)).status, 404);
  });
});
