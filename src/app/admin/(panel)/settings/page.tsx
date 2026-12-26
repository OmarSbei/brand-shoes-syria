import { getAdmin } from "@/lib/auth";
import { SettingsManager } from "@/components/admin/settings-manager";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const admin = await getAdmin();
  const storageMode =
    process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY
      ? `Supabase Storage (bucket: ${process.env.SUPABASE_STORAGE_BUCKET || "product-images"})`
      : "Local server disk (public/uploads)";
  const databaseMode = process.env.DATABASE_URL?.trim()
    ? "PostgreSQL via DATABASE_URL"
    : "Embedded PostgreSQL (local .pgdata folder)";

  return (
    <SettingsManager
      admin={{ username: admin?.username ?? "", email: admin?.email ?? "" }}
      storageMode={storageMode}
      databaseMode={databaseMode}
    />
  );
}
