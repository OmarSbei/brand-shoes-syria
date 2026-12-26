import { z } from "zod";

const colorSchema = z.object({
  en: z.string().trim().min(1).max(40),
  ar: z.string().trim().max(40).default(""),
  hex: z
    .string()
    .trim()
    .regex(/^#[0-9a-fA-F]{6}$/, "Invalid hex color")
    .optional()
    .or(z.literal("")),
});

const imageSchema = z.object({
  url: z.string().trim().min(1).max(600),
  altEn: z.string().trim().max(160).optional().default(""),
  altAr: z.string().trim().max(160).optional().default(""),
});

export const productSchema = z.object({
  id: z.string().uuid().optional(),
  slug: z.string().trim().max(90).optional().default(""),
  sku: z.string().trim().max(60).default(""),
  nameEn: z.string().trim().min(1, "English name is required").max(140),
  nameAr: z.string().trim().min(1, "Arabic name is required").max(140),
  descriptionEn: z.string().trim().max(4000).default(""),
  descriptionAr: z.string().trim().max(4000).default(""),
  price: z.number().min(0, "Price must be 0 or more").max(999_999_999),
  previousPrice: z.number().min(0).max(999_999_999).nullable().default(null),
  currency: z.string().trim().min(1).max(8).default("SYP"),
  categoryId: z.string().uuid().nullable().default(null),
  sizes: z.array(z.string().trim().min(1).max(12)).max(40).default([]),
  colors: z.array(colorSchema).max(30).default([]),
  stock: z.number().int().min(0).max(1_000_000).default(0),
  isFeatured: z.boolean().default(false),
  isNewArrival: z.boolean().default(false),
  isActive: z.boolean().default(true),
  images: z.array(imageSchema).max(12).default([]),
});

export const categorySchema = z.object({
  id: z.string().uuid().optional(),
  slug: z.string().trim().max(60).optional().default(""),
  nameEn: z.string().trim().min(1, "English name is required").max(80),
  nameAr: z.string().trim().min(1, "Arabic name is required").max(80),
  descriptionEn: z.string().trim().max(600).default(""),
  descriptionAr: z.string().trim().max(600).default(""),
  imageUrl: z.string().trim().max(600).default(""),
  sortOrder: z.number().int().min(0).max(999).default(0),
  isActive: z.boolean().default(true),
});

export const branchSchema = z.object({
  id: z.string().uuid().optional(),
  slug: z.string().trim().max(60).optional().default(""),
  nameEn: z.string().trim().min(1, "English name is required").max(80),
  nameAr: z.string().trim().min(1, "Arabic name is required").max(80),
  addressEn: z.string().trim().max(300).default(""),
  addressAr: z.string().trim().max(300).default(""),
  phone: z.string().trim().max(30).default(""),
  mapsUrl: z.string().trim().max(500).default(""),
  hoursEn: z.string().trim().max(120).default(""),
  hoursAr: z.string().trim().max(120).default(""),
  sortOrder: z.number().int().min(0).max(99).default(0),
  isActive: z.boolean().default(true),
});

/** Partial update used by the on-site editor (inline edit mode). */
export const productInlineSchema = z.object({
  nameEn: z.string().trim().min(1, "English name is required").max(140).optional(),
  nameAr: z.string().trim().min(1, "Arabic name is required").max(140).optional(),
  descriptionEn: z.string().trim().max(4000).optional(),
  descriptionAr: z.string().trim().max(4000).optional(),
  price: z.number().min(0, "Price must be 0 or more").max(999_999_999).optional(),
  previousPrice: z.number().min(0).max(999_999_999).nullable().optional(),
  stock: z.number().int().min(0).max(1_000_000).optional(),
  categoryId: z.string().uuid().nullable().optional(),
  sizes: z.array(z.string().trim().min(1).max(20)).max(40).optional(),
  isActive: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
  isNewArrival: z.boolean().optional(),
  images: z.array(z.object({ url: z.string().trim().min(1).max(600) })).max(12).optional(),
});

export const categoryInlineSchema = z.object({
  nameEn: z.string().trim().min(1).max(80).optional(),
  nameAr: z.string().trim().min(1).max(80).optional(),
  descriptionEn: z.string().trim().max(600).optional(),
  descriptionAr: z.string().trim().max(600).optional(),
  imageUrl: z.string().trim().max(600).optional(),
});

export const branchInlineSchema = z.object({
  nameEn: z.string().trim().min(1).max(80).optional(),
  nameAr: z.string().trim().min(1).max(80).optional(),
  addressEn: z.string().trim().max(300).optional(),
  addressAr: z.string().trim().max(300).optional(),
  phone: z.string().trim().max(30).optional(),
  hoursEn: z.string().trim().max(120).optional(),
  hoursAr: z.string().trim().max(120).optional(),
});

export const settingsSchema = z.object({
  entries: z
    .array(
      z.object({
        key: z.string().trim().min(1).max(80).regex(/^[a-z0-9_]+$/),
        valueEn: z.string().max(6000).default(""),
        valueAr: z.string().max(6000).default(""),
      }),
    )
    .max(80),
});
