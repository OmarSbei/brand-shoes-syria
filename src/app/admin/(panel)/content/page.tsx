import { getSettings } from "@/lib/queries";
import { ContentManager } from "@/components/admin/content-manager";

export const dynamic = "force-dynamic";

export default async function AdminContentPage() {
  const settings = await getSettings();
  return <ContentManager settings={settings} />;
}
