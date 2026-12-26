"use client";

import Link from "next/link";
import { useAdminLang } from "@/components/admin/admin-lang";
import { ImageSlot } from "@/components/image-slot";
import { formatPrice } from "@/lib/utils";
import type { ProductView } from "@/lib/types";
import { IconArrowRight, IconBox, IconClipboard, IconPlus, IconSparkle, IconTag } from "@/components/icons";

export type DashboardOrder = {
  id: string;
  customerName: string;
  phone: string;
  branchName: string;
  subtotal: number;
  currency: string;
  status: string;
  createdAt: string;
};

export function DashboardClient({
  stats,
  recent,
  orders,
  newOrderCount,
}: {
  stats: { total: number; active: number; outOfStock: number; newArrivals: number };
  recent: ProductView[];
  orders: DashboardOrder[];
  newOrderCount: number;
}) {
  const { t, tf, lang } = useAdminLang();

  const cards = [
    { label: "Total products", value: stats.total, icon: IconTag, href: "/admin/products" },
    { label: "Active products", value: stats.active, icon: IconSparkle, href: "/admin/products" },
    { label: "Out of stock", value: stats.outOfStock, icon: IconBox, href: "/admin/inventory" },
    { label: "New arrivals", value: stats.newArrivals, icon: IconArc, href: "/admin/products" },
    { label: "New order requests", value: newOrderCount, icon: IconClipboard, href: "/admin/orders" },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {cards.map((c) => (
          <Link key={c.label} href={c.href} className="card group p-5 transition-colors hover:border-accent/70">
            <div className="flex items-start justify-between">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-ink text-bg transition-colors group-hover:bg-accent group-hover:text-[#1a1408]">
                <c.icon className="h-4 w-4" />
              </span>
              <span className="text-3xl font-extrabold leading-none">{c.value}</span>
            </div>
            <p className="mt-4 text-xs font-semibold text-muted">{t(c.label)}</p>
          </Link>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        <Link href="/admin/products/new" className="btn btn-primary btn-sm">
          <IconPlus className="h-4 w-4" />
          {t("Add product")}
        </Link>
        <Link href="/admin/content" className="btn btn-outline btn-sm">
          {t("Edit website content")}
        </Link>
        <Link href="/admin/inventory" className="btn btn-outline btn-sm">
          {t("Update stock")}
        </Link>
        <Link href="/editor" target="_blank" className="btn btn-outline btn-sm">
          {t("Edit website")}
        </Link>
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <section className="card overflow-hidden">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <h2 className="text-base font-extrabold">{t("Recently added products")}</h2>
            <Link href="/admin/products" className="text-xs font-bold text-accent hover:underline">
              {t("View all")}
            </Link>
          </div>
          {recent.length === 0 ? (
            <p className="px-5 py-8 text-sm text-muted">
              {t("No products yet.")}{" "}
              <Link href="/admin/products/new" className="font-bold text-ink underline">
                {t("Add your first product")}
              </Link>
              .
            </p>
          ) : (
            <ul className="divide-y divide-line">
              {recent.map((p) => (
                <li key={p.id} className="flex items-center gap-3 px-5 py-3">
                  <ImageSlot src={p.images[0]?.url} alt={p.nameEn} className="h-12 w-10 shrink-0 rounded-lg" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold">{lang === "ar" ? p.nameAr || p.nameEn : p.nameEn}</p>
                    <p className="truncate text-xs text-muted" dir={lang === "ar" ? "ltr" : "rtl"}>
                      {lang === "ar" ? p.nameEn : p.nameAr}
                    </p>
                  </div>
                  <div className="text-end">
                    <p className="text-sm font-bold">{formatPrice(p.price, p.currency, "en")}</p>
                    <p className="mt-0.5 text-[11px] text-muted">
                      {p.isActive ? t("Published") : t("Draft")} · {tf("{n} in stock", { n: p.stock })}
                    </p>
                  </div>
                  <Link
                    href={`/admin/products/${p.id}`}
                    aria-label={`${t("Edit")} ${p.nameEn}`}
                    className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-muted hover:bg-ink/5 hover:text-ink"
                  >
                    <IconArrowRight className="h-4 w-4 rtl:rotate-180" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card overflow-hidden">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <h2 className="text-base font-extrabold">{t("Recent order requests")}</h2>
            <Link href="/admin/orders" className="text-xs font-bold text-accent hover:underline">
              {t("View all")}
            </Link>
          </div>
          {orders.length === 0 ? (
            <p className="px-5 py-8 text-sm text-muted">
              {t("No order requests yet. Requests sent through WhatsApp checkout appear here.")}
            </p>
          ) : (
            <ul className="divide-y divide-line">
              {orders.map((o) => (
                <li key={o.id} className="flex items-center gap-3 px-5 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold">{o.customerName}</p>
                    <p className="truncate text-xs text-muted" dir="ltr">
                      {o.phone} · {o.branchName || "—"}
                    </p>
                  </div>
                  <div className="text-end">
                    <p className="text-sm font-bold">{formatPrice(Number(o.subtotal), o.currency, "en")}</p>
                    <p className="mt-0.5 text-[11px] text-muted">{t(o.status)}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

function IconArc(p: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden {...p}>
      <path d="M5 19a9 9 0 1 1 14 0" />
      <path d="M12 12 15 9" />
    </svg>
  );
}
