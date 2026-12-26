export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import { getBranches } from "@/lib/queries";
import { AboutContent } from "@/components/about-content";
import { FAQ } from "@/lib/faq";
import { siteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "About Brand Shoes Syria — Footwear Store in Damascus",
  description:
    "Learn about Brand Shoes Syria (براند شوز): men's, women's, sports and casual shoes, with two branches in Damascus — Al Rawda and Al Mohafazah Square.",
  alternates: { canonical: "/about" },
};

export default async function AboutPage() {
  const branches = await getBranches(true);

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ.map((item) => ({
      "@type": "Question",
      name: item.q.en,
      acceptedAnswer: { "@type": "Answer", text: item.a.en },
    })),
  };

  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
      { "@type": "ListItem", position: 2, name: "About", item: `${siteUrl}/about` },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c") }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb).replace(/</g, "\\u003c") }}
      />
      <AboutContent branches={branches} />
    </>
  );
}
