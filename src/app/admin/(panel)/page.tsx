import { desc, eq, sql } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { orderRequests } from "@/db/schema";
import { getAdminStats, getProducts } from "@/lib/queries";
import { DashboardClient } from "@/components/admin/dashboard-client";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const db = await getDb();
  const [stats, recent, orderRows, newOrderCount] = await Promise.all([
    getAdminStats(),
    getProducts({ includeInactive: true, limit: 5 }),
    db
      .select({
        id: orderRequests.id,
        customerName: orderRequests.customerName,
        phone: orderRequests.phone,
        branchName: orderRequests.branchName,
        subtotal: orderRequests.subtotal,
        currency: orderRequests.currency,
        status: orderRequests.status,
        createdAt: orderRequests.createdAt,
      })
      .from(orderRequests)
      .orderBy(desc(orderRequests.createdAt))
      .limit(5),
    db
      .select({ count: sql<number>`count(*)`.mapWith(Number) })
      .from(orderRequests)
      .where(eq(orderRequests.status, "new"))
      .then((r) => r[0]?.count ?? 0),
  ]);

  const orders = orderRows.map((o) => ({
    id: o.id,
    customerName: o.customerName,
    phone: o.phone,
    branchName: o.branchName,
    subtotal: Number(o.subtotal),
    currency: o.currency,
    status: o.status,
    createdAt: o.createdAt.toISOString(),
  }));

  return <DashboardClient stats={stats} recent={recent} orders={orders} newOrderCount={newOrderCount} />;
}
