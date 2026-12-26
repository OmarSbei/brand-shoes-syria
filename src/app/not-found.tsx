"use client";

import Link from "next/link";
import { useSite } from "@/components/site-provider";
import { IconArrowRight } from "@/components/icons";

export default function NotFound() {
  const { t } = useSite();
  return (
    <div className="container-x flex flex-col items-center justify-center py-28 text-center">
      <p className="eyebrow">404</p>
      <h1 className="display mt-3 text-4xl sm:text-6xl">{t("notFound.title")}</h1>
      <p className="mt-4 max-w-md text-sm text-muted md:text-base">{t("notFound.text")}</p>
      <Link href="/" className="btn btn-primary mt-8">
        {t("common.backHome")}
        <IconArrowRight className="h-4 w-4 rtl:rotate-180" />
      </Link>
    </div>
  );
}
