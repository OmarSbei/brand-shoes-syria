import { desc, eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { branches, orderRequests } from "@/db/schema";
import { OrdersTable } from "@/components/admin/orders-table";
import type { OrderRow } from "@/lib/admin-types";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  const db = await getDb();
  const rows = await db
    .select({
      order: orderRequests,
      branchPhone: branches.phone,
    })
    .from(orderRequests)
    .leftJoin(branches, eq(orderRequests.branchId, branches.id))
    .orderBy(desc(orderRequests.createdAt))
    .limit(200);

  const orders: OrderRow[] = rows.map(({ order, branchPhone }) => ({
    id: order.id,
    customerName: order.customerName,
    phone: order.phone,
    branchName: order.branchName,
    branchPhone: branchPhone ?? "",
    items: Array.isArray(order.items) ? order.items : [],
    subtotal: Number(order.subtotal),
    currency: order.currency,
    notes: order.notes,
    language: order.language,
    status: order.status,
    createdAt: order.createdAt.toISOString(),
  }));

  return <OrdersTable orders={orders} />;
}
