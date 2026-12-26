import { getBranches } from "@/lib/queries";
import { BranchesManager } from "@/components/admin/branches-manager";

export const dynamic = "force-dynamic";

export default async function AdminBranchesPage() {
  const branches = await getBranches(false);
  return <BranchesManager branches={branches} />;
}
