export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProductBySlug, getRelatedProducts } from "@/lib/queries";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { ProductDetail } from "@/components/product-detail";
import { siteUrl } from "@/lib/site";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Product not found" };

  const url = `${siteUrl}/product/${product.slug}`;
  const title = `${product.nameEn} — ${product.nameAr}`;
  const description =
    (product.descriptionEn || product.descriptionAr || `${product.nameEn} at Brand Shoes Syria, Damascus.`).slice(
      0,
      158,
    );
  const image = product.images[0]?.url;

  return {
    title,
    description,
    alternates: { canonical: `/product/${product.slug}` },
    openGraph: {
      type: "website",
      url,
      title,
      description,
      images: image ? [{ url: image, alt: product.images[0]?.altEn || product.nameEn }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: image ? [image] : undefined,
    },
  };
}

export default async function ProductPage({ params }: { params: Params }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const related = await getRelatedProducts(product, 4);
  const url = `${siteUrl}/product/${product.slug}`;

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.nameEn,
    alternateName: product.nameAr,
    description: product.descriptionEn || product.descriptionAr || product.nameEn,
    sku: product.sku || undefined,
    url,
    ...(product.images.length
      ? { image: product.images.map((i) => (i.url.startsWith("http") ? i.url : `${siteUrl}${i.url}`)) }
      : {}),
    category: product.categoryNameEn || undefined,
    brand: { "@type": "Brand", name: "Brand Shoes Syria" },
    offers: {
      "@type": "Offer",
      url,
      price: product.price,
      priceCurrency: product.currency,
      availability: product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      seller: { "@type": "Organization", name: "Brand Shoes Syria" },
    },
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
      { "@type": "ListItem", position: 2, name: "Shop", item: `${siteUrl}/shop` },
      ...(product.categorySlug && product.categoryNameEn
        ? [
            {
              "@type": "ListItem",
              position: 3,
              name: product.categoryNameEn,
              item: `${siteUrl}/category/${product.categorySlug}`,
            },
          ]
        : []),
      {
        "@type": "ListItem",
        position: product.categorySlug ? 4 : 3,
        name: product.nameEn,
        item: url,
      },
    ],
  };

  return (
    <div className="pt-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd).replace(/</g, "\\u003c") }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, "\\u003c") }}
      />
      <div className="container-x">
        <Breadcrumbs
          items={[
            { href: "/", label: { en: "Home", ar: "الرئيسية" } },
            { href: "/shop", label: { en: "Shop", ar: "المتجر" } },
            ...(product.categorySlug && product.categoryNameEn
              ? [
                  {
                    href: `/category/${product.categorySlug}`,
                    label: {
                      en: product.categoryNameEn,
                      ar: product.categoryNameAr || product.categoryNameEn,
                    },
                  },
                ]
              : []),
            { label: { en: product.nameEn, ar: product.nameAr || product.nameEn } },
          ]}
        />
      </div>
      <ProductDetail product={product} related={related} />
    </div>
  );
}
