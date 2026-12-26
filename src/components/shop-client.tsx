"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useSite } from "@/components/site-provider";
import { ProductGrid } from "@/components/home/home-client";
import type { CategoryView, ProductView } from "@/lib/types";
import { cn } from "@/lib/utils";
import { IconClose, IconSearch } from "@/components/icons";

type Sort = "newest" | "price_asc" | "price_desc";

export function ShopClient({
  products,
  categories,
  initialQuery = "",
  lockedCategorySlug,
}: {
  products: ProductView[];
  categories: CategoryView[];
  initialQuery?: string;
  lockedCategorySlug?: string;
}) {
  const { lang, t } = useSite();
  const ar = lang === "ar";

  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(lockedCategorySlug ?? "");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sizes, setSizes] = useState<string[]>([]);
  const [colors, setColors] = useState<string[]>([]);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sort, setSort] = useState<Sort>("newest");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const allSizes = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => p.sizes.forEach((s) => set.add(s)));
    return [...set].sort((a, b) => Number(a) - Number(b) || a.localeCompare(b));
  }, [products]);

  const allColors = useMemo(() => {
    const map = new Map<string, { en: string; ar: string; hex?: string }>();
    products.forEach((p) =>
      p.colors.forEach((c) => {
        if (!map.has(c.en)) map.set(c.en, c);
      }),
    );
    return [...map.values()];
  }, [products]);

  const activeFilters =
    (category ? 1 : 0) +
    (minPrice ? 1 : 0) +
    (maxPrice ? 1 : 0) +
    sizes.length +
    colors.length +
    (inStockOnly ? 1 : 0);

  const reset = () => {
    setQuery("");
    setCategory(lockedCategorySlug ?? "");
    setMinPrice("");
    setMaxPrice("");
    setSizes([]);
    setColors([]);
    setInStockOnly(false);
    setSort("newest");
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const min = minPrice ? Number(minPrice) : undefined;
    const max = maxPrice ? Number(maxPrice) : undefined;
    const list = products.filter((p) => {
      if (category && p.categorySlug !== category) return false;
      if (q) {
        const hay = `${p.nameEn} ${p.nameAr} ${p.sku} ${p.descriptionEn} ${p.descriptionAr}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (min !== undefined && !Number.isNaN(min) && p.price < min) return false;
      if (max !== undefined && !Number.isNaN(max) && p.price > max) return false;
      if (sizes.length && !p.sizes.some((s) => sizes.includes(s))) return false;
      if (colors.length && !p.colors.some((c) => colors.includes(c.en))) return false;
      if (inStockOnly && p.stock <= 0) return false;
      return true;
    });
    if (sort === "price_asc") list.sort((a, b) => a.price - b.price);
    else if (sort === "price_desc") list.sort((a, b) => b.price - a.price);
    else list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return list;
  }, [products, query, category, minPrice, maxPrice, sizes, colors, inStockOnly, sort]);

  const toggle = (list: string[], value: string, setter: (v: string[]) => void) =>
    setter(list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);

  const filterPanel = (
    <div className="space-y-6">
      <div>
        <label className="label" htmlFor="shop-search">
          {t("common.search")}
        </label>
        <div className="relative">
          <IconSearch className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            id="shop-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("search.placeholder")}
            className="input ps-9"
          />
        </div>
      </div>

      {!lockedCategorySlug ? (
        <fieldset>
          <legend className="label">{t("shop.category")}</legend>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setCategory("")}
              aria-pressed={category === ""}
              className="chip"
            >
              {t("shop.allCategories")}
            </button>
            {categories.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCategory(c.slug)}
                aria-pressed={category === c.slug}
                className="chip"
              >
                {ar ? c.nameAr || c.nameEn : c.nameEn}
              </button>
            ))}
          </div>
        </fieldset>
      ) : null}

      <fieldset>
        <legend className="label">{t("shop.priceRange")}</legend>
        <div className="flex items-center gap-2">
          <input
            type="number"
            inputMode="numeric"
            min={0}
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            placeholder={t("shop.minPrice")}
            aria-label={t("shop.minPrice")}
            className="input"
          />
          <span className="text-muted">—</span>
          <input
            type="number"
            inputMode="numeric"
            min={0}
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder={t("shop.maxPrice")}
            aria-label={t("shop.maxPrice")}
            className="input"
          />
        </div>
      </fieldset>

      {allSizes.length ? (
        <fieldset>
          <legend className="label">{t("shop.sizes")}</legend>
          <div className="flex flex-wrap gap-2">
            {allSizes.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => toggle(sizes, s, setSizes)}
                aria-pressed={sizes.includes(s)}
                className="chip min-w-[46px]"
                dir="ltr"
              >
                {s}
              </button>
            ))}
          </div>
        </fieldset>
      ) : null}

      {allColors.length ? (
        <fieldset>
          <legend className="label">{t("shop.colors")}</legend>
          <div className="flex flex-wrap gap-2">
            {allColors.map((c) => (
              <button
                key={c.en}
                type="button"
                onClick={() => toggle(colors, c.en, setColors)}
                aria-pressed={colors.includes(c.en)}
                className={cn(
                  "inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all",
                  colors.includes(c.en)
                    ? "border-ink bg-ink text-bg"
                    : "border-line text-muted hover:border-ink hover:text-ink",
                )}
              >
                <span
                  className="h-3.5 w-3.5 rounded-full border border-black/10"
                  style={{ background: c.hex || "var(--muted)" }}
                />
                {ar ? c.ar || c.en : c.en}
              </button>
            ))}
          </div>
        </fieldset>
      ) : null}

      <label className="flex cursor-pointer items-center gap-2.5 text-sm font-semibold">
        <input
          type="checkbox"
          checked={inStockOnly}
          onChange={(e) => setInStockOnly(e.target.checked)}
          className="h-4 w-4 accent-[var(--accent)]"
        />
        {t("shop.inStockOnly")}
      </label>

      <button type="button" onClick={reset} className="btn btn-outline btn-sm w-full">
        {t("shop.reset")}
      </button>
    </div>
  );

  return (
    <div className="grid gap-8 lg:grid-cols-[250px_1fr] xl:grid-cols-[270px_1fr]">
      <aside className="hidden lg:block">
        <div className="sticky top-28 rounded-2xl border border-line bg-surface p-5">
          <h2 className="mb-4 text-sm font-extrabold uppercase tracking-wider">{t("shop.filters")}</h2>
          {filterPanel}
        </div>
      </aside>

      <div>
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
          <p className="text-sm text-muted" aria-live="polite">
            <span className="font-extrabold text-ink">{filtered.length}</span> {t("shop.results")}
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setFiltersOpen(true)}
              className="btn btn-outline btn-sm lg:hidden"
            >
              {t("shop.filters")}
              {activeFilters ? (
                <span className="grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-[10px] font-extrabold text-[#1a1408]">
                  {activeFilters}
                </span>
              ) : null}
            </button>
            <label htmlFor="shop-sort" className="sr-only">
              {t("shop.sort")}
            </label>
            <select
              id="shop-sort"
              value={sort}
              onChange={(e) => setSort(e.target.value as Sort)}
              className="select h-10 min-h-0 w-auto py-1.5 text-xs font-semibold"
            >
              <option value="newest">{t("shop.sortNewest")}</option>
              <option value="price_asc">{t("shop.sortPriceAsc")}</option>
              <option value="price_desc">{t("shop.sortPriceDesc")}</option>
            </select>
          </div>
        </div>

        {filtered.length ? (
          <ProductGrid products={filtered} priorityCount={4} />
        ) : (
          <div className="flex flex-col items-center justify-center gap-2 rounded-3xl border border-dashed border-line px-6 py-20 text-center">
            <p className="text-base font-bold">{t("shop.noProducts")}</p>
            <p className="text-sm text-muted">{t("shop.noProductsHint")}</p>
            <button type="button" onClick={reset} className="btn btn-outline btn-sm mt-3">
              {t("shop.reset")}
            </button>
          </div>
        )}
      </div>

      {/* Mobile filter drawer */}
      <AnimatePresence>
        {filtersOpen ? (
          <motion.div
            key="filters"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[95] bg-ink/50 backdrop-blur-sm lg:hidden"
            onClick={() => setFiltersOpen(false)}
          >
            <motion.div
              initial={{ y: 60, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 60, opacity: 0 }}
              transition={{ type: "spring", stiffness: 340, damping: 34 }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label={t("shop.filters")}
              className="absolute inset-x-0 bottom-0 flex max-h-[88vh] flex-col rounded-t-3xl border-t border-line bg-surface"
            >
              <div className="flex items-center justify-between border-b border-line px-5 py-4">
                <h2 className="text-base font-extrabold">{t("shop.filters")}</h2>
                <button
                  type="button"
                  onClick={() => setFiltersOpen(false)}
                  aria-label={t("common.close")}
                  className="grid h-9 w-9 place-items-center rounded-full hover:bg-ink/5"
                >
                  <IconClose className="h-5 w-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto px-5 py-5">{filterPanel}</div>
              <div className="border-t border-line p-4">
                <button
                  type="button"
                  onClick={() => setFiltersOpen(false)}
                  className="btn btn-primary w-full"
                >
                  {t("shop.apply")} ({filtered.length})
                </button>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
