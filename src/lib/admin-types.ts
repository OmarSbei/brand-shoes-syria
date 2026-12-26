import type { ColorOption } from "@/db/schema";

export type ImageInput = { url: string; altEn?: string; altAr?: string };

export type ProductInput = {
  id?: string;
  slug?: string;
  sku: string;
  nameEn: string;
  nameAr: string;
  descriptionEn: string;
  descriptionAr: string;
  price: number;
  previousPrice: number | null;
  currency: string;
  categoryId: string | null;
  sizes: string[];
  colors: ColorOption[];
  stock: number;
  isFeatured: boolean;
  isNewArrival: boolean;
  isActive: boolean;
  images: ImageInput[];
};

export type CategoryInput = {
  id?: string;
  slug?: string;
  nameEn: string;
  nameAr: string;
  descriptionEn: string;
  descriptionAr: string;
  imageUrl: string;
  sortOrder: number;
  isActive: boolean;
};

export type BranchInput = {
  id?: string;
  slug?: string;
  nameEn: string;
  nameAr: string;
  addressEn: string;
  addressAr: string;
  phone: string;
  mapsUrl: string;
  hoursEn: string;
  hoursAr: string;
  sortOrder: number;
  isActive: boolean;
};

export type SettingEntry = { key: string; valueEn: string; valueAr: string };

export type ProductInlineInput = {
  nameEn?: string;
  nameAr?: string;
  descriptionEn?: string;
  descriptionAr?: string;
  price?: number;
  previousPrice?: number | null;
  stock?: number;
  categoryId?: string | null;
  sizes?: string[];
  isActive?: boolean;
  isFeatured?: boolean;
  isNewArrival?: boolean;
  images?: { url: string }[];
};

export type CategoryInlineInput = {
  nameEn?: string;
  nameAr?: string;
  descriptionEn?: string;
  descriptionAr?: string;
  imageUrl?: string;
};

export type BranchInlineInput = {
  nameEn?: string;
  nameAr?: string;
  addressEn?: string;
  addressAr?: string;
  phone?: string;
  hoursEn?: string;
  hoursAr?: string;
};

export type ActionResult = { ok: true; id?: string } | { ok: false; error: string };

export type OrderRow = {
  id: string;
  customerName: string;
  phone: string;
  branchName: string;
  branchPhone: string;
  items: {
    nameEn: string;
    nameAr: string;
    size: string;
    colorEn: string;
    colorAr: string;
    quantity: number;
    price: number;
    currency: string;
    image?: string;
  }[];
  subtotal: number;
  currency: string;
  notes: string;
  language: string;
  status: string;
  createdAt: string;
};
