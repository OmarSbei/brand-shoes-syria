/**
 * Applies SQL migrations from src/db/migrations in order.
 * Works with the embedded local database (.pgdata) and with DATABASE_URL (Postgres).
 */
import { loadEnv } from "./load-env";
loadEnv();
import fs from "node:fs";
import path from "node:path";

async function main() {
  const dir = path.join(process.cwd(), "src", "db", "migrations");
  const files = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".sql"))
    .sort();
  const url = process.env.DATABASE_URL?.trim();

  if (url) {
    const postgres = (await import("postgres")).default;
    const sql = postgres(url, { max: 1 });
    await sql.unsafe(
      "CREATE TABLE IF NOT EXISTS __migrations (name text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())",
    );
    for (const file of files) {
      const done = await sql`SELECT 1 FROM __migrations WHERE name = ${file}`;
      if (done.length) {
        console.log(`skip  ${file}`);
        continue;
      }
      const content = fs.readFileSync(path.join(dir, file), "utf8");
      const statements = content
        .split("--> statement-breakpoint")
        .map((s) => s.trim())
        .filter((s) => s && !s.startsWith("--"));
      for (const stmt of statements) {
        await sql.unsafe(stmt);
      }
      await sql`INSERT INTO __migrations (name) VALUES (${file})`;
      console.log(`apply ${file}`);
    }
    await sql.end();
  } else {
    const { PGlite } = await import("@electric-sql/pglite");
    const dataDir = process.env.PGLITE_DATA_DIR || path.join(process.cwd(), ".pgdata");
    const db = new PGlite(dataDir);
    await db.exec(
      "CREATE TABLE IF NOT EXISTS __migrations (name text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())",
    );
    for (const file of files) {
      const done = await db.query("SELECT 1 FROM __migrations WHERE name = $1", [file]);
      if (done.rows.length) {
        console.log(`skip  ${file}`);
        continue;
      }
      const content = fs.readFileSync(path.join(dir, file), "utf8");
      const statements = content
        .split("--> statement-breakpoint")
        .map((s) => s.trim())
        .filter((s) => s && !s.startsWith("--"));
      for (const stmt of statements) {
        await db.exec(stmt);
      }
      await db.query("INSERT INTO __migrations (name) VALUES ($1)", [file]);
      console.log(`apply ${file}`);
    }
    await db.close();
  }
  console.log("Migrations complete.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
