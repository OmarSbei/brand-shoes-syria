export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { ExchangeContent } from "@/components/legal-content";

export const metadata: Metadata = {
  title: "Exchange Policy — سياسة الاستبدال",
  description:
    "Exchange Policy of Brand Shoes Syria: no ordinary returns or refunds. Exchanges are requested through the store according to its conditions. Contact the store before visiting.",
  alternates: { canonical: "/exchange-policy" },
};

export default function ExchangePolicyPage() {
  return (
    <div className="pt-6">
      <div className="container-x">
        <Breadcrumbs
          items={[
            { href: "/", label: { en: "Home", ar: "الرئيسية" } },
            { label: { en: "Exchange Policy", ar: "سياسة الاستبدال" } },
          ]}
        />
      </div>
      <ExchangeContent />
    </div>
  );
}
