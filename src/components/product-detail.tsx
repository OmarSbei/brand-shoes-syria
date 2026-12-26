"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useSite } from "@/components/site-provider";
import { useCart } from "@/components/cart-provider";
import { ImageSlot } from "@/components/image-slot";
import { useEditor } from "@/components/editor/editor-provider";
import { ProductEditButton } from "@/components/editor/editor-controls";
import { ProductGrid, SectionHeader } from "@/components/home/home-client";
import type { ProductView } from "@/lib/types";
import { cn, discountPercent, formatPrice } from "@/lib/utils";
import { IconMinus, IconPlus, IconWhatsApp } from "@/components/icons";

export function ProductDetail({
  product,
  related,
}: {
  product: ProductView;
  related: ProductView[];
}) {
  const { lang, t } = useSite();
  const { addItem } = useCart();
  const editor = useEditor();
  const router = useRouter();
  const ar = lang === "ar";

  const name = ar ? product.nameAr || product.nameEn : product.nameEn || product.nameAr;
  const description = ar
    ? product.descriptionAr || product.descriptionEn
    : product.descriptionEn || product.descriptionAr;
  const off = discountPercent(product.price, product.previousPrice);
  const out = product.stock <= 0;

  const [activeImage, setActiveImage] = useState(0);
  const [size, setSize] = useState(product.sizes.length === 1 ? product.sizes[0] : "");
  const [colorIdx, setColorIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [error, setError] = useState("");

  const images = product.images;
  const current = images[activeImage];
  const mainImage = images[0]?.url ?? "";
  const selectedColor = product.colors[colorIdx];

  const ensureSize = () => {
    if (product.sizes.length > 0 && !size) {
      setError(t("product.selectSizeFirst"));
      return false;
    }
    setError("");
    return true;
  };

  const pushToCart = () => {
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
  };

  const onAdd = () => {
    if (out || !ensureSize()) return;
    pushToCart();
  };

  const onWhatsApp = () => {
    if (out || !ensureSize()) return;
    pushToCart();
    router.push("/checkout");
  };

  return (
    <>
      <div className="container-x grid gap-8 pb-14 lg:grid-cols-12 lg:gap-12">
        {/* Gallery */}
        <div className="lg:col-span-7">
          <div className="relative">
            <motion.div
              key={activeImage}
              initial={{ opacity: 0.4 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.35 }}
            >
              <ImageSlot
                src={current?.url ?? ""}
                alt={
                  current
                    ? ar
                      ? current.altAr || `${name} — براند شوز سوريا`
                      : current.altEn || `${name} — Brand Shoes Syria`
                    : name
                }
                className="aspect-[4/5] w-full rounded-[2rem] border border-line sm:aspect-square lg:aspect-[4/5]"
                caption={t("product.noImage")}
                priority
                sizes="(max-width: 1024px) 100vw, 58vw"
              />
            </motion.div>

            <div className="pointer-events-none absolute start-4 top-4 flex flex-col items-start gap-2">
              {product.isNewArrival ? <span className="badge badge-new">{t("product.badgeNew")}</span> : null}
              {off ? <span className="badge badge-sale">-{off}%</span> : null}
            </div>
          </div>

          {images.length > 1 ? (
            <div className="mt-3 flex gap-3 overflow-x-auto pb-1 no-scrollbar">
              {images.map((img, i) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setActiveImage(i)}
                  aria-label={`${name} — ${i + 1}`}
                  aria-pressed={activeImage === i}
                  className={cn(
                    "shrink-0 overflow-hidden rounded-xl border-2 transition-all",
                    activeImage === i ? "border-accent" : "border-transparent opacity-70 hover:opacity-100",
                  )}
                >
                  <ImageSlot src={img.url} alt={name} className="h-20 w-16 sm:h-24 sm:w-20" />
                </button>
              ))}
            </div>
          ) : null}
        </div>

        {/* Info */}
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            {product.categoryNameEn ? (
              <Link
                href={`/category/${product.categorySlug}`}
                className="eyebrow transition-colors hover:text-ink"
              >
                {ar ? product.categoryNameAr || product.categoryNameEn : product.categoryNameEn}
              </Link>
            ) : null}

            <h1 className="display mt-2 text-3xl sm:text-4xl md:text-[2.75rem]">{name}</h1>
            {editor.active ? (
              <div className="mt-3">
                <ProductEditButton product={product} withLabel />
              </div>
            ) : null}

            <div className="mt-4 flex flex-wrap items-baseline gap-3">
              <span className="text-2xl font-extrabold md:text-3xl">
                {formatPrice(product.price, product.currency, lang)}
              </span>
              {product.previousPrice && product.previousPrice > product.price ? (
                <span className="text-base text-muted line-through">
                  {formatPrice(product.previousPrice, product.currency, lang)}
                </span>
              ) : null}
              {off ? (
                <span className="badge badge-sale">
                  {t("product.badgeOff")} {off}%
                </span>
              ) : null}
            </div>

            <p
              className={cn(
                "mt-3 inline-flex items-center gap-1.5 text-xs font-bold",
                out ? "text-muted" : "text-emerald-700 dark:text-emerald-400",
              )}
            >
              <span
                aria-hidden
                className={cn("h-2 w-2 rounded-full", out ? "bg-muted" : "bg-emerald-500")}
              />
              {out
                ? t("product.outOfStock")
                : product.stock <= 5
                  ? t("product.lowStock")
                  : t("product.inStock")}
            </p>

            {description ? (
              <p className="mt-5 text-sm leading-relaxed text-muted md:text-[15px]">{description}</p>
            ) : null}

            {product.sizes.length ? (
              <div className="mt-7">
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
                      disabled={out}
                      aria-pressed={size === s}
                      className="chip min-w-[52px]"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            {product.colors.length ? (
              <div className="mt-5">
                <span className="label">{t("product.color")}</span>
                <div className="flex flex-wrap gap-2">
                  {product.colors.map((c, i) => (
                    <button
                      key={`${c.en}-${i}`}
                      type="button"
                      onClick={() => setColorIdx(i)}
                      aria-pressed={colorIdx === i}
                      className={cn(
                        "inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-semibold transition-all",
                        colorIdx === i
                          ? "border-ink bg-ink text-bg"
                          : "border-line text-muted hover:border-ink hover:text-ink",
                      )}
                    >
                      <span
                        className="h-4 w-4 rounded-full border border-black/10"
                        style={{ background: c.hex || "var(--muted)" }}
                      />
                      {ar ? c.ar || c.en : c.en || c.ar}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            <div className="mt-6 flex flex-wrap items-center gap-4">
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
                    disabled={out || qty >= Math.max(1, product.stock)}
                    aria-label={t("cart.increase")}
                    className="grid h-10 w-10 place-items-center rounded-full transition-colors hover:bg-ink/5 disabled:opacity-30"
                  >
                    <IconPlus className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            {error ? (
              <p role="alert" className="mt-4 text-xs font-semibold text-red-600 dark:text-red-400">
                {error}
              </p>
            ) : null}

            <div className="mt-6 flex flex-col gap-2.5">
              <button type="button" onClick={onAdd} disabled={out} className="btn btn-primary w-full">
                {out ? t("product.outOfStock") : t("product.addToCart")}
              </button>
              <button
                type="button"
                onClick={onWhatsApp}
                disabled={out}
                className="btn btn-whatsapp w-full"
              >
                <IconWhatsApp className="h-4 w-4" />
                {t("product.orderWhatsApp")}
              </button>
            </div>

            <p className="mt-3 text-[11px] leading-relaxed text-muted">{t("cart.whatsappNote")}</p>

            <dl className="mt-8 space-y-2.5 border-t border-line pt-5 text-sm">
              {product.sku ? (
                <div className="flex justify-between gap-4">
                  <dt className="text-muted">{t("product.sku")}</dt>
                  <dd className="font-semibold" dir="ltr">
                    {product.sku}
                  </dd>
                </div>
              ) : null}
              {product.categoryNameEn ? (
                <div className="flex justify-between gap-4">
                  <dt className="text-muted">{t("product.category")}</dt>
                  <dd className="font-semibold">
                    <Link href={`/category/${product.categorySlug}`} className="hover:text-accent">
                      {ar ? product.categoryNameAr || product.categoryNameEn : product.categoryNameEn}
                    </Link>
                  </dd>
                </div>
              ) : null}
              {product.sizes.length ? (
                <div className="flex justify-between gap-4">
                  <dt className="text-muted">{t("product.sizes")}</dt>
                  <dd className="font-semibold" dir="ltr">
                    {product.sizes.join(" · ")}
                  </dd>
                </div>
              ) : null}
            </dl>
          </div>
        </div>
      </div>

      {related.length ? (
        <section className="container-x border-t border-line py-14 md:py-20">
          <SectionHeader
            eyebrow={ar ? "اقتراحات" : "MORE TO EXPLORE"}
            title={t("product.related")}
          />
          <ProductGrid products={related} />
        </section>
      ) : null}
    </>
  );
}
