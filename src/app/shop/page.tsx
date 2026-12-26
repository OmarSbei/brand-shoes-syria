export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import { getCategories, getProducts } from "@/lib/queries";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { PageHero } from "@/components/page-hero";
import { ShopClient } from "@/components/shop-client";

export const metadata: Metadata = {
  title: "All Products — Shoes & Sneakers in Damascus",
  description:
    "Browse all shoes at Brand Shoes Syria: men's, women's, sports and casual footwear. Filter by category, price, size and color. Damascus, Syria.",
  alternates: { canonical: "/shop" },
};

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const sp = await searchParams;
  const [products, categories] = await Promise.all([getProducts({}), getCategories(true)]);
  const q = typeof sp.q === "string" ? sp.q.slice(0, 80) : "";

  return (
    <div className="container-x py-6 md:py-10">
      <Breadcrumbs
        items={[
          { href: "/", label: { en: "Home", ar: "الرئيسية" } },
          { label: { en: "Shop", ar: "المتجر" } },
        ]}
      />
      <PageHero
        eyebrow={{ en: "BRAND SHOES SYRIA", ar: "براند شوز سوريا" }}
        title={{ en: "All Products", ar: "جميع المنتجات" }}
        subtitle={{
          en: "Explore the full Brand Shoes Syria collection in Damascus.",
          ar: "اكتشف تشكيلة براند شوز سوريا كاملة في دمشق.",
        }}
      />
      <ShopClient products={products} categories={categories} initialQuery={q} />
    </div>
  );
}
