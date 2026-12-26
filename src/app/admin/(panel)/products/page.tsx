import { getCategories, getProducts } from "@/lib/queries";
import { ProductsTable } from "@/components/admin/products-table";
import { AdminLinkButton, AdminNote } from "@/components/admin/small-ui";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const [products, categories] = await Promise.all([
    getProducts({ includeInactive: true }),
    getCategories(false),
  ]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <AdminNote
          en="{n} products in total. Published products appear on the store immediately."
          vars={{ n: products.length }}
        />
        <AdminLinkButton href="/admin/products/new" en="Add product" primary withPlus />
      </div>
      <ProductsTable products={products} categories={categories} />
    </div>
  );
}
