export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCategories, getProducts } from "@/lib/queries";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { PageHero } from "@/components/page-hero";
import { ShopClient } from "@/components/shop-client";
import { CategoryEditButton } from "@/components/editor/editor-controls";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const categories = await getCategories(true);
  const cat = categories.find((c) => c.slug === slug);
  if (!cat) return { title: "Category" };
  return {
    title: `${cat.nameEn} in Damascus | ${cat.nameAr}`,
    description:
      cat.descriptionEn ||
      `Shop ${cat.nameEn.toLowerCase()} at Brand Shoes Syria in Damascus. Al Rawda and Al Mohafazah branches. Order via WhatsApp.`,
    alternates: { canonical: `/category/${cat.slug}` },
    openGraph: {
      title: `${cat.nameEn} | Brand Shoes Syria`,
      description: cat.descriptionEn || `Shop ${cat.nameEn.toLowerCase()} in Damascus.`,
      url: `/category/${cat.slug}`,
    },
  };
}

export default async function CategoryPage({ params }: { params: Params }) {
  const { slug } = await params;
  const categories = await getCategories(true);
  const cat = categories.find((c) => c.slug === slug);
  if (!cat) notFound();

  const products = await getProducts({ categorySlug: slug });

  return (
    <div className="container-x py-6 md:py-10">
      <Breadcrumbs
        items={[
          { href: "/", label: { en: "Home", ar: "الرئيسية" } },
          { href: "/shop", label: { en: "Shop", ar: "المتجر" } },
          { label: { en: cat.nameEn, ar: cat.nameAr } },
        ]}
      />
      <PageHero
        eyebrow={{ en: "COLLECTION", ar: "تشكيلة" }}
        title={{ en: cat.nameEn, ar: cat.nameAr }}
        subtitle={{
          en: cat.descriptionEn || `Shop ${cat.nameEn.toLowerCase()} at Brand Shoes Syria in Damascus.`,
          ar: cat.descriptionAr || `${cat.nameAr} من براند شوز سوريا في دمشق.`,
        }}
      />
      <CategoryEditButton category={cat} withLabel />
      <ShopClient
        products={products}
        categories={categories}
        lockedCategorySlug={cat.slug}
      />
    </div>
  );
}
