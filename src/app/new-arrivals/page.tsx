export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import { getCategories, getProducts } from "@/lib/queries";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { PageHero } from "@/components/page-hero";
import { ShopClient } from "@/components/shop-client";

export const metadata: Metadata = {
  title: "New Arrivals — Latest Shoes in Damascus",
  description:
    "The latest shoes to arrive at Brand Shoes Syria in Damascus. See new men's, women's, sports and casual styles. Order via WhatsApp.",
  alternates: { canonical: "/new-arrivals" },
};

export default async function NewArrivalsPage() {
  const [products, categories] = await Promise.all([
    getProducts({ newArrivalsOnly: true }),
    getCategories(true),
  ]);

  return (
    <div className="container-x py-6 md:py-10">
      <Breadcrumbs
        items={[
          { href: "/", label: { en: "Home", ar: "الرئيسية" } },
          { label: { en: "New Arrivals", ar: "وصل حديثاً" } },
        ]}
      />
      <PageHero
        eyebrow={{ en: "JUST IN", ar: "جديد" }}
        title={{ en: "New Arrivals", ar: "وصل حديثاً" }}
        subtitle={{
          en: "The latest styles added to our store.",
          ar: "أحدث الموديلات المضافة إلى متجرنا.",
        }}
      />
      <ShopClient products={products} categories={categories} />
    </div>
  );
}
