import "server-only";
import { and, asc, desc, eq, ilike, ne, or, sql } from "drizzle-orm";
import { getDb } from "@/lib/db";
import {
  branches,
  categories,
  productImages,
  products,
  settings as settingsTable,
  type ColorOption,
} from "@/db/schema";
import { DEFAULT_SETTINGS } from "@/lib/defaults";
import type {
  BranchView,
  CategoryView,
  ProductView,
  SettingsMap,
} from "@/lib/types";

export async function getSettings(): Promise<SettingsMap> {
  const db = await getDb();
  const rows = await db.select().from(settingsTable);
  const map: SettingsMap = { ...DEFAULT_SETTINGS };
  for (const row of rows) {
    map[row.key] = { en: row.valueEn, ar: row.valueAr };
  }
  return map;
}

export async function getBranches(activeOnly = false): Promise<BranchView[]> {
  const db = await getDb();
  const rows = await db
    .select()
    .from(branches)
    .where(activeOnly ? eq(branches.isActive, true) : undefined)
    .orderBy(asc(branches.sortOrder), asc(branches.nameEn));
  return rows.map((b) => ({
    id: b.id,
    slug: b.slug,
    nameEn: b.nameEn,
    nameAr: b.nameAr,
    addressEn: b.addressEn,
    addressAr: b.addressAr,
    phone: b.phone,
    mapsUrl: b.mapsUrl,
    hoursEn: b.hoursEn,
    hoursAr: b.hoursAr,
    sortOrder: b.sortOrder,
    isActive: b.isActive,
  }));
}

export async function getCategories(activeOnly = false): Promise<CategoryView[]> {
  const db = await getDb();
  const rows = await db
    .select({
      id: categories.id,
      slug: categories.slug,
      nameEn: categories.nameEn,
      nameAr: categories.nameAr,
      descriptionEn: categories.descriptionEn,
      descriptionAr: categories.descriptionAr,
      imageUrl: categories.imageUrl,
      sortOrder: categories.sortOrder,
      isActive: categories.isActive,
      productCount: sql<number>`(select count(*) from ${products} p where p.category_id = ${categories.id} and p.is_active = true)`.mapWith(Number),
    })
    .from(categories)
    .where(activeOnly ? eq(categories.isActive, true) : undefined)
    .orderBy(asc(categories.sortOrder), asc(categories.nameEn));
  return rows;
}

type ProductRow = {
  product: typeof products.$inferSelect;
  category: { slug: string; nameEn: string; nameAr: string } | null;
};

async function attachImages(rows: ProductView[]): Promise<ProductView[]> {
  if (!rows.length) return rows;
  const db = await getDb();
  const all = await db.select().from(productImages).orderBy(asc(productImages.sortOrder));
  const map = new Map<string, ProductView["images"]>();
  for (const img of all) {
    const list = map.get(img.productId) ?? [];
    list.push({ id: img.id, url: img.url, altEn: img.altEn, altAr: img.altAr });
    map.set(img.productId, list);
  }
  for (const p of rows) p.images = map.get(p.id) ?? [];
  return rows;
}

function mapRow(row: ProductRow): ProductView {
  const p = row.product;
  return {
    id: p.id,
    slug: p.slug,
    sku: p.sku,
    nameEn: p.nameEn,
    nameAr: p.nameAr,
    descriptionEn: p.descriptionEn,
    descriptionAr: p.descriptionAr,
    price: Number(p.price),
    previousPrice: p.previousPrice === null ? null : Number(p.previousPrice),
    currency: p.currency,
    categoryId: p.categoryId,
    categorySlug: row.category?.slug ?? null,
    categoryNameEn: row.category?.nameEn ?? null,
    categoryNameAr: row.category?.nameAr ?? null,
    sizes: Array.isArray(p.sizes) ? (p.sizes as string[]) : [],
    colors: Array.isArray(p.colors) ? (p.colors as ColorOption[]) : [],
    stock: p.stock,
    isFeatured: p.isFeatured,
    isNewArrival: p.isNewArrival,
    isActive: p.isActive,
    createdAt: p.createdAt.toISOString(),
    images: [],
  };
}

export type ProductFilter = {
  categorySlug?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  sizes?: string[];
  colors?: string[];
  inStockOnly?: boolean;
  featuredOnly?: boolean;
  newArrivalsOnly?: boolean;
  sort?: "newest" | "price_asc" | "price_desc";
  limit?: number;
  includeInactive?: boolean;
};

export async function getProducts(filter: ProductFilter = {}): Promise<ProductView[]> {
  const db = await getDb();
  const conds = [];
  if (!filter.includeInactive) conds.push(eq(products.isActive, true));
  if (filter.categorySlug) conds.push(eq(categories.slug, filter.categorySlug));
  if (filter.featuredOnly) conds.push(eq(products.isFeatured, true));
  if (filter.newArrivalsOnly) conds.push(eq(products.isNewArrival, true));
  if (filter.inStockOnly) conds.push(sql`${products.stock} > 0`);
  if (filter.search?.trim()) {
    const pat = `%${filter.search.trim().replace(/[%_]/g, (m) => `\\${m}`)}%`;
    const searchCond = or(
      ilike(products.nameEn, pat),
      ilike(products.nameAr, pat),
      ilike(products.sku, pat),
      ilike(products.descriptionEn, pat),
      ilike(products.descriptionAr, pat),
    );
    if (searchCond) conds.push(searchCond);
  }

  const rows = await db
    .select({
      product: products,
      category: { slug: categories.slug, nameEn: categories.nameEn, nameAr: categories.nameAr },
    })
    .from(products)
    .leftJoin(categories, eq(products.categoryId, categories.id))
    .where(conds.length ? and(...conds) : undefined)
    .orderBy(desc(products.createdAt));

  let list = rows.map(mapRow);

  if (filter.minPrice !== undefined) list = list.filter((p) => p.price >= filter.minPrice!);
  if (filter.maxPrice !== undefined) list = list.filter((p) => p.price <= filter.maxPrice!);
  if (filter.sizes?.length) {
    list = list.filter((p) => p.sizes.some((s) => filter.sizes!.includes(s)));
  }
  if (filter.colors?.length) {
    const wanted = filter.colors.map((c) => c.toLowerCase());
    list = list.filter((p) => p.colors.some((c) => wanted.includes(c.en.toLowerCase())));
  }

  if (filter.sort === "price_asc") list.sort((a, b) => a.price - b.price);
  else if (filter.sort === "price_desc") list.sort((a, b) => b.price - a.price);
  else list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  if (filter.limit) list = list.slice(0, filter.limit);
  return attachImages(list);
}

export async function getProductBySlug(slug: string, includeInactive = false) {
  const db = await getDb();
  const rows = await db
    .select({
      product: products,
      category: { slug: categories.slug, nameEn: categories.nameEn, nameAr: categories.nameAr },
    })
    .from(products)
    .leftJoin(categories, eq(products.categoryId, categories.id))
    .where(includeInactive ? eq(products.slug, slug) : and(eq(products.slug, slug), eq(products.isActive, true)))
    .limit(1);
  if (!rows.length) return null;
  const list = await attachImages([mapRow(rows[0])]);
  return list[0];
}

export async function getProductById(id: string) {
  const db = await getDb();
  const rows = await db
    .select({
      product: products,
      category: { slug: categories.slug, nameEn: categories.nameEn, nameAr: categories.nameAr },
    })
    .from(products)
    .leftJoin(categories, eq(products.categoryId, categories.id))
    .where(eq(products.id, id))
    .limit(1);
  if (!rows.length) return null;
  const list = await attachImages([mapRow(rows[0])]);
  return list[0];
}

export async function getRelatedProducts(product: ProductView, limit = 4) {
  const db = await getDb();
  const conds = [eq(products.isActive, true), ne(products.id, product.id)];
  if (product.categoryId) conds.push(eq(products.categoryId, product.categoryId));
  let rows = await db
    .select({
      product: products,
      category: { slug: categories.slug, nameEn: categories.nameEn, nameAr: categories.nameAr },
    })
    .from(products)
    .leftJoin(categories, eq(products.categoryId, categories.id))
    .where(and(...conds))
    .orderBy(desc(products.createdAt))
    .limit(limit);
  if (rows.length < limit) {
    const extra = await db
      .select({
        product: products,
        category: { slug: categories.slug, nameEn: categories.nameEn, nameAr: categories.nameAr },
      })
      .from(products)
      .leftJoin(categories, eq(products.categoryId, categories.id))
      .where(and(eq(products.isActive, true), ne(products.id, product.id)))
      .orderBy(desc(products.createdAt))
      .limit(limit + 1);
    const seen = new Set(rows.map((r) => r.product.id));
    for (const r of extra) {
      if (rows.length >= limit) break;
      if (!seen.has(r.product.id)) {
        rows.push(r);
        seen.add(r.product.id);
      }
    }
  }
  return attachImages(rows.map(mapRow));
}

export async function getFeaturedLimit(limit = 8) {
  return getProducts({ featuredOnly: true, limit });
}

export async function getAdminStats() {
  const db = await getDb();
  const [row] = await db
    .select({
      total: sql<number>`count(*)`.mapWith(Number),
      active: sql<number>`count(*) filter (where ${products.isActive} = true)`.mapWith(Number),
      outOfStock: sql<number>`count(*) filter (where ${products.stock} <= 0)`.mapWith(Number),
      newArrivals: sql<number>`count(*) filter (where ${products.isNewArrival} = true)`.mapWith(Number),
    })
    .from(products);
  return row ?? { total: 0, active: 0, outOfStock: 0, newArrivals: 0 };
}
