import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAdmin } from "@/lib/auth";
import { EditorEntry } from "@/components/editor/editor-entry";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Edit mode",
  robots: { index: false, follow: false },
};

/**
 * Owner entry point: /editor turns on edit mode and opens the homepage.
 * Not signed in -> the admin login page, then back here.
 */
export default async function EditorPage() {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login?next=/editor");
  return <EditorEntry />;
}
