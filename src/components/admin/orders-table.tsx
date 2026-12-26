"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { deleteOrderAction, updateOrderStatusAction } from "@/app/admin/actions";
import { useAdminLang } from "@/components/admin/admin-lang";
import { StatusMessage } from "@/components/admin/ui";
import type { OrderRow } from "@/lib/admin-types";
import { formatPrice } from "@/lib/utils";
import { IconPhone, IconTrash } from "@/components/icons";

type Status = { type: "ok" | "error"; text: string } | null;

const STATUSES = ["new", "confirmed", "completed", "cancelled"] as const;

export function OrdersTable({ orders }: { orders: OrderRow[] }) {
  const router = useRouter();
  const { t, tf, lang } = useAdminLang();
  const [status, setStatus] = useState<Status>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const changeStatus = async (id: string, next: string) => {
    setBusyId(id);
    setStatus(null);
    const res = await updateOrderStatusAction(id, next);
    setBusyId(null);
    if (!res.ok) setStatus({ type: "error", text: res.error });
    else {
      setStatus({ type: "ok", text: t("Order status updated.") });
      router.refresh();
    }
  };

  const remove = async (o: OrderRow) => {
    if (!window.confirm(tf("Delete the order request from \"{name}\"?", { name: o.customerName }))) return;
    const res = await deleteOrderAction(o.id);
    if (!res.ok) setStatus({ type: "error", text: res.error });
    else {
      setStatus({ type: "ok", text: t("Order request deleted.") });
      router.refresh();
    }
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted">
        {tf(
          "{n} saved order requests. Each one is a WhatsApp request from a customer. Confirm it with the customer directly on WhatsApp or by phone.",
          { n: orders.length },
        )}
      </p>
      <StatusMessage status={status} />

      {orders.length === 0 ? (
        <div className="card px-5 py-12 text-center text-sm text-muted">
          {t("No order requests yet. When a customer completes the WhatsApp checkout, a copy of the request is saved here.")}
        </div>
      ) : (
        <ul className="space-y-4">
          {orders.map((o) => (
            <li key={o.id} className="card overflow-hidden">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line p-5">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base font-extrabold">{o.customerName}</h2>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        o.status === "new"
                          ? "bg-accent/20 text-ink"
                          : o.status === "cancelled"
                            ? "bg-red-500/10 text-red-600 dark:text-red-400"
                            : "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                      }`}
                    >
                      {t(o.status)}
                    </span>
                  </div>
                  <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                    <a href={`tel:${o.phone}`} className="inline-flex items-center gap-1.5 hover:text-ink" dir="ltr">
                      <IconPhone className="h-3.5 w-3.5" />
                      {o.phone}
                    </a>
                    <span>{o.branchName || t("No branch")}</span>
                    <span dir="ltr">
                      {new Date(o.createdAt).toLocaleString(lang === "ar" ? "ar-SY" : "en-GB", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </span>
                    <span className="uppercase">{o.language}</span>
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={o.status}
                    onChange={(e) => changeStatus(o.id, e.target.value)}
                    disabled={busyId === o.id}
                    className="select admin-input h-9 min-h-0 w-auto py-1.5 text-xs font-semibold"
                    aria-label={tf("Status for order from {name}", { name: o.customerName })}
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {t(s)}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => remove(o)}
                    aria-label={t("Delete order request")}
                    className="grid h-9 w-9 place-items-center rounded-full text-muted hover:bg-red-500/10 hover:text-red-600"
                  >
                    <IconTrash className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="grid gap-5 p-5 md:grid-cols-[1fr_240px]">
                <ul className="space-y-2 text-sm">
                  {o.items.map((item, i) => (
                    <li key={i} className="flex items-start justify-between gap-3">
                      <span>
                        <span className="font-bold">{lang === "ar" ? item.nameAr || item.nameEn : item.nameEn}</span>{" "}
                        <span className="text-muted">
                          ({item.size || "—"} · {(lang === "ar" ? item.colorAr || item.colorEn : item.colorEn) || "—"}) ×{" "}
                          {item.quantity}
                        </span>
                      </span>
                      <span className="shrink-0 font-bold">
                        {formatPrice(item.price * item.quantity, item.currency || o.currency, "en")}
                      </span>
                    </li>
                  ))}
                  <li className="flex justify-between border-t border-line pt-2 font-extrabold">
                    <span>{t("Subtotal")}</span>
                    <span>{formatPrice(o.subtotal, o.currency, "en")}</span>
                  </li>
                </ul>
                <div className="rounded-xl bg-bg p-4 text-xs leading-relaxed text-muted">
                  <p className="font-bold text-ink">{t("Customer notes")}</p>
                  <p className="mt-1 whitespace-pre-wrap">{o.notes || t("None")}</p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
