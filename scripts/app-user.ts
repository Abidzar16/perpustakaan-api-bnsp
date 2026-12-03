// Menjalankan prisma/sql/app-user.sql sebagai owner, dengan password dari .env.
import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";

const sql = readFileSync("prisma/sql/app-user.sql", "utf8").replaceAll(
  "__APP_PASSWORD__",
  process.env.APP_USER_PASSWORD!,
);
const r = spawnSync("npx", ["prisma", "db", "execute", "--stdin", "--schema", "prisma/schema.prisma"], {
  input: sql,
  stdio: ["pipe", "inherit", "inherit"],
  shell: true,
  env: { ...process.env, DATABASE_URL: process.env.ADMIN_DATABASE_URL }, // paksa lewat owner
});
process.exit(r.status ?? 1);
