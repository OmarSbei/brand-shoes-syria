import { getProducts } from "@/lib/queries";
import { InventoryManager } from "@/components/admin/inventory-manager";

export const dynamic = "force-dynamic";

export default async function AdminInventoryPage() {
  const products = await getProducts({ includeInactive: true });
  return <InventoryManager products={products} />;
}
