export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import { getBranches } from "@/lib/queries";
import { LocationsContent } from "@/components/locations-content";
import { siteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Our Locations — Shoe Store in Damascus",
  description:
    "Brand Shoes Syria has two branches in Damascus: Al Rawda (Al Jisr Al Abyad – start of Al Rawda road) and Al Mohafazah Square (next to Al Haram Center for Transfers).",
  alternates: { canonical: "/locations" },
};

export default async function LocationsPage() {
  const branches = await getBranches(true);

  const jsonLd = branches.map((b) => ({
    "@context": "https://schema.org",
    "@type": "ShoeStore",
    "@id": `${siteUrl}/locations#${b.slug}`,
    name: `${b.nameEn} — Brand Shoes Syria`,
    alternateName: `${b.nameAr} — براند شوز`,
    url: `${siteUrl}/locations`,
    telephone: b.phone.startsWith("0") ? `+963${b.phone.slice(1)}` : b.phone,
    hasMap: b.mapsUrl || undefined,
    address: {
      "@type": "PostalAddress",
      streetAddress: b.addressEn,
      addressLocality: "Damascus",
      addressCountry: "SY",
    },
    parentOrganization: { "@type": "Organization", name: "Brand Shoes Syria", url: siteUrl },
  }));

  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
      { "@type": "ListItem", position: 2, name: "Our Locations", item: `${siteUrl}/locations` },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb).replace(/</g, "\\u003c") }}
      />
      <LocationsContent branches={branches} />
    </>
  );
}
