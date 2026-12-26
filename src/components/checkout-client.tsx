"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { useSite } from "@/components/site-provider";
import { useCart } from "@/components/cart-provider";
import { ImageSlot } from "@/components/image-slot";
import type { BranchView } from "@/lib/types";
import { buildOrderWhatsAppLink } from "@/lib/whatsapp";
import { formatPrice } from "@/lib/utils";
import {
  IconArrowLeft,
  IconArrowRight,
  IconBag,
  IconCheck,
  IconMapPin,
  IconWhatsApp,
} from "@/components/icons";

type Errors = { name?: string; phone?: string; branch?: string };

export function CheckoutClient({ branches }: { branches: BranchView[] }) {
  const { lang, t } = useSite();
  const { items, subtotal, currency, mounted, removeItem } = useCart();
  const ar = lang === "ar";

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [branchId, setBranchId] = useState("");
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [handoffLink, setHandoffLink] = useState<string | null>(null);
  const [saveError, setSaveError] = useState(false);

  const branch = branches.find((b) => b.id === branchId);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Errors = {};
    if (name.trim().length < 2) nextErrors.name = t("checkout.errorName");
    if (!/^\+?[0-9\s\-]{7,18}$/.test(phone.trim())) nextErrors.phone = t("checkout.errorPhone");
    if (!branch) nextErrors.branch = t("checkout.errorBranch");
    if (!items.length) nextErrors.branch = nextErrors.branch || t("checkout.errorEmpty");
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length || !branch) return;

    setSaveError(false);

    const link = buildOrderWhatsAppLink(branch.phone, lang, {
      customerName: name.trim(),
      phone: phone.trim(),
      branchNameEn: branch.nameEn,
      branchNameAr: branch.nameAr,
      items: items.map((i) => ({
        nameEn: i.nameEn,
        nameAr: i.nameAr,
        size: i.size,
        colorEn: i.colorEn,
        colorAr: i.colorAr,
        quantity: i.quantity,
        price: i.price,
        currency: i.currency,
      })),
      subtotal,
      currency,
      notes: notes.trim(),
    });

    // Open WhatsApp synchronously (inside the click) so pop-up blockers allow it.
    setHandoffLink(link);
    window.open(link, "_blank", "noopener,noreferrer");

    // Save a copy of the order request for the store dashboard (best effort).
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: name.trim(),
          phone: phone.trim(),
          branchId: branch.id,
          notes: notes.trim(),
          language: lang,
          subtotal,
          currency,
          items: items.map((i) => ({
            productId: i.productId,
            nameEn: i.nameEn,
            nameAr: i.nameAr,
            slug: i.slug,
            image: i.image,
            size: i.size,
            colorEn: i.colorEn,
            colorAr: i.colorAr,
            quantity: i.quantity,
            price: i.price,
            currency: i.currency,
          })),
        }),
      });
      if (!res.ok) setSaveError(true);
    } catch {
      setSaveError(true);
    }
  };

  if (!mounted) {
    return (
      <div className="container-x py-10">
        <div className="skeleton h-10 w-56 rounded-xl" />
        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_420px]">
          <div className="skeleton h-96 rounded-2xl" />
          <div className="skeleton h-96 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!items.length) {
    return (
      <div className="container-x py-10">
        <header className="mb-8">
          <p className="eyebrow">{ar ? "براند شوز سوريا" : "BRAND SHOES SYRIA"}</p>
          <h1 className="display mt-2 text-4xl md:text-5xl">{t("checkout.title")}</h1>
        </header>
        <div className="flex flex-col items-center justify-center gap-3 rounded-3xl border border-dashed border-line px-6 py-20 text-center">
          <span className="grid h-16 w-16 place-items-center rounded-full bg-ink/5">
            <IconBag className="h-7 w-7 text-muted" />
          </span>
          <p className="text-lg font-extrabold">{t("cart.empty")}</p>
          <p className="text-sm text-muted">{t("cart.emptyHint")}</p>
          <Link href="/shop" className="btn btn-primary mt-3">
            {t("cart.continue")}
            <IconArrowRight className="h-4 w-4 rtl:rotate-180" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container-x py-8 md:py-12">
      <header className="mb-8">
        <p className="eyebrow">{ar ? "براند شوز سوريا" : "BRAND SHOES SYRIA"}</p>
        <h1 className="display mt-2 text-4xl md:text-5xl">{t("checkout.title")}</h1>
        <p className="mt-3 max-w-2xl text-sm text-muted md:text-base">{t("checkout.subtitle")}</p>
      </header>

      <AnimatePresence>
        {handoffLink ? (
          <motion.div
            key="handoff"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-5"
            role="status"
            aria-live="polite"
          >
            <div className="flex items-start gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-emerald-500 text-white">
                <IconCheck className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-base font-extrabold">{t("checkout.handoffTitle")}</h2>
                <p className="mt-1 text-sm leading-relaxed text-muted">{t("checkout.handoffText")}</p>
                {saveError ? (
                  <p className="mt-2 text-xs font-semibold text-amber-700 dark:text-amber-400">
                    {t("checkout.errorSave")}
                  </p>
                ) : null}
                <div className="mt-4 flex flex-wrap gap-2">
                  <a
                    href={handoffLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-whatsapp btn-sm"
                  >
                    <IconWhatsApp className="h-4 w-4" />
                    {t("checkout.openAgain")}
                  </a>
                  <Link href="/shop" className="btn btn-outline btn-sm">
                    {t("cart.continue")}
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <div className="grid items-start gap-8 lg:grid-cols-[1fr_420px]">
        <form onSubmit={submit} noValidate className="card p-6 md:p-8">
          <h2 className="text-xl font-extrabold">{t("checkout.details")}</h2>

          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="co-name">
                {t("checkout.name")} *
              </label>
              <input
                id="co-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t("checkout.namePlaceholder")}
                autoComplete="name"
                className="input"
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? "co-name-err" : undefined}
              />
              {errors.name ? (
                <p id="co-name-err" className="mt-1 text-xs font-semibold text-red-600 dark:text-red-400">
                  {errors.name}
                </p>
              ) : null}
            </div>

            <div>
              <label className="label" htmlFor="co-phone">
                {t("checkout.phone")} *
              </label>
              <input
                id="co-phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder={t("checkout.phonePlaceholder")}
                inputMode="tel"
                autoComplete="tel"
                dir="ltr"
                className="input"
                aria-invalid={Boolean(errors.phone)}
                aria-describedby={errors.phone ? "co-phone-err" : undefined}
              />
              {errors.phone ? (
                <p id="co-phone-err" className="mt-1 text-xs font-semibold text-red-600 dark:text-red-400">
                  {errors.phone}
                </p>
              ) : null}
            </div>
          </div>

          <div className="mt-5">
            <label className="label" htmlFor="co-branch">
              {t("checkout.branch")} *
            </label>
            <select
              id="co-branch"
              value={branchId}
              onChange={(e) => setBranchId(e.target.value)}
              className="select"
              aria-invalid={Boolean(errors.branch)}
              aria-describedby={errors.branch ? "co-branch-err" : undefined}
            >
              <option value="">{t("checkout.selectBranch")}</option>
              {branches.map((b) => (
                <option key={b.id} value={b.id}>
                  {ar ? b.nameAr || b.nameEn : b.nameEn} — {ar ? b.addressAr || b.addressEn : b.addressEn}
                </option>
              ))}
            </select>
            {errors.branch ? (
              <p id="co-branch-err" className="mt-1 text-xs font-semibold text-red-600 dark:text-red-400">
                {errors.branch}
              </p>
            ) : null}
            {branch ? (
              <p className="mt-2 flex items-center gap-1.5 text-xs text-muted">
                <IconMapPin className="h-3.5 w-3.5 text-accent" />
                {tarj(branch, ar)} · <span dir="ltr">{branch.phone}</span>
              </p>
            ) : null}
          </div>

          <div className="mt-5">
            <label className="label" htmlFor="co-notes">
              {t("checkout.notes")}
            </label>
            <textarea
              id="co-notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={4}
              maxLength={1000}
              placeholder={t("checkout.notesPlaceholder")}
              className="textarea resize-none"
            />
          </div>

          <div className="mt-6 rounded-2xl border border-accent/40 bg-accent/10 p-4">
            <p className="text-xs font-extrabold uppercase tracking-wider text-ink">
              {t("checkout.noticeTitle")}
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">{t("checkout.notice")}</p>
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
            <button type="submit" className="btn btn-whatsapp flex-1">
              <IconWhatsApp className="h-4 w-4" />
              {t("checkout.submit")}
            </button>
            <Link href="/cart" className="btn btn-ghost btn-sm justify-center">
              <IconArrowLeft className="h-4 w-4 rtl:rotate-180" />
              {t("checkout.backToCart")}
            </Link>
          </div>
        </form>

        <aside className="card p-6 lg:sticky lg:top-28">
          <h2 className="text-xl font-extrabold">{t("checkout.review")}</h2>
          <ul className="mt-5 space-y-4">
            {items.map((item) => {
              const itemName = ar ? item.nameAr || item.nameEn : item.nameEn || item.nameAr;
              return (
                <li key={item.key} className="flex gap-3">
                  <ImageSlot src={item.image} alt={itemName} className="h-20 w-16 shrink-0 rounded-lg" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/product/${item.slug}`}
                        className="line-clamp-2 text-sm font-bold leading-snug hover:text-accent"
                      >
                        {itemName}
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeItem(item.key)}
                        className="text-[11px] font-semibold text-muted underline-offset-2 hover:text-ink hover:underline"
                      >
                        {t("cart.remove")}
                      </button>
                    </div>
                    <p className="mt-0.5 text-xs text-muted">
                      {t("product.size")}: <span dir="ltr">{item.size || "—"}</span>
                      {item.colorEn || item.colorAr
                        ? ` · ${t("product.color")}: ${ar ? item.colorAr || item.colorEn : item.colorEn}`
                        : ""}
                    </p>
                    <div className="mt-1 flex items-center justify-between text-sm">
                      <span className="text-xs text-muted">× {item.quantity}</span>
                      <span className="font-extrabold">
                        {formatPrice(item.price * item.quantity, item.currency, lang)}
                      </span>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          <dl className="mt-5 space-y-3 border-t border-line pt-5 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted">{t("cart.subtotal")}</dt>
              <dd className="font-semibold">{formatPrice(subtotal, currency, lang)}</dd>
            </div>
            <div className="flex justify-between border-t border-line pt-3 text-base font-extrabold">
              <dt>{t("cart.total")}</dt>
              <dd>{formatPrice(subtotal, currency, lang)}</dd>
            </div>
          </dl>
          <p className="mt-4 text-[11px] leading-relaxed text-muted">{t("cart.whatsappNote")}</p>
        </aside>
      </div>
    </div>
  );
}

function tarj(b: BranchView, ar: boolean) {
  return ar ? b.nameAr || b.nameEn : b.nameEn;
}
