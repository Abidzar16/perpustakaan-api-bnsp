// Dokumentasi OpenAPI ditulis tangan; tampil di /docs.
const bearer = [{ bearerAuth: [] }];
const json = (schema: object) => ({ content: { "application/json": { schema } } });
const obj = (properties: object, required: string[]) => ({ type: "object", properties, required });
const str = { type: "string" };
const int = { type: "integer" };
const book = { title: str, author: str, isbn: str, stock: int };

const res = (description: string) => ({ description });
const errors = {
  "400": res("Input tidak valid"),
  "401": res("Belum login"),
  "403": res("Role tidak diizinkan"),
};
const idParam = [{ name: "id", in: "path", required: true, schema: int }];

export const openapi = {
  openapi: "3.0.3",
  info: { title: "API Peminjaman Buku Perpustakaan", version: "1.0.0" },
  components: {
    securitySchemes: { bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" } },
  },
  paths: {
    "/auth/register": {
      post: {
        tags: ["Auth"],
        summary: "FR-01 Daftar sebagai MEMBER",
        requestBody: { required: true, ...json(obj({ name: str, email: str, password: str }, ["name", "email", "password"])) },
        responses: { "201": res("Terdaftar"), "400": errors["400"], "409": res("Email sudah terdaftar") },
      },
    },
    "/auth/login": {
      post: {
        tags: ["Auth"],
        summary: "FR-02 Login, mengembalikan JWT",
        requestBody: { required: true, ...json(obj({ email: str, password: str }, ["email", "password"])) },
        responses: { "200": res("{ token }"), "400": errors["400"], "401": res("Email atau password salah") },
      },
    },
    "/books": {
      get: {
        tags: ["Books"],
        summary: "FR-03 Daftar buku, cari judul dengan ?q=",
        security: bearer,
        parameters: [{ name: "q", in: "query", schema: str }],
        responses: { "200": res("Daftar buku"), "401": errors["401"] },
      },
      post: {
        tags: ["Books"],
        summary: "FR-04 Tambah buku (ADMIN)",
        security: bearer,
        requestBody: { required: true, ...json(obj(book, ["title", "author", "isbn", "stock"])) },
        responses: { "201": res("Dibuat"), ...errors, "409": res("ISBN duplikat") },
      },
    },
    "/books/{id}": {
      put: {
        tags: ["Books"],
        summary: "FR-05 Ubah buku (ADMIN)",
        security: bearer,
        parameters: idParam,
        requestBody: { required: true, ...json(obj(book, ["title", "author", "isbn", "stock"])) },
        responses: { "200": res("Diubah"), ...errors, "404": res("Tidak ditemukan") },
      },
      delete: {
        tags: ["Books"],
        summary: "FR-06 Hapus buku (ADMIN)",
        security: bearer,
        parameters: idParam,
        responses: { "204": res("Dihapus (diarsipkan, riwayat pinjaman tetap)"), ...errors, "404": res("Tidak ditemukan"), "409": res("Masih ada pinjaman aktif") },
      },
    },
    "/loans": {
      get: {
        tags: ["Loans"],
        summary: "FR-12 Pantau semua peminjaman (ADMIN), filter ?status=",
        security: bearer,
        parameters: [{ name: "status", in: "query", schema: { type: "string", enum: ["active", "overdue", "returned"] } }],
        responses: { "200": res("Daftar peminjaman dengan data anggota dan judul buku"), ...errors },
      },
      post: {
        tags: ["Loans"],
        summary: "FR-07 Pinjam buku (MEMBER)",
        security: bearer,
        requestBody: { required: true, ...json(obj({ bookId: int }, ["bookId"])) },
        responses: {
          "201": res("Pinjaman dibuat, jatuh tempo 7 hari"),
          ...errors,
          "404": res("Buku tidak ada"),
          "409": res("Stok habis, sudah 3 pinjaman aktif, atau judul ini masih dipinjam"),
        },
      },
    },
    "/loans/{id}/return": {
      post: {
        tags: ["Loans"],
        summary: "FR-08 Kembalikan buku (MEMBER pemilik atau ADMIN)",
        security: bearer,
        parameters: idParam,
        responses: { "200": res("Dikembalikan"), ...errors, "404": res("Tidak ditemukan"), "409": res("Sudah dikembalikan") },
      },
    },
    "/loans/me": {
      get: {
        tags: ["Loans"],
        summary: "FR-09 Pinjaman milik sendiri",
        security: bearer,
        responses: { "200": res("Daftar pinjaman"), "401": errors["401"] },
      },
    },
    "/reports/popular-books": {
      get: {
        tags: ["Reports"],
        summary: "FR-10 10 buku paling sering dipinjam (ADMIN)",
        security: bearer,
        responses: { "200": res("Daftar buku populer"), "401": errors["401"], "403": errors["403"] },
      },
    },
  },
};
