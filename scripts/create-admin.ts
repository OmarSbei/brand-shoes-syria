/**
 * Creates (or updates the password of) the admin account.
 * Usage:
 *   ADMIN_USERNAME=admin ADMIN_EMAIL=you@example.com ADMIN_PASSWORD=secret npm run create-admin
 * or:
 *   npm run create-admin -- <username> <email> <password>
 */
import { loadEnv } from "./load-env";
loadEnv();
import path from "node:path";
import crypto from "node:crypto";
import bcrypt from "bcryptjs";

async function main() {
  const username = process.argv[2] || process.env.ADMIN_USERNAME || "admin";
  const email = (process.argv[3] || process.env.ADMIN_EMAIL || "").toLowerCase().trim();
  const password = process.argv[4] || process.env.ADMIN_PASSWORD || "";

  if (!email || !password) {
    console.error("Missing ADMIN_EMAIL or ADMIN_PASSWORD (or pass username email password as arguments).");
    process.exit(1);
  }
  if (password.length < 10) {
    console.error("Password must be at least 10 characters long.");
    process.exit(1);
  }

  const hash = await bcrypt.hash(password, 12);
  const url = process.env.DATABASE_URL?.trim();

  if (url) {
    const postgres = (await import("postgres")).default;
    const sql = postgres(url, { max: 1 });
    const existing = await sql`SELECT id FROM admin_users WHERE username = ${username} OR email = ${email}`;
    if (existing.length) {
      await sql`UPDATE admin_users SET username = ${username}, email = ${email}, password_hash = ${hash} WHERE id = ${existing[0].id}`;
      console.log("Admin account updated.");
    } else {
      await sql`INSERT INTO admin_users (id, username, email, password_hash) VALUES (${crypto.randomUUID()}, ${username}, ${email}, ${hash})`;
      console.log("Admin account created.");
    }
    await sql.end();
  } else {
    const { PGlite } = await import("@electric-sql/pglite");
    const dataDir = process.env.PGLITE_DATA_DIR || path.join(process.cwd(), ".pgdata");
    const db = new PGlite(dataDir);
    const existing = await db.query(
      "SELECT id FROM admin_users WHERE username = $1 OR email = $2",
      [username, email],
    );
    if (existing.rows.length) {
      const id = (existing.rows[0] as { id: string }).id;
      await db.query(
        "UPDATE admin_users SET username = $1, email = $2, password_hash = $3 WHERE id = $4",
        [username, email, hash, id],
      );
      console.log("Admin account updated.");
    } else {
      await db.query(
        "INSERT INTO admin_users (id, username, email, password_hash) VALUES ($1, $2, $3, $4)",
        [crypto.randomUUID(), username, email, hash],
      );
      console.log("Admin account created.");
    }
    await db.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
