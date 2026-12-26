import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { TermsContent } from "@/components/legal-content";

export const metadata: Metadata = {
  title: "Terms of Use — شروط الاستخدام",
  description:
    "Terms of Use for Brand Shoes Syria: website usage, product information, pricing, ordering procedure, WhatsApp order confirmation and customer responsibilities.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <div className="pt-6">
      <div className="container-x">
        <Breadcrumbs
          items={[
            { href: "/", label: { en: "Home", ar: "الرئيسية" } },
            { label: { en: "Terms of Use", ar: "شروط الاستخدام" } },
          ]}
        />
      </div>
      <TermsContent />
    </div>
  );
}
