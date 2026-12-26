import "server-only";
import path from "node:path";
import * as schema from "@/db/schema";

type Db = import("drizzle-orm/pglite").PgliteDatabase<typeof schema>;

const globalForDb = globalThis as unknown as { __bssDb?: Promise<Db> };

async function createDb(): Promise<Db> {
  const url = process.env.DATABASE_URL?.trim();
  if (url) {
    const { drizzle } = await import("drizzle-orm/postgres-js");
    const postgres = (await import("postgres")).default;
    const client = postgres(url, { max: 5, prepare: false });
    return drizzle(client, { schema }) as unknown as Db;
  }
  const { PGlite } = await import("@electric-sql/pglite");
  const { drizzle } = await import("drizzle-orm/pglite");
  const dataDir = process.env.PGLITE_DATA_DIR || path.join(process.cwd(), ".pgdata");
  const client = new PGlite(dataDir);
  return drizzle(client, { schema }) as unknown as Db;
}

export function getDb(): Promise<Db> {
  if (!globalForDb.__bssDb) {
    globalForDb.__bssDb = createDb();
  }
  return globalForDb.__bssDb;
}
