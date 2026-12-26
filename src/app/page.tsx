export const dynamic = "force-dynamic";

import Link from "next/link";
import type { Metadata } from "next";
import { getBranches, getCategories, getProducts } from "@/lib/queries";
import {
  CategoryGrid,
  EditorialSection,
  HomeHero,
  LocationsPreview,
  ProductGrid,
  SocialSection,
  WhySection,
} from "@/components/home/home-client";
import { HomeSectionsText } from "@/components/home/home-text";
import { IconArrowRight } from "@/components/icons";

export const metadata: Metadata = {
  title: { absolute: "Brand Shoes Syria | براند شوز — Shoes & Sneakers in Damascus" },
  description:
    "Brand Shoes Syria (براند شوز) — men's, women's, sports and casual shoes in Damascus. Two branches: Al Rawda and Al Mohafazah Square. Order via WhatsApp.",
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  const [categories, featured, newArrivals, branches] = await Promise.all([
    getCategories(true),
    getProducts({ featuredOnly: true, limit: 8 }),
    getProducts({ newArrivalsOnly: true, limit: 4 }),
    getBranches(true),
  ]);

  return (
    <>
      <HomeHero />
      <CategoryGrid categories={categories} />

      <section className="container-x pb-16 md:pb-24">
        <HomeSectionsText section="featured">
          <ProductGrid products={featured} priorityCount={4} />
        </HomeSectionsText>
        <div className="mt-10 flex justify-center">
          <Link href="/shop" className="btn btn-primary">
            <HomeSectionsText section="exploreAll" />
            <IconArrowRight className="h-4 w-4 rtl:rotate-180" />
          </Link>
        </div>
      </section>

      <EditorialSection />

      <section className="container-x py-16 md:py-24">
        <HomeSectionsText section="newArrivals">
          <ProductGrid products={newArrivals} />
        </HomeSectionsText>
      </section>

      <WhySection />
      <LocationsPreview branches={branches} />
      <SocialSection />
    </>
  );
}
