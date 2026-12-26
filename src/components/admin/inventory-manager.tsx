"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { quickUpdateProductAction } from "@/app/admin/actions";
import { useAdminLang } from "@/components/admin/admin-lang";
import { StatusMessage } from "@/components/admin/ui";
import type { ProductView } from "@/lib/types";
import { IconCheck } from "@/components/icons";

type Status = { type: "ok" | "error"; text: string } | null;

export function InventoryManager({ products }: { products: ProductView[] }) {
  const router = useRouter();
  const { t, tf, lang } = useAdminLang();
  const [rows, setRows] = useState(products);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<Status>(null);
  const [onlyLow, setOnlyLow] = useState(false);
  const [savingId, setSavingId] = useState<string | null>(null);

  useEffect(() => setRows(products), [products]);

  const visible = onlyLow ? rows.filter((p) => p.stock <= 5) : rows;

  const save = async (p: ProductView) => {
    const raw = drafts[p.id] ?? String(p.stock);
    const value = Math.max(0, Math.floor(Number(raw) || 0));
    setSavingId(p.id);
    setStatus(null);
    const res = await quickUpdateProductAction(p.id, { stock: value });
    setSavingId(null);
    if (!res.ok) {
      setStatus({ type: "error", text: res.error });
      return;
    }
    setRows((prev) => prev.map((r) => (r.id === p.id ? { ...r, stock: value } : r)));
    setDrafts((d) => {
      const next = { ...d };
      delete next[p.id];
      return next;
    });
    setStatus({ type: "ok", text: tf("Stock updated for \"{name}\".", { name: p.nameEn }) });
    router.refresh();
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold">
          <input
            type="checkbox"
            checked={onlyLow}
            onChange={(e) => setOnlyLow(e.target.checked)}
            className="h-4 w-4 accent-[var(--accent)]"
          />
          {t("Show low / out-of-stock only (5 or fewer)")}
        </label>
        <StatusMessage status={status} />
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full min-w-[620px] text-sm">
          <thead>
            <tr className="border-b border-line text-[11px] uppercase tracking-wider text-muted">
              <th className="px-4 py-3 text-start font-bold">{t("Product")}</th>
              <th className="px-4 py-3 text-start font-bold">{t("Status")}</th>
              <th className="px-4 py-3 text-start font-bold">{t("Stock quantity")}</th>
              <th className="px-4 py-3 text-end font-bold">{t("Update")}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {visible.map((p) => {
              const draft = drafts[p.id] ?? String(p.stock);
              const dirty = draft !== String(p.stock);
              return (
                <tr key={p.id}>
                  <td className="px-4 py-3">
                    <p className="font-bold">{lang === "ar" ? p.nameAr || p.nameEn : p.nameEn}</p>
                    <p className="text-xs text-muted" dir={lang === "ar" ? "ltr" : "rtl"}>
                      {lang === "ar" ? p.nameEn : p.nameAr}
                    </p>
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
                      {p.stock <= 0 ? t("Out of stock") : p.stock <= 5 ? t("Low stock") : t("In stock")}
                    </span>
                    {!p.isActive ? <span className="ms-2 text-[11px] text-muted">{t("(draft)")}</span> : null}
                  </td>
                  <td className="px-4 py-3">
                    <input
                      type="number"
                      min={0}
                      step={1}
                      value={draft}
                      onChange={(e) => setDrafts((d) => ({ ...d, [p.id]: e.target.value }))}
                      className="input admin-input w-28"
                      aria-label={tf("Stock for {name}", { name: p.nameEn })}
                    />
                  </td>
                  <td className="px-4 py-3 text-end">
                    <button
                      type="button"
                      onClick={() => save(p)}
                      disabled={!dirty || savingId === p.id}
                      className="btn btn-primary btn-sm"
                    >
                      <IconCheck className="h-4 w-4" />
                      {savingId === p.id ? t("Saving...") : t("Save")}
                    </button>
                  </td>
                </tr>
              );
            })}
            {visible.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-10 text-center text-sm text-muted">
                  {t("No products to show.")}
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
