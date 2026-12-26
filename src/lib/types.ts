export type Bi = { en: string; ar: string };

export type ColorOption = { en: string; ar: string; hex?: string };

export type ProductImage = {
  id: string;
  url: string;
  altEn: string;
  altAr: string;
};

export type ProductView = {
  id: string;
  slug: string;
  sku: string;
  nameEn: string;
  nameAr: string;
  descriptionEn: string;
  descriptionAr: string;
  price: number;
  previousPrice: number | null;
  currency: string;
  categoryId: string | null;
  categorySlug: string | null;
  categoryNameEn: string | null;
  categoryNameAr: string | null;
  sizes: string[];
  colors: ColorOption[];
  stock: number;
  isFeatured: boolean;
  isNewArrival: boolean;
  isActive: boolean;
  createdAt: string;
  images: ProductImage[];
};

export type CategoryView = {
  id: string;
  slug: string;
  nameEn: string;
  nameAr: string;
  descriptionEn: string;
  descriptionAr: string;
  imageUrl: string;
  sortOrder: number;
  isActive: boolean;
  productCount?: number;
};

export type BranchView = {
  id: string;
  slug: string;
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

export type SettingsMap = Record<string, Bi>;
