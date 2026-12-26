import Link from "next/link";
import { getCategories } from "@/lib/queries";
import { ProductForm } from "@/components/admin/product-form";
import { AdminNote, AdminNoteBack } from "@/components/admin/small-ui";
import { IconArrowLeft } from "@/components/icons";

export const dynamic = "force-dynamic";

export default async function AdminNewProductPage() {
  const categories = await getCategories(false);
  return (
    <div className="space-y-5">
      <Link href="/admin/products" className="inline-flex items-center gap-1.5 text-xs font-bold text-muted hover:text-ink">
        <IconArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" />
        <AdminNoteBack en="Back to products" />
      </Link>
      <AdminNote en="Fill in the product details and press Publish product. It appears on the store immediately." />
      <ProductForm categories={categories} />
    </div>
  );
}
