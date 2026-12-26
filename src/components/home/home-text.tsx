"use client";

import type { ReactNode } from "react";
import { useSite } from "@/components/site-provider";
import { SectionHeader } from "@/components/home/home-client";

/** Localized section headers for server-rendered homepage sections. */
export function HomeSectionsText({
  section,
  children,
}: {
  section: "featured" | "newArrivals" | "exploreAll";
  children?: ReactNode;
}) {
  const { t, lang } = useSite();
  const ar = lang === "ar";

  if (section === "exploreAll") return <>{t("home.exploreAll")}</>;

  if (section === "featured") {
    return (
      <>
        <SectionHeader
          eyebrow={ar ? "مختارات" : "CURATED FOR YOU"}
          title={t("home.featuredTitle")}
          subtitle={t("home.featuredSubtitle")}
          action={{ href: "/shop", label: t("common.viewAll") }}
        />
        {children}
      </>
    );
  }

  return (
    <>
      <SectionHeader
        eyebrow={ar ? "جديد" : "JUST IN"}
        title={t("home.newArrivalsTitle")}
        subtitle={t("home.newArrivalsSubtitle")}
        action={{ href: "/new-arrivals", label: t("common.viewAll") }}
      />
      {children}
    </>
  );
}
