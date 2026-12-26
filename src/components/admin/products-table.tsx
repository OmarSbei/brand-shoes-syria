"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { deleteProductAction, quickUpdateProductAction } from "@/app/admin/actions";
import { useAdminLang } from "@/components/admin/admin-lang";
import { ImageSlot } from "@/components/image-slot";
import { StatusMessage } from "@/components/admin/ui";
import type { CategoryView, ProductView } from "@/lib/types";
import { formatPrice } from "@/lib/utils";
import { IconEye, IconPlus, IconSearch, IconTrash } from "@/components/icons";

type Status = { type: "ok" | "error"; text: string } | null;

export function ProductsTable({
  products,
  categories,
}: {
  products: ProductView[];
  categories: CategoryView[];
}) {
  const router = useRouter();
  const { t, tf, lang } = useAdminLang();
  const [rows, setRows] = useState(products);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<Status>(null);

  useEffect(() => setRows(products), [products]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((p) =>
      `${p.nameEn} ${p.nameAr} ${p.sku} ${p.categoryNameEn ?? ""} ${p.categoryNameAr ?? ""}`.toLowerCase().includes(q),
    );
  }, [rows, query]);

  const patch = async (p: ProductView, change: { isActive?: boolean; isFeatured?: boolean; isNewArrival?: boolean }) => {
    setStatus(null);
    setRows((prev) => prev.map((r) => (r.id === p.id ? { ...r, ...change } : r)));
    const res = await quickUpdateProductAction(p.id, change);
    if (!res.ok) {
      setRows((prev) =>
        prev.map((r) =>
          r.id === p.id ? { ...r, isActive: p.isActive, isFeatured: p.isFeatured, isNewArrival: p.isNewArrival } : r,
        ),
      );
      setStatus({ type: "error", text: res.error });
      return;
    }
    router.refresh();
  };

  const remove = async (p: ProductView) => {
    if (!window.confirm(tf("Delete \"{name}\" permanently? This cannot be undone.", { name: p.nameEn }))) return;
    setStatus(null);
    const res = await deleteProductAction(p.id);
    if (!res.ok) {
      setStatus({ type: "error", text: res.error });
      return;
    }
    setRows((prev) => prev.filter((r) => r.id !== p.id));
    setStatus({ type: "ok", text: tf("\"{name}\" was deleted.", { name: p.nameEn }) });
    router.refresh();
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
          <IconSearch className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("Search products...")}
            className="input admin-input ps-9"
            aria-label={t("Search products")}
          />
        </div>
        <StatusMessage status={status} />
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full min-w-[880px] text-sm">
          <thead>
            <tr className="border-b border-line text-start text-[11px] uppercase tracking-wider text-muted">
              <th className="px-4 py-3 text-start font-bold">{t("Product")}</th>
              <th className="px-4 py-3 text-start font-bold">{t("Category")}</th>
              <th className="px-4 py-3 text-start font-bold">{t("Price")}</th>
              <th className="px-4 py-3 text-start font-bold">{t("Stock")}</th>
              <th className="px-4 py-3 text-start font-bold">{t("Flags")}</th>
              <th className="px-4 py-3 text-start font-bold">{t("Published")}</th>
              <th className="px-4 py-3 text-end font-bold">{t("Actions")}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {filtered.map((p) => (
              <tr key={p.id} className="align-middle">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <ImageSlot src={p.images[0]?.url} alt={p.nameEn} className="h-14 w-12 shrink-0 rounded-lg" />
                    <div className="min-w-0">
                      <p className="truncate font-bold">{lang === "ar" ? p.nameAr || p.nameEn : p.nameEn}</p>
                      <p className="truncate text-xs text-muted" dir={lang === "ar" ? "ltr" : "rtl"}>
                        {lang === "ar" ? p.nameEn : p.nameAr}
                        {p.sku ? ` · ${p.sku}` : ""}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-xs text-muted">
                  {p.categoryNameEn ? (lang === "ar" ? p.categoryNameAr || p.categoryNameEn : p.categoryNameEn) : "—"}
                </td>
                <td className="px-4 py-3">
                  <span className="font-bold">{formatPrice(p.price, p.currency, "en")}</span>
                  {p.previousPrice && p.previousPrice > p.price ? (
                    <span className="block text-[11px] text-muted line-through">
                      {formatPrice(p.previousPrice, p.currency, "en")}
                    </span>
                  ) : null}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                      p.stock <= 0
                        ? "bg-red-500/10 text-red-600 dark:text-red-400"
                        : p.stock <= 5
                          ? "bg-amber-500/15 text-amber-700 dark:text-amber-400"
                          : "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                    }`}
                  >
                    {p.stock}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => patch(p, { isFeatured: !p.isFeatured })}
                      aria-pressed={p.isFeatured}
                      className={`rounded-full border px-2.5 py-1 text-[11px] font-bold transition-colors ${
                        p.isFeatured
                          ? "border-ink bg-ink text-bg"
                          : "border-line text-muted hover:border-ink hover:text-ink"
                      }`}
                    >
                      {t("Featured")}
                    </button>
                    <button
                      type="button"
                      onClick={() => patch(p, { isNewArrival: !p.isNewArrival })}
                      aria-pressed={p.isNewArrival}
                      className={`rounded-full border px-2.5 py-1 text-[11px] font-bold transition-colors ${
                        p.isNewArrival
                          ? "border-ink bg-ink text-bg"
                          : "border-line text-muted hover:border-ink hover:text-ink"
                      }`}
                    >
                      {t("New")}
                    </button>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={p.isActive}
                    onClick={() => patch(p, { isActive: !p.isActive })}
                    className={`inline-flex items-center gap-2 rounded-full border px-2.5 py-1 text-[11px] font-bold transition-colors ${
                      p.isActive
                        ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                        : "border-line text-muted hover:border-ink hover:text-ink"
                    }`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${p.isActive ? "bg-emerald-500" : "bg-muted"}`} />
                    {p.isActive ? t("Published") : t("Draft")}
                  </button>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-1">
                    <Link
                      href={`/product/${p.slug}`}
                      target="_blank"
                      aria-label={tf("View {name} on the store", { name: p.nameEn })}
                      className="grid h-8 w-8 place-items-center rounded-full text-muted hover:bg-ink/5 hover:text-ink"
                    >
                      <IconEye className="h-4 w-4" />
                    </Link>
                    <Link href={`/admin/products/${p.id}`} className="btn btn-outline btn-sm">
                      {t("Edit")}
                    </Link>
                    <button
                      type="button"
                      onClick={() => remove(p)}
                      aria-label={tf("Delete {name}", { name: p.nameEn })}
                      className="grid h-8 w-8 place-items-center rounded-full text-muted hover:bg-red-500/10 hover:text-red-600"
                    >
                      <IconTrash className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-sm text-muted">
                  {t("No products found.")}{" "}
                  <Link href="/admin/products/new" className="inline-flex items-center gap-1 font-bold text-ink underline">
                    <IconPlus className="h-4 w-4" /> {t("Add a product")}
                  </Link>
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
      {categories.length === 0 ? (
        <p className="text-xs text-muted">
          {t("Tip: add categories first so products can appear in the right collections.")}
        </p>
      ) : null}
    </div>
  );
}
