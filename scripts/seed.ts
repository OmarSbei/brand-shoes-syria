/** Seeds default settings, branches, categories, banners and sample products. Safe to re-run. */
import { loadEnv } from "./load-env";
loadEnv();
import path from "node:path";
import crypto from "node:crypto";

async function main() {
  const { PGlite } = await import("@electric-sql/pglite");
  const url = process.env.DATABASE_URL?.trim();
  let exec: (sqlText: string, params?: unknown[]) => Promise<{ rows: Record<string, unknown>[] }>;
  let close: () => Promise<void>;

  if (url) {
    const postgres = (await import("postgres")).default;
    const sql = postgres(url, { max: 1 });
    exec = async (text, params = []) => {
      const rows = await sql.unsafe(text, params as never[]);
      return { rows: rows as unknown as Record<string, unknown>[] };
    };
    close = async () => {
      await sql.end();
    };
  } else {
    const dataDir = process.env.PGLITE_DATA_DIR || path.join(process.cwd(), ".pgdata");
    const db = new PGlite(dataDir);
    exec = async (text, params = []) => {
      const res = await db.query(text, params);
      return { rows: res.rows as Record<string, unknown>[] };
    };
    close = async () => {
      await db.close();
    };
  }

  const { DEFAULT_SETTINGS, DEFAULT_BRANCHES, DEFAULT_CATEGORIES, SAMPLE_PRODUCTS } =
    await import("../src/lib/defaults");

  // Settings
  for (const [key, value] of Object.entries(DEFAULT_SETTINGS)) {
    await exec(
      "INSERT INTO settings (key, value_en, value_ar) VALUES ($1, $2, $3) ON CONFLICT (key) DO NOTHING",
      [key, value.en, value.ar],
    );
  }
  // Use the supplied BS logo image when no logo has been set yet.
  await exec(
    "UPDATE settings SET value_en = '/images/logo.svg', value_ar = '/images/logo.svg' WHERE key = 'logo_url' AND (value_en IS NULL OR value_en = '')",
  );
  console.log("settings ok");

  // Branches
  for (const b of DEFAULT_BRANCHES) {
    const hoursEn = DEFAULT_SETTINGS.opening_hours.en;
    const hoursAr = DEFAULT_SETTINGS.opening_hours.ar;
    const exists = await exec("SELECT id FROM branches WHERE slug = $1", [b.slug]);
    if (exists.rows.length) continue;
    await exec(
      `INSERT INTO branches (id, slug, name_en, name_ar, address_en, address_ar, phone, maps_url, hours_en, hours_ar, sort_order, is_active)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,true)`,
      [
        crypto.randomUUID(),
        b.slug,
        b.nameEn,
        b.nameAr,
        b.addressEn,
        b.addressAr,
        b.phone,
        b.mapsUrl,
        hoursEn,
        hoursAr,
        b.sortOrder,
      ],
    );
  }
  console.log("branches ok");

  // Categories
  const categoryIds: Record<string, string> = {};
  for (const c of DEFAULT_CATEGORIES) {
    const exists = await exec("SELECT id FROM categories WHERE slug = $1", [c.slug]);
    if (exists.rows.length) {
      categoryIds[c.slug] = String(exists.rows[0].id);
      continue;
    }
    const id = crypto.randomUUID();
    await exec(
      `INSERT INTO categories (id, slug, name_en, name_ar, description_en, description_ar, sort_order, is_active)
       VALUES ($1,$2,$3,$4,$5,$6,$7,true)`,
      [
        id,
        c.slug,
        c.nameEn,
        c.nameAr,
        `${c.nameEn} from Brand Shoes Syria in Damascus.`,
        `${c.nameAr} من براند شوز سوريا في دمشق.`,
        c.sortOrder,
      ],
    );
    categoryIds[c.slug] = id;
  }
  console.log("categories ok");

  // Sample products (only when the catalogue is empty and --with-samples is passed or SAMPLES=1)
  const withSamples = process.argv.includes("--with-samples") || process.env.SAMPLES === "1";
  if (withSamples) {
    for (const p of SAMPLE_PRODUCTS) {
      const exists = await exec("SELECT id FROM products WHERE slug = $1", [p.slug]);
      if (exists.rows.length) continue;
      await exec(
        `INSERT INTO products (id, slug, sku, name_en, name_ar, description_en, description_ar, price, previous_price, currency, category_id, sizes, colors, stock, is_featured, is_new_arrival, is_active)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,'SYP',$10,$11::jsonb,$12::jsonb,$13,$14,$15,true)`,
        [
          crypto.randomUUID(),
          p.slug,
          p.sku,
          p.nameEn,
          p.nameAr,
          p.descEn,
          p.descAr,
          String(p.price),
          p.previousPrice === null ? null : String(p.previousPrice),
          categoryIds[p.category] ?? null,
          JSON.stringify(p.sizes),
          JSON.stringify(p.colors),
          p.stock,
          p.featured,
          p.newArrival,
        ],
      );
    }
    console.log("sample products ok");
  }

  await close();
  console.log("Seed complete.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
