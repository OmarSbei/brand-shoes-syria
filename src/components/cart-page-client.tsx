"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useSite } from "@/components/site-provider";
import { useCart } from "@/components/cart-provider";
import { ImageSlot } from "@/components/image-slot";
import { formatPrice } from "@/lib/utils";
import { IconArrowRight, IconBag, IconMinus, IconPlus, IconTrash, IconWhatsApp } from "@/components/icons";

export function CartPageClient() {
  const { lang, t } = useSite();
  const { items, subtotal, currency, count, mounted, removeItem, updateQuantity, clearCart } = useCart();
  const ar = lang === "ar";

  return (
    <div className="container-x py-8 md:py-12">
      <header className="mb-8">
        <p className="eyebrow">{ar ? "براند شوز سوريا" : "BRAND SHOES SYRIA"}</p>
        <h1 className="display mt-2 text-4xl md:text-5xl">{t("cart.title")}</h1>
      </header>

      {!mounted ? (
        <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
          <div className="space-y-4">
            <div className="skeleton h-28 rounded-2xl" />
            <div className="skeleton h-28 rounded-2xl" />
          </div>
          <div className="skeleton h-64 rounded-2xl" />
        </div>
      ) : items.length === 0 ? (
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
      ) : (
        <div className="grid items-start gap-8 lg:grid-cols-[1fr_380px]">
          <ul className="space-y-4">
            {items.map((item) => {
              const name = ar ? item.nameAr || item.nameEn : item.nameEn || item.nameAr;
              return (
                <motion.li
                  key={item.key}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="card flex gap-4 p-4"
                >
                  <Link href={`/product/${item.slug}`} className="shrink-0">
                    <ImageSlot src={item.image} alt={name} className="h-32 w-24 rounded-xl sm:h-36 sm:w-28" />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <Link
                          href={`/product/${item.slug}`}
                          className="text-base font-extrabold leading-snug transition-colors hover:text-accent"
                        >
                          {name}
                        </Link>
                        <p className="mt-1 text-xs text-muted">
                          {t("product.size")}: <span dir="ltr">{item.size || "—"}</span>
                          {item.colorEn || item.colorAr
                            ? ` · ${t("product.color")}: ${ar ? item.colorAr || item.colorEn : item.colorEn}`
                            : ""}
                        </p>
                        <p className="mt-1 text-sm font-bold">
                          {formatPrice(item.price, item.currency, lang)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.key)}
                        aria-label={t("cart.remove")}
                        className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-ink/5 hover:text-ink"
                      >
                        <IconTrash className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-3">
                      <div className="flex items-center rounded-full border border-line">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.key, item.quantity - 1)}
                          disabled={item.quantity <= 1}
                          aria-label={t("cart.decrease")}
                          className="grid h-9 w-9 place-items-center rounded-full transition-colors hover:bg-ink/5 disabled:opacity-30"
                        >
                          <IconMinus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-8 text-center text-sm font-bold" aria-label={t("cart.qty")}>
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.key, item.quantity + 1)}
                          disabled={item.quantity >= Math.max(1, item.stock)}
                          aria-label={t("cart.increase")}
                          className="grid h-9 w-9 place-items-center rounded-full transition-colors hover:bg-ink/5 disabled:opacity-30"
                        >
                          <IconPlus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <span className="text-base font-extrabold">
                        {formatPrice(item.price * item.quantity, item.currency, lang)}
                      </span>
                    </div>
                  </div>
                </motion.li>
              );
            })}
            <li className="flex justify-between pt-1">
              <Link href="/shop" className="btn btn-ghost btn-sm">
                {t("cart.continue")}
              </Link>
              <button type="button" onClick={clearCart} className="btn btn-ghost btn-sm text-muted">
                <IconTrash className="h-4 w-4" />
                {t("cart.clear")}
              </button>
            </li>
          </ul>

          <aside className="card sticky top-28 p-6">
            <h2 className="text-lg font-extrabold">{t("cart.title")}</h2>
            <p className="mt-1 text-xs text-muted">
              {count} {count === 1 ? t("cart.item") : t("cart.items")}
            </p>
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
            <p className="mt-4 flex items-start gap-2 rounded-xl bg-bg p-3 text-[11px] leading-relaxed text-muted">
              <IconWhatsApp className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
              {t("cart.whatsappNote")}
            </p>
            <Link href="/checkout" className="btn btn-primary mt-5 w-full">
              {t("cart.checkout")}
              <IconArrowRight className="h-4 w-4 rtl:rotate-180" />
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}
