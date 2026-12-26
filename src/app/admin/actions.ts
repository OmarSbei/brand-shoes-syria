"use server";

import crypto from "node:crypto";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { getDb } from "@/lib/db";
import {
  adminUsers,
  branches,
  categories,
  orderRequests,
  productImages,
  products,
  settings as settingsTable,
  type ColorOption,
} from "@/db/schema";
import { destroySession, getAdmin, loginWithCredentials, requireAdmin } from "@/lib/auth";
import { saveImage, UploadError } from "@/lib/storage";
import { slugify } from "@/lib/utils";
import {
  branchInlineSchema,
  branchSchema,
  categoryInlineSchema,
  categorySchema,
  productInlineSchema,
  productSchema,
  settingsSchema,
} from "@/lib/validation";
import type {
  ActionResult,
  BranchInlineInput,
  BranchInput,
  CategoryInlineInput,
  CategoryInput,
  ProductInlineInput,
  ProductInput,
  SettingEntry,
} from "@/lib/admin-types";

async function isAdmin() {
  return Boolean(await getAdmin());
}

function firstIssue(error: { issues: { message: string }[] }) {
  return error.issues[0]?.message || "Invalid data";
}

function revalidateStorefront() {
  try {
    revalidatePath("/", "layout");
  } catch {}
}

/* ----------------------------------- auth ----------------------------------- */

export type LoginState = { error?: string };

export async function loginAction(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const identifier = String(formData.get("identifier") || "");
  const password = String(formData.get("password") || "");
  const result = await loginWithCredentials(identifier, password);
  if (!result.ok) {
    if (result.error === "locked") {
      return { error: `Too many attempts. Please try again in ${result.minutes ?? 15} minutes.` };
    }
    return { error: "Invalid username or password." };
  }
  const rawNext = String(formData.get("next") || "");
  const next = rawNext.startsWith("/") && !rawNext.startsWith("//") && !rawNext.startsWith("/admin/login") ? rawNext : "/admin";
  redirect(next);
}

export async function logoutAction(): Promise<void> {
  await destroySession();
  redirect("/admin/login");
}

/* ---------------------------------- uploads --------------------------------- */

export async function uploadImageAction(
  formData: FormData,
): Promise<{ ok: true; url: string } | { ok: false; error: string }> {
  try {
    if (!(await isAdmin())) return { ok: false, error: "Unauthorized" };
    const file = formData.get("file");
    if (!(file instanceof File)) return { ok: false, error: "No file provided." };
    const url = await saveImage(file);
    return { ok: true, url };
  } catch (err) {
    if (err instanceof UploadError) return { ok: false, error: err.message };
    return { ok: false, error: "Upload failed. Please try again." };
  }
}

/* --------------------------------- products --------------------------------- */

export async function saveProductAction(input: ProductInput): Promise<ActionResult> {
  try {
    await requireAdmin();
    const parsed = productSchema.safeParse(input);
    if (!parsed.success) return { ok: false, error: firstIssue(parsed.error) };
    const data = parsed.data;

    const db = await getDb();
    const base = slugify(data.slug || data.nameEn || data.nameAr) || `product-${Date.now()}`;
    let slug = base;
    let n = 2;
    for (;;) {
      const rows = await db.select({ id: products.id }).from(products).where(eq(products.slug, slug)).limit(1);
      if (!rows.length || rows[0].id === data.id) break;
      slug = `${base}-${n++}`;
    }

    const colors: ColorOption[] = data.colors.map((c) => ({
      en: c.en,
      ar: c.ar || c.en,
      ...(c.hex ? { hex: c.hex } : {}),
    }));

    const values = {
      slug,
      sku: data.sku,
      nameEn: data.nameEn,
      nameAr: data.nameAr,
      descriptionEn: data.descriptionEn,
      descriptionAr: data.descriptionAr,
      price: data.price.toFixed(2),
      previousPrice: data.previousPrice !== null ? data.previousPrice.toFixed(2) : null,
      currency: data.currency || "SYP",
      categoryId: data.categoryId,
      sizes: [...new Set(data.sizes.map((s) => s.trim()).filter(Boolean))],
      colors,
      stock: data.stock,
      isFeatured: data.isFeatured,
      isNewArrival: data.isNewArrival,
      isActive: data.isActive,
      updatedAt: new Date(),
    };

    let id = data.id;
    if (id) {
      const existing = await db.select({ id: products.id }).from(products).where(eq(products.id, id)).limit(1);
      if (!existing.length) return { ok: false, error: "Product not found." };
      await db.update(products).set(values).where(eq(products.id, id));
      await db.delete(productImages).where(eq(productImages.productId, id));
    } else {
      id = crypto.randomUUID();
      await db.insert(products).values({ id, ...values, createdAt: new Date() });
    }

    const images = data.images.filter((i) => i.url.trim());
    if (images.length) {
      await db.insert(productImages).values(
        images.map((img, i) => ({
          id: crypto.randomUUID(),
          productId: id as string,
          url: img.url.trim(),
          altEn: img.altEn?.trim() || data.nameEn,
          altAr: img.altAr?.trim() || data.nameAr,
          sortOrder: i,
          isMain: i === 0,
        })),
      );
    }

    revalidateStorefront();
    return { ok: true, id };
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") return { ok: false, error: "Unauthorized" };
    return { ok: false, error: "Could not save the product." };
  }
}

export async function quickUpdateProductAction(
  id: string,
  patch: { isActive?: boolean; isFeatured?: boolean; isNewArrival?: boolean; stock?: number },
): Promise<ActionResult> {
  try {
    await requireAdmin();
    const db = await getDb();
    const set: Record<string, unknown> = { updatedAt: new Date() };
    if (typeof patch.isActive === "boolean") set.isActive = patch.isActive;
    if (typeof patch.isFeatured === "boolean") set.isFeatured = patch.isFeatured;
    if (typeof patch.isNewArrival === "boolean") set.isNewArrival = patch.isNewArrival;
    if (typeof patch.stock === "number" && Number.isFinite(patch.stock)) {
      set.stock = Math.max(0, Math.min(1_000_000, Math.floor(patch.stock)));
    }
    if (Object.keys(set).length <= 1) return { ok: false, error: "Nothing to update." };
    const res = await db.update(products).set(set).where(eq(products.id, id)).returning({ id: products.id });
    if (!res.length) return { ok: false, error: "Product not found." };
    revalidateStorefront();
    return { ok: true };
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") return { ok: false, error: "Unauthorized" };
    return { ok: false, error: "Could not update the product." };
  }
}

export async function deleteProductAction(id: string): Promise<ActionResult> {
  try {
    await requireAdmin();
    const db = await getDb();
    await db.delete(products).where(eq(products.id, id));
    revalidateStorefront();
    return { ok: true };
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") return { ok: false, error: "Unauthorized" };
    return { ok: false, error: "Could not delete the product." };
  }
}

/* -------------------------------- categories -------------------------------- */

export async function saveCategoryAction(input: CategoryInput): Promise<ActionResult> {
  try {
    await requireAdmin();
    const parsed = categorySchema.safeParse(input);
    if (!parsed.success) return { ok: false, error: firstIssue(parsed.error) };
    const data = parsed.data;
    const db = await getDb();

    const base = slugify(data.slug || data.nameEn || data.nameAr) || `category-${Date.now()}`;
    let slug = base;
    let n = 2;
    for (;;) {
      const rows = await db.select({ id: categories.id }).from(categories).where(eq(categories.slug, slug)).limit(1);
      if (!rows.length || rows[0].id === data.id) break;
      slug = `${base}-${n++}`;
    }

    const values = {
      slug,
      nameEn: data.nameEn,
      nameAr: data.nameAr,
      descriptionEn: data.descriptionEn,
      descriptionAr: data.descriptionAr,
      imageUrl: data.imageUrl,
      sortOrder: data.sortOrder,
      isActive: data.isActive,
    };

    if (data.id) {
      await db.update(categories).set(values).where(eq(categories.id, data.id));
      revalidateStorefront();
      return { ok: true, id: data.id };
    }
    const id = crypto.randomUUID();
    await db.insert(categories).values({ id, ...values, createdAt: new Date() });
    revalidateStorefront();
    return { ok: true, id };
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") return { ok: false, error: "Unauthorized" };
    return { ok: false, error: "Could not save the category." };
  }
}

export async function deleteCategoryAction(id: string): Promise<ActionResult> {
  try {
    await requireAdmin();
    const db = await getDb();
    await db.delete(categories).where(eq(categories.id, id));
    revalidateStorefront();
    return { ok: true };
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") return { ok: false, error: "Unauthorized" };
    return { ok: false, error: "Could not delete the category." };
  }
}

/* --------------------------------- branches --------------------------------- */

export async function saveBranchAction(input: BranchInput): Promise<ActionResult> {
  try {
    await requireAdmin();
    const parsed = branchSchema.safeParse(input);
    if (!parsed.success) return { ok: false, error: firstIssue(parsed.error) };
    const data = parsed.data;
    const db = await getDb();

    const base = slugify(data.slug || data.nameEn || data.nameAr) || `branch-${Date.now()}`;
    let slug = base;
    let n = 2;
    for (;;) {
      const rows = await db.select({ id: branches.id }).from(branches).where(eq(branches.slug, slug)).limit(1);
      if (!rows.length || rows[0].id === data.id) break;
      slug = `${base}-${n++}`;
    }

    const values = {
      slug,
      nameEn: data.nameEn,
      nameAr: data.nameAr,
      addressEn: data.addressEn,
      addressAr: data.addressAr,
      phone: data.phone,
      mapsUrl: data.mapsUrl,
      hoursEn: data.hoursEn,
      hoursAr: data.hoursAr,
      sortOrder: data.sortOrder,
      isActive: data.isActive,
    };

    if (data.id) {
      await db.update(branches).set(values).where(eq(branches.id, data.id));
      revalidateStorefront();
      return { ok: true, id: data.id };
    }
    const id = crypto.randomUUID();
    await db.insert(branches).values({ id, ...values });
    revalidateStorefront();
    return { ok: true, id };
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") return { ok: false, error: "Unauthorized" };
    return { ok: false, error: "Could not save the branch." };
  }
}

export async function deleteBranchAction(id: string): Promise<ActionResult> {
  try {
    await requireAdmin();
    const db = await getDb();
    await db.delete(branches).where(eq(branches.id, id));
    revalidateStorefront();
    return { ok: true };
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") return { ok: false, error: "Unauthorized" };
    return { ok: false, error: "Could not delete the branch." };
  }
}

/* --------------------------------- settings --------------------------------- */

export async function saveSettingsAction(entries: SettingEntry[]): Promise<ActionResult> {
  try {
    await requireAdmin();
    const parsed = settingsSchema.safeParse({ entries });
    if (!parsed.success) return { ok: false, error: firstIssue(parsed.error) };
    const db = await getDb();
    for (const entry of parsed.data.entries) {
      await db
        .insert(settingsTable)
        .values({ key: entry.key, valueEn: entry.valueEn, valueAr: entry.valueAr })
        .onConflictDoUpdate({
          target: settingsTable.key,
          set: { valueEn: entry.valueEn, valueAr: entry.valueAr },
        });
    }
    revalidateStorefront();
    return { ok: true };
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") return { ok: false, error: "Unauthorized" };
    return { ok: false, error: "Could not save the content." };
  }
}

/* ------------------------- on-site editor (inline) -------------------------- */

export async function inlineUpdateProductAction(id: string, patch: ProductInlineInput): Promise<ActionResult> {
  try {
    await requireAdmin();
    const parsed = productInlineSchema.safeParse(patch);
    if (!parsed.success) return { ok: false, error: firstIssue(parsed.error) };
    const data = parsed.data;
    const db = await getDb();

    const set: Record<string, unknown> = { updatedAt: new Date() };
    if (data.nameEn !== undefined) set.nameEn = data.nameEn;
    if (data.nameAr !== undefined) set.nameAr = data.nameAr;
    if (data.descriptionEn !== undefined) set.descriptionEn = data.descriptionEn;
    if (data.descriptionAr !== undefined) set.descriptionAr = data.descriptionAr;
    if (data.price !== undefined) set.price = data.price.toFixed(2);
    if (data.previousPrice !== undefined) set.previousPrice = data.previousPrice === null ? null : data.previousPrice.toFixed(2);
    if (data.stock !== undefined) set.stock = data.stock;
    if (data.categoryId !== undefined) set.categoryId = data.categoryId;
    if (data.sizes !== undefined) set.sizes = [...new Set(data.sizes.map((s) => s.trim()).filter(Boolean))];
    if (data.isActive !== undefined) set.isActive = data.isActive;
    if (data.isFeatured !== undefined) set.isFeatured = data.isFeatured;
    if (data.isNewArrival !== undefined) set.isNewArrival = data.isNewArrival;

    const res = await db.update(products).set(set).where(eq(products.id, id)).returning({ id: products.id, nameEn: products.nameEn, nameAr: products.nameAr });
    if (!res.length) return { ok: false, error: "Product not found." };

    if (data.images !== undefined) {
      const images = data.images.filter((i) => i.url.trim());
      await db.delete(productImages).where(eq(productImages.productId, id));
      if (images.length) {
        await db.insert(productImages).values(
          images.map((img, i) => ({
            id: crypto.randomUUID(),
            productId: id,
            url: img.url.trim(),
            altEn: res[0].nameEn,
            altAr: res[0].nameAr,
            sortOrder: i,
            isMain: i === 0,
          })),
        );
      }
    }

    revalidateStorefront();
    return { ok: true, id };
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") return { ok: false, error: "Unauthorized" };
    return { ok: false, error: "Could not save the product." };
  }
}

export async function inlineUpdateCategoryAction(id: string, patch: CategoryInlineInput): Promise<ActionResult> {
  try {
    await requireAdmin();
    const parsed = categoryInlineSchema.safeParse(patch);
    if (!parsed.success) return { ok: false, error: firstIssue(parsed.error) };
    const data = parsed.data;
    const db = await getDb();
    const res = await db.update(categories).set(data).where(eq(categories.id, id)).returning({ id: categories.id });
    if (!res.length) return { ok: false, error: "Category not found." };
    revalidateStorefront();
    return { ok: true, id };
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") return { ok: false, error: "Unauthorized" };
    return { ok: false, error: "Could not save the category." };
  }
}

export async function inlineUpdateBranchAction(id: string, patch: BranchInlineInput): Promise<ActionResult> {
  try {
    await requireAdmin();
    const parsed = branchInlineSchema.safeParse(patch);
    if (!parsed.success) return { ok: false, error: firstIssue(parsed.error) };
    const data = parsed.data;
    const db = await getDb();
    const res = await db.update(branches).set(data).where(eq(branches.id, id)).returning({ id: branches.id });
    if (!res.length) return { ok: false, error: "Branch not found." };
    revalidateStorefront();
    return { ok: true, id };
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") return { ok: false, error: "Unauthorized" };
    return { ok: false, error: "Could not save the branch." };
  }
}

export async function listEditorCategoriesAction(): Promise<{
  ok: true;
  categories: { id: string; nameEn: string; nameAr: string }[];
} | { ok: false; error: string }> {
  try {
    await requireAdmin();
    const db = await getDb();
    const rows = await db
      .select({ id: categories.id, nameEn: categories.nameEn, nameAr: categories.nameAr })
      .from(categories)
      .orderBy(categories.sortOrder);
    return { ok: true, categories: rows };
  } catch {
    return { ok: false, error: "Unauthorized" };
  }
}

/* ---------------------------------- orders ---------------------------------- */

export async function updateOrderStatusAction(id: string, status: string): Promise<ActionResult> {
  try {
    await requireAdmin();
    const allowed = ["new", "confirmed", "completed", "cancelled"];
    if (!allowed.includes(status)) return { ok: false, error: "Invalid status." };
    const db = await getDb();
    await db.update(orderRequests).set({ status }).where(eq(orderRequests.id, id));
    return { ok: true };
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") return { ok: false, error: "Unauthorized" };
    return { ok: false, error: "Could not update the order." };
  }
}

export async function deleteOrderAction(id: string): Promise<ActionResult> {
  try {
    await requireAdmin();
    const db = await getDb();
    await db.delete(orderRequests).where(eq(orderRequests.id, id));
    return { ok: true };
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") return { ok: false, error: "Unauthorized" };
    return { ok: false, error: "Could not delete the order." };
  }
}

/* --------------------------------- password --------------------------------- */

export async function changePasswordAction(
  currentPassword: string,
  newPassword: string,
): Promise<ActionResult> {
  try {
    const admin = await requireAdmin();
    if (newPassword.length < 10) return { ok: false, error: "New password must be at least 10 characters." };
    const db = await getDb();
    const rows = await db.select().from(adminUsers).where(eq(adminUsers.id, admin.id)).limit(1);
    const user = rows[0];
    if (!user) return { ok: false, error: "Account not found." };
    const valid = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!valid) return { ok: false, error: "Current password is incorrect." };
    const hash = await bcrypt.hash(newPassword, 12);
    await db.update(adminUsers).set({ passwordHash: hash }).where(eq(adminUsers.id, admin.id));
    return { ok: true };
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") return { ok: false, error: "Unauthorized" };
    return { ok: false, error: "Could not change the password." };
  }
}

export async function countOrders(): Promise<number> {
  try {
    await requireAdmin();
    const db = await getDb();
    const rows = await db
      .select({ id: orderRequests.id })
      .from(orderRequests)
      .where(and(eq(orderRequests.status, "new")));
    return rows.length;
  } catch {
    return 0;
  }
}
