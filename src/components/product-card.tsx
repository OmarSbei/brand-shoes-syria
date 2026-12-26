"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { useSite } from "@/components/site-provider";
import { useCart } from "@/components/cart-provider";
import { ImageSlot } from "@/components/image-slot";
import { useEditor } from "@/components/editor/editor-provider";
import { ProductEditButton } from "@/components/editor/editor-controls";
import type { ProductView } from "@/lib/types";
import { cn, discountPercent, formatPrice } from "@/lib/utils";
import {
  IconArrowRight,
  IconClose,
  IconEye,
  IconMinus,
  IconPlus,
} from "@/components/icons";

export function ProductCard({ product, priority = false }: { product: ProductView; priority?: boolean }) {
  const { lang, t } = useSite();
  const { addItem } = useCart();
  const editor = useEditor();
  const [quickOpen, setQuickOpen] = useState(false);

  const ar = lang === "ar";
  const name = ar ? product.nameAr || product.nameEn : product.nameEn || product.nameAr;
  const mainImage = product.images[0]?.url ?? "";
  const off = discountPercent(product.price, product.previousPrice);
  const out = product.stock <= 0;

  const needsChoice = product.sizes.length > 1 || product.colors.length > 1;

  const addDirect = () => {
    if (out) return;
    addItem({
      productId: product.id,
      slug: product.slug,
      nameEn: product.nameEn,
      nameAr: product.nameAr,
      image: mainImage,
      size: product.sizes[0] ?? "",
      colorEn: product.colors[0]?.en ?? "",
      colorAr: product.colors[0]?.ar ?? "",
      price: product.price,
      currency: product.currency,
      stock: product.stock,
      quantity: 1,
    });
  };

  return (
    <>
      <article className="group flex flex-col">
        <div className="relative">
          <Link
            href={`/product/${product.slug}`}
            className="block overflow-hidden rounded-2xl"
            aria-label={name}
          >
            <ImageSlot
              src={mainImage}
              alt={
                product.images[0]
                  ? ar
                    ? product.images[0].altAr || `${name} — براند شوز سوريا`
                    : product.images[0].altEn || `${name} — Brand Shoes Syria`
                  : name
              }
              className="aspect-[4/5] w-full"
              imgClassName="group-hover:scale-[1.05]"
              caption={t("product.noImage")}
              priority={priority}
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            />
          </Link>

          {editor.active ? <ProductEditButton product={product} className="absolute end-3 top-3 z-20" /> : null}

          <div className="pointer-events-none absolute start-3 top-3 flex flex-col items-start gap-1.5">
            {product.isNewArrival ? (
              <span className="badge badge-new">{t("product.badgeNew")}</span>
            ) : null}
            {off ? <span className="badge badge-sale">-{off}%</span> : null}
          </div>

          {!out ? (
            <button
              type="button"
              onClick={() => (needsChoice ? setQuickOpen(true) : addDirect())}
              className="absolute end-3 bottom-3 hidden items-center gap-1.5 rounded-full bg-surface/90 px-3.5 py-2 text-[11px] font-bold text-ink shadow-sm backdrop-blur transition-all duration-300 hover:bg-ink hover:text-bg md:inline-flex md:translate-y-2 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100 md:focus-visible:translate-y-0 md:focus-visible:opacity-100"
            >
              <IconEye className="h-3.5 w-3.5" />
              {t("product.quickView")}
            </button>
          ) : null}

          {out ? (
            <span className="absolute end-3 bottom-3 rounded-full bg-surface/90 px-3 py-1.5 text-[11px] font-bold text-muted shadow-sm backdrop-blur">
              {t("product.outOfStock")}
            </span>
          ) : null}
        </div>

        <div className="flex flex-1 flex-col pt-3">
          {product.categoryNameEn ? (
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted">
              {ar ? product.categoryNameAr || product.categoryNameEn : product.categoryNameEn}
            </p>
          ) : null}
          <h3 className="mt-1 text-[15px] font-bold leading-snug">
            <Link href={`/product/${product.slug}`} className="transition-colors hover:text-accent">
              {name}
            </Link>
          </h3>

          <div className="mt-1.5 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span className="text-[15px] font-extrabold">
              {formatPrice(product.price, product.currency, lang)}
            </span>
            {product.previousPrice && product.previousPrice > product.price ? (
              <span className="text-xs text-muted line-through">
                {formatPrice(product.previousPrice, product.currency, lang)}
              </span>
            ) : null}
          </div>

          {product.sizes.length ? (
            <p className="mt-1.5 truncate text-[11px] text-muted" dir="ltr">
              {product.sizes.join(" · ")}
            </p>
          ) : null}

          <div className="mt-3 flex flex-col gap-1.5">
            <button
              type="button"
              onClick={addDirect}
              disabled={out}
              className={cn("btn btn-sm w-full", out ? "btn-outline" : "btn-primary")}
            >
              {out ? t("product.outOfStock") : t("product.addToCart")}
            </button>
            <button
              type="button"
              onClick={() => setQuickOpen(true)}
              disabled={out}
              className="btn btn-ghost btn-sm w-full md:hidden"
            >
              <IconEye className="h-4 w-4" />
              {t("product.quickView")}
            </button>
          </div>
        </div>
      </article>

      <QuickView product={product} open={quickOpen} onClose={() => setQuickOpen(false)} />
    </>
  );
}

function QuickView({
  product,
  open,
  onClose,
}: {
  product: ProductView;
  open: boolean;
  onClose: () => void;
}) {
  const { lang, t } = useSite();
  const { addItem } = useCart();
  const ar = lang === "ar";
  const name = ar ? product.nameAr || product.nameEn : product.nameEn || product.nameAr;
  const description = ar
    ? product.descriptionAr || product.descriptionEn
    : product.descriptionEn || product.descriptionAr;
  const mainImage = product.images[0]?.url ?? "";
  const out = product.stock <= 0;

  const [size, setSize] = useState<string>(product.sizes.length === 1 ? product.sizes[0] : "");
  const [colorIdx, setColorIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setQty(1);
    setError("");
    setSize(product.sizes.length === 1 ? product.sizes[0] : "");
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const selectedColor = product.colors[colorIdx];

  const submit = () => {
    if (out) return;
    if (product.sizes.length > 0 && !size) {
      setError(t("product.selectSizeFirst"));
      return;
    }
    setError("");
    addItem({
      productId: product.id,
      slug: product.slug,
      nameEn: product.nameEn,
      nameAr: product.nameAr,
      image: mainImage,
      size,
      colorEn: selectedColor?.en ?? "",
      colorAr: selectedColor?.ar ?? "",
      price: product.price,
      currency: product.currency,
      stock: product.stock,
      quantity: qty,
    });
    onClose();
  };

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          key="qv"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[95] flex items-end justify-center bg-ink/50 p-0 backdrop-blur-sm sm:items-center sm:p-6"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: 40, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 30, opacity: 0 }}
            transition={{ type: "spring", stiffness: 340, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label={`${t("product.quickView")} — ${name}`}
            className="relative grid max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-t-3xl border border-line bg-surface shadow-[var(--shadow)] sm:rounded-3xl md:grid-cols-2"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label={t("common.close")}
              className="absolute end-3 top-3 z-10 grid h-9 w-9 place-items-center rounded-full bg-surface/90 shadow-sm backdrop-blur transition-colors hover:bg-ink hover:text-bg"
            >
              <IconClose className="h-5 w-5" />
            </button>

            <ImageSlot
              src={mainImage}
              alt={name}
              className="aspect-square w-full md:aspect-auto md:min-h-[420px]"
              caption={t("product.noImage")}
            />

            <div className="flex flex-col p-5 sm:p-7">
              {product.categoryNameEn ? (
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted">
                  {ar ? product.categoryNameAr || product.categoryNameEn : product.categoryNameEn}
                </p>
              ) : null}
              <h2 className="mt-1.5 text-2xl font-extrabold leading-tight">{name}</h2>

              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-xl font-extrabold">
                  {formatPrice(product.price, product.currency, lang)}
                </span>
                {product.previousPrice && product.previousPrice > product.price ? (
                  <span className="text-sm text-muted line-through">
                    {formatPrice(product.previousPrice, product.currency, lang)}
                  </span>
                ) : null}
              </div>

              {description ? (
                <p className="mt-3 line-clamp-4 text-sm leading-relaxed text-muted">{description}</p>
              ) : null}

              {product.sizes.length ? (
                <div className="mt-5">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="label mb-0">{t("product.size")}</span>
                    {!size ? <span className="text-[11px] text-muted">{t("product.selectSize")}</span> : null}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {product.sizes.map((s) => (
                      <button
                        key={s}
                        type="button"
                        dir="ltr"
                        onClick={() => {
                          setSize(s);
                          setError("");
                        }}
                        className="chip"
                        aria-pressed={size === s}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}

              {product.colors.length ? (
                <div className="mt-4">
                  <span className="label">{t("product.color")}</span>
                  <div className="flex flex-wrap gap-2">
                    {product.colors.map((c, i) => (
                      <button
                        key={`${c.en}-${i}`}
                        type="button"
                        onClick={() => setColorIdx(i)}
                        className={cn(
                          "inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all",
                          colorIdx === i
                            ? "border-ink bg-ink text-bg"
                            : "border-line text-muted hover:border-ink hover:text-ink",
                        )}
                        aria-pressed={colorIdx === i}
                      >
                        <span
                          className="h-3.5 w-3.5 rounded-full border border-black/10"
                          style={{ background: c.hex || "var(--muted)" }}
                        />
                        {ar ? c.ar || c.en : c.en || c.ar}
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}

              <div className="mt-5 flex items-center gap-4">
                <div>
                  <span className="label">{t("product.quantity")}</span>
                  <div className="flex items-center rounded-full border border-line">
                    <button
                      type="button"
                      onClick={() => setQty((q) => Math.max(1, q - 1))}
                      disabled={qty <= 1}
                      aria-label={t("cart.decrease")}
                      className="grid h-10 w-10 place-items-center rounded-full transition-colors hover:bg-ink/5 disabled:opacity-30"
                    >
                      <IconMinus className="h-4 w-4" />
                    </button>
                    <span className="w-9 text-center text-sm font-bold">{qty}</span>
                    <button
                      type="button"
                      onClick={() => setQty((q) => Math.min(Math.max(1, product.stock), q + 1))}
                      disabled={qty >= Math.max(1, product.stock)}
                      aria-label={t("cart.increase")}
                      className="grid h-10 w-10 place-items-center rounded-full transition-colors hover:bg-ink/5 disabled:opacity-30"
                    >
                      <IconPlus className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <p className="mt-5 text-xs text-muted">
                  {out
                    ? t("product.outOfStock")
                    : product.stock <= 5
                      ? t("product.lowStock")
                      : t("product.inStock")}
                </p>
              </div>

              {error ? (
                <p role="alert" className="mt-3 text-xs font-semibold text-red-600 dark:text-red-400">
                  {error}
                </p>
              ) : null}

              <div className="mt-5 flex flex-col gap-2 sm:flex-row">
                <button type="button" onClick={submit} disabled={out} className="btn btn-primary flex-1">
                  {out ? t("product.outOfStock") : t("product.addToCart")}
                </button>
              </div>

              <Link
                href={`/product/${product.slug}`}
                onClick={onClose}
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-ink transition-colors hover:text-accent"
              >
                {t("product.viewDetails")}
                <IconArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
              </Link>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
