"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { useSite } from "@/components/site-provider";
import { useCart } from "@/components/cart-provider";
import { ImageSlot } from "@/components/image-slot";
import { formatPrice } from "@/lib/utils";
import { IconClose, IconMinus, IconPlus, IconTrash, IconBag, IconWhatsApp } from "@/components/icons";

export function CartDrawer() {
  const { lang, dir, t, pick } = useSite();
  const { items, isOpen, closeCart, subtotal, currency, count, removeItem, updateQuantity, mounted } =
    useCart();
  const ar = lang === "ar";

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeCart();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [isOpen, closeCart]);

  const offset = dir === "rtl" ? "-100%" : "100%";

  return (
    <AnimatePresence>
      {isOpen ? (
        <motion.div
          key="cart-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[90] bg-ink/45 backdrop-blur-[2px]"
          onClick={closeCart}
        >
          <motion.aside
            initial={{ x: offset }}
            animate={{ x: 0 }}
            exit={{ x: offset }}
            transition={{ type: "spring", stiffness: 340, damping: 36 }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label={t("cart.title")}
            className="absolute top-0 end-0 flex h-full w-full max-w-md flex-col border-s border-line bg-surface shadow-[var(--shadow)]"
          >
            <header className="flex items-center justify-between border-b border-line px-5 py-4">
              <div className="flex items-center gap-2">
                <IconBag className="h-5 w-5 text-accent" />
                <h2 className="text-lg font-extrabold">{t("cart.title")}</h2>
                <span className="rounded-full bg-ink/5 px-2 py-0.5 text-xs font-bold text-muted">
                  {mounted ? count : 0}
                </span>
              </div>
              <button
                type="button"
                onClick={closeCart}
                aria-label={t("cart.close")}
                className="grid h-9 w-9 place-items-center rounded-full transition-colors hover:bg-ink/5"
              >
                <IconClose className="h-5 w-5" />
              </button>
            </header>

            {!mounted ? (
              <div className="flex-1 space-y-4 p-5">
                <div className="skeleton h-24 rounded-xl" />
                <div className="skeleton h-24 rounded-xl" />
              </div>
            ) : items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-3 px-8 text-center">
                <span className="grid h-16 w-16 place-items-center rounded-full bg-ink/5">
                  <IconBag className="h-7 w-7 text-muted" />
                </span>
                <p className="text-base font-bold">{t("cart.empty")}</p>
                <p className="text-sm text-muted">{t("cart.emptyHint")}</p>
                <Link href="/shop" onClick={closeCart} className="btn btn-primary btn-sm mt-2">
                  {t("cart.continue")}
                </Link>
              </div>
            ) : (
              <>
                <ul className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
                  {items.map((item) => (
                    <motion.li
                      key={item.key}
                      layout
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      className="flex gap-3"
                    >
                      <Link
                        href={`/product/${item.slug}`}
                        onClick={closeCart}
                        className="shrink-0"
                      >
                        <ImageSlot
                          src={item.image}
                          alt={ar ? item.nameAr : item.nameEn}
                          className="h-24 w-20 rounded-xl"
                        />
                      </Link>
                      <div className="flex min-w-0 flex-1 flex-col">
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            href={`/product/${item.slug}`}
                            onClick={closeCart}
                            className="line-clamp-2 text-sm font-bold leading-snug hover:text-accent"
                          >
                            {ar ? item.nameAr : item.nameEn}
                          </Link>
                          <button
                            type="button"
                            onClick={() => removeItem(item.key)}
                            aria-label={t("cart.remove")}
                            className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-ink/5 hover:text-ink"
                          >
                            <IconTrash className="h-4 w-4" />
                          </button>
                        </div>
                        <p className="mt-0.5 text-xs text-muted">
                          {t("product.size")}: {item.size}
                          {item.colorEn || item.colorAr
                            ? ` · ${t("product.color")}: ${ar ? item.colorAr || item.colorEn : item.colorEn}`
                            : ""}
                        </p>
                        <div className="mt-auto flex items-center justify-between pt-2">
                          <div className="flex items-center rounded-full border border-line">
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.key, item.quantity - 1)}
                              disabled={item.quantity <= 1}
                              aria-label={t("cart.decrease")}
                              className="grid h-8 w-8 place-items-center rounded-full transition-colors hover:bg-ink/5 disabled:opacity-30"
                            >
                              <IconMinus className="h-3.5 w-3.5" />
                            </button>
                            <span className="w-7 text-center text-sm font-bold">{item.quantity}</span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.key, item.quantity + 1)}
                              disabled={item.quantity >= Math.max(1, item.stock)}
                              aria-label={t("cart.increase")}
                              className="grid h-8 w-8 place-items-center rounded-full transition-colors hover:bg-ink/5 disabled:opacity-30"
                            >
                              <IconPlus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <span className="text-sm font-extrabold">
                            {formatPrice(item.price * item.quantity, item.currency, lang)}
                          </span>
                        </div>
                      </div>
                    </motion.li>
                  ))}
                </ul>

                <footer className="border-t border-line bg-bg/60 px-5 py-4">
                  <div className="flex items-center justify-between text-base font-extrabold">
                    <span>{t("cart.subtotal")}</span>
                    <span>{formatPrice(subtotal, currency, lang)}</span>
                  </div>
                  <p className="mt-2 flex items-start gap-1.5 text-[11px] leading-relaxed text-muted">
                    <IconWhatsApp className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    {t("cart.whatsappNote")}
                  </p>
                  <div className="mt-4 grid grid-cols-2 gap-2">
                    <Link href="/cart" onClick={closeCart} className="btn btn-outline btn-sm">
                      {t("cart.viewCart")}
                    </Link>
                    <Link href="/checkout" onClick={closeCart} className="btn btn-primary btn-sm">
                      {t("cart.checkout")}
                    </Link>
                  </div>
                </footer>
              </>
            )}
          </motion.aside>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
