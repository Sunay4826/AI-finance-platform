// Runs `prisma migrate deploy` during the Vercel build, but only with a direct Postgres URL.
// Prisma Accelerate URLs (prisma:// or accelerate.prisma-data.net) can serve queries but
// cannot run migrations, and trying fails the whole build with P1017.
import { execSync } from "node:child_process";

const isDirectPostgres = (url) =>
  /^postgres(ql)?:\/\//.test(url || "") && !/accelerate\.prisma-data\.net/.test(url || "");

const direct = process.env.DIRECT_URL;

if (!isDirectPostgres(direct)) {
  console.log(
    "[migrate] Skipping prisma migrate deploy: DIRECT_URL is not a direct Postgres connection " +
      "(Accelerate URLs cannot run migrations). Set DIRECT_URL to your database's postgres:// URL to enable."
  );
  process.exit(0);
}

execSync("npx prisma migrate deploy --schema=prisma/schema.prisma", { stdio: "inherit" });
