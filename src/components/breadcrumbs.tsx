"use client";

import Link from "next/link";
import { useSite } from "@/components/site-provider";
import type { Bi } from "@/lib/types";

export function Breadcrumbs({ items }: { items: { href?: string; label: Bi }[] }) {
  const { lang, t } = useSite();
  return (
    <nav aria-label="Breadcrumb" className="mb-6">
      <ol className="flex flex-wrap items-center gap-1.5 text-xs text-muted">
        {items.map((item, i) => {
          const label = lang === "ar" ? item.label.ar || item.label.en : item.label.en;
          const last = i === items.length - 1;
          return (
            <li key={`${label}-${i}`} className="flex items-center gap-1.5">
              {i > 0 ? (
                <span aria-hidden className="text-line-strong">
                  /
                </span>
              ) : null}
              {item.href && !last ? (
                <Link href={item.href} className="transition-colors hover:text-ink">
                  {label}
                </Link>
              ) : (
                <span aria-current={last ? "page" : undefined} className="font-semibold text-ink">
                  {label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
      <span className="sr-only">{t("nav.home")}</span>
    </nav>
  );
}
