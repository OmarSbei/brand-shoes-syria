import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { PrivacyContent } from "@/components/legal-content";

export const metadata: Metadata = {
  title: "Privacy Policy — سياسة الخصوصية",
  description:
    "Privacy Policy of Brand Shoes Syria: what information is collected, how it is used and stored, cookies and local storage, WhatsApp communication and your rights.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <div className="pt-6">
      <div className="container-x">
        <Breadcrumbs
          items={[
            { href: "/", label: { en: "Home", ar: "الرئيسية" } },
            { label: { en: "Privacy Policy", ar: "سياسة الخصوصية" } },
          ]}
        />
      </div>
      <PrivacyContent />
    </div>
  );
}
