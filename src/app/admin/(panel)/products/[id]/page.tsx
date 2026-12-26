import Link from "next/link";
import { notFound } from "next/navigation";
import { getCategories, getProductById } from "@/lib/queries";
import { ProductForm } from "@/components/admin/product-form";
import { AdminNoteBack, EditProductHeading, ViewOnStoreLink } from "@/components/admin/small-ui";
import type { ProductInput } from "@/lib/admin-types";
import { IconArrowLeft } from "@/components/icons";

export const dynamic = "force-dynamic";

export default async function AdminEditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [product, categories] = await Promise.all([getProductById(id), getCategories(false)]);
  if (!product) notFound();

  const initial: ProductInput = {
    id: product.id,
    slug: product.slug,
    sku: product.sku,
    nameEn: product.nameEn,
    nameAr: product.nameAr,
    descriptionEn: product.descriptionEn,
    descriptionAr: product.descriptionAr,
    price: product.price,
    previousPrice: product.previousPrice,
    currency: product.currency,
    categoryId: product.categoryId,
    sizes: product.sizes,
    colors: product.colors,
    stock: product.stock,
    isFeatured: product.isFeatured,
    isNewArrival: product.isNewArrival,
    isActive: product.isActive,
    images: product.images.map((i) => ({ url: i.url, altEn: i.altEn, altAr: i.altAr })),
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link href="/admin/products" className="inline-flex items-center gap-1.5 text-xs font-bold text-muted hover:text-ink">
          <IconArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" />
          <AdminNoteBack en="Back to products" />
        </Link>
        <ViewOnStoreLink href={`/product/${product.slug}`} />
      </div>
      <div>
        <EditProductHeading name={product.nameEn} />
        <p className="mt-0.5 text-xs text-muted" dir="ltr">
          /{product.slug}
        </p>
      </div>
      <ProductForm initial={initial} categories={categories} />
    </div>
  );
}
