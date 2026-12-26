"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { saveProductAction, uploadImageAction } from "@/app/admin/actions";
import { useAdminLang } from "@/components/admin/admin-lang";
import { ImageSlot } from "@/components/image-slot";
import { ImageUploader, StatusMessage, Toggle } from "@/components/admin/ui";
import type { ProductInput } from "@/lib/admin-types";
import type { CategoryView } from "@/lib/types";
import { cn } from "@/lib/utils";
import { IconCheck, IconTrash, IconUpload } from "@/components/icons";

const EMPTY: ProductInput = {
  slug: "",
  sku: "",
  nameEn: "",
  nameAr: "",
  descriptionEn: "",
  descriptionAr: "",
  price: 0,
  previousPrice: null,
  currency: "SYP",
  categoryId: null,
  sizes: [],
  colors: [],
  stock: 10,
  isFeatured: false,
  isNewArrival: true,
  isActive: true,
  images: [],
};

type Status = { type: "ok" | "error"; text: string } | null;

export function ProductForm({
  initial,
  categories,
}: {
  initial?: ProductInput;
  categories: CategoryView[];
}) {
  const router = useRouter();
  const { t, lang } = useAdminLang();
  const [form, setForm] = useState<ProductInput>(initial ?? EMPTY);
  const [sizesText, setSizesText] = useState((initial?.sizes ?? []).join(", "));
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<Status>(null);
  const [extraBusy, setExtraBusy] = useState(false);
  const [extraUrl, setExtraUrl] = useState("");
  const [dragging, setDragging] = useState(false);
  const extraInput = useRef<HTMLInputElement>(null);

  const set = <K extends keyof ProductInput>(key: K, value: ProductInput[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const setImage = (index: number, url: string) => {
    setForm((f) => {
      if (index === 0) {
        const rest = f.images.slice(1);
        return { ...f, images: url ? [{ url }, ...rest] : rest };
      }
      if (!url) return { ...f, images: f.images.filter((_, i) => i !== index) };
      return { ...f, images: f.images.map((img, i) => (i === index ? { ...img, url } : img)) };
    });
  };

  const onExtraFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    setExtraBusy(true);
    setStatus(null);
    const added: { url: string }[] = [];
    for (const file of Array.from(files).slice(0, 12)) {
      const fd = new FormData();
      fd.append("file", file);
      const res = await uploadImageAction(fd);
      if (res.ok) added.push({ url: res.url });
      else setStatus({ type: "error", text: res.error });
    }
    if (added.length) {
      setForm((f) => ({ ...f, images: [...f.images, ...added].slice(0, 12) }));
    }
    setExtraBusy(false);
    if (extraInput.current) extraInput.current.value = "";
  };

  const addExtraUrl = () => {
    const url = extraUrl.trim();
    if (!url) return;
    setForm((f) => ({ ...f, images: [...f.images, { url }].slice(0, 12) }));
    setExtraUrl("");
  };

  const makeMain = (index: number) => {
    setForm((f) => {
      const imgs = [...f.images];
      const [picked] = imgs.splice(index, 1);
      return { ...f, images: [picked, ...imgs] };
    });
  };

  const updateColor = (i: number, patch: Partial<{ en: string; ar: string; hex: string }>) => {
    setForm((f) => ({
      ...f,
      colors: f.colors.map((c, idx) => (idx === i ? { ...c, ...patch } : c)),
    }));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus(null);
    setSaving(true);
    const sizes = [
      ...new Set(
        sizesText
          .split(/[,\n]+/)
          .map((s) => s.trim())
          .filter(Boolean),
      ),
    ];
    const colors = form.colors
      .filter((c) => c.en.trim())
      .map((c) => ({ en: c.en.trim(), ar: c.ar.trim() || c.en.trim(), ...(c.hex ? { hex: c.hex } : {}) }));

    const payload: ProductInput = {
      ...form,
      price: Number(form.price) || 0,
      previousPrice: form.previousPrice === null || Number.isNaN(form.previousPrice) ? null : Number(form.previousPrice),
      stock: Math.max(0, Math.floor(Number(form.stock) || 0)),
      sizes,
      colors,
      images: form.images.filter((i) => i.url.trim()),
    };

    const res = await saveProductAction(payload);
    if (res.ok) {
      router.push("/admin/products");
      router.refresh();
    } else {
      setStatus({ type: "error", text: res.error });
      setSaving(false);
    }
  };

  const mainImage = form.images[0]?.url ?? "";
  const extraImages = form.images.slice(1);

  return (
    <form onSubmit={submit} className="space-y-5">
      <div className="grid gap-5 xl:grid-cols-[1fr_360px]">
        <div className="space-y-5">
          {/* Names */}
          <section className="card p-5 md:p-6">
            <h2 className="text-base font-extrabold">{t("Product name")}</h2>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div>
                <label className="label" htmlFor="pf-name-en">
                  {t("Name (English) *")}
                </label>
                <input
                  id="pf-name-en"
                  value={form.nameEn}
                  onChange={(e) => set("nameEn", e.target.value)}
                  className="input admin-input"
                  placeholder={t("e.g. Aero Runner")}
                  required
                />
              </div>
              <div>
                <label className="label" htmlFor="pf-name-ar">
                  {t("الاسم (العربية) *")}
                </label>
                <input
                  id="pf-name-ar"
                  value={form.nameAr}
                  onChange={(e) => set("nameAr", e.target.value)}
                  className="input admin-input"
                  dir="rtl"
                  placeholder={t("مثال: أيرو رانر")}
                  required
                />
              </div>
              <div>
                <label className="label" htmlFor="pf-sku">
                  {t("SKU (optional)")}
                </label>
                <input
                  id="pf-sku"
                  value={form.sku}
                  onChange={(e) => set("sku", e.target.value)}
                  className="input admin-input"
                  dir="ltr"
                  placeholder="BS-1001"
                />
              </div>
              <div>
                <label className="label" htmlFor="pf-slug">
                  {t("URL slug (optional)")}
                </label>
                <input
                  id="pf-slug"
                  value={form.slug ?? ""}
                  onChange={(e) => set("slug", e.target.value)}
                  className="input admin-input"
                  dir="ltr"
                  placeholder={t("auto from English name")}
                />
              </div>
            </div>
          </section>

          {/* Descriptions */}
          <section className="card p-5 md:p-6">
            <h2 className="text-base font-extrabold">{t("Description")}</h2>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div>
                <label className="label" htmlFor="pf-desc-en">
                  {t("Description (English)")}
                </label>
                <textarea
                  id="pf-desc-en"
                  value={form.descriptionEn}
                  onChange={(e) => set("descriptionEn", e.target.value)}
                  rows={5}
                  className="textarea admin-input resize-y"
                  placeholder={t("Describe the shoe: style, material, fit...")}
                />
              </div>
              <div>
                <label className="label" htmlFor="pf-desc-ar">
                  {t("الوصف (العربية)")}
                </label>
                <textarea
                  id="pf-desc-ar"
                  value={form.descriptionAr}
                  onChange={(e) => set("descriptionAr", e.target.value)}
                  rows={5}
                  dir="rtl"
                  className="textarea admin-input resize-y"
                  placeholder={t("وصف الحذاء: التصميم، الخامة، المقاس...")}
                />
              </div>
            </div>
          </section>

          {/* Images */}
          <section className="card p-5 md:p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold">{t("Product photos")}</h2>
              <span className="text-xs text-muted">{form.images.length} / 12</span>
            </div>

            <ImageUploader
              className="mt-4"
              label={t("Main image (shown on product cards)")}
              value={mainImage}
              onChange={(url) => setImage(0, url)}
              hint={t("JPG, PNG or WEBP. Maximum 8 MB. Recommended: vertical photo, 4:5 ratio.")}
            />

            <div className="mt-6 border-t border-line pt-5">
              <span className="label">{t("Additional images (gallery)")}</span>
              <div
                className={cn(
                  "flex flex-wrap items-start gap-3 rounded-xl border-2 border-dashed p-2 transition-colors",
                  dragging ? "border-accent bg-accent/5" : extraBusy ? "border-line" : "border-transparent hover:border-line-strong",
                )}
                onDragOver={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  if (!extraBusy) setDragging(true);
                }}
                onDragLeave={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setDragging(false);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setDragging(false);
                  if (!extraBusy && form.images.length < 12) onExtraFiles(e.dataTransfer.files);
                }}
              >
                {extraImages.map((img, i) => (
                  <div key={`${img.url}-${i}`} className="relative w-24">
                    <ImageSlot src={img.url} alt={`${t("Product photos")} ${i + 2}`} className="h-28 w-24 rounded-xl border border-line" />
                    <div className="mt-1.5 flex items-center justify-between gap-1">
                      <button
                        type="button"
                        onClick={() => makeMain(i + 1)}
                        className="text-[10px] font-bold text-muted hover:text-ink"
                        title={t("Make main")}
                      >
                        {t("Make main")}
                      </button>
                      <button
                        type="button"
                        onClick={() => setImage(i + 1, "")}
                        aria-label={t("Remove image")}
                        className="grid h-6 w-6 place-items-center rounded-full text-muted hover:bg-red-500/10 hover:text-red-600"
                      >
                        <IconTrash className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => extraInput.current?.click()}
                  disabled={extraBusy || form.images.length >= 12}
                  className="grid h-28 w-24 place-items-center rounded-xl border border-dashed border-line-strong text-muted transition-colors hover:border-ink hover:text-ink disabled:opacity-50"
                  aria-label={t("Upload additional images")}
                >
                  <span className="flex flex-col items-center gap-1 text-[11px] font-semibold">
                    <IconUpload className="h-5 w-5" />
                    {extraBusy ? t("Uploading...") : t("Upload")}
                  </span>
                </button>
              </div>
              <input
                ref={extraInput}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                className="hidden"
                onChange={(e) => onExtraFiles(e.target.files)}
              />
              <p className="mt-2 text-[11px] text-muted">{t("JPG, PNG or WEBP. Maximum 8 MB. Drag and drop photos into the area above.")}</p>
              <div className="mt-3 flex gap-2">
                <input
                  value={extraUrl}
                  onChange={(e) => setExtraUrl(e.target.value)}
                  placeholder={t("Or paste an image URL (https://...)")}
                  className="input admin-input"
                  dir="ltr"
                />
                <button type="button" onClick={addExtraUrl} className="btn btn-outline btn-sm shrink-0">
                  {t("Add")}
                </button>
              </div>
            </div>
          </section>
        </div>

        {/* Side column */}
        <div className="space-y-5">
          <section className="card p-5">
            <h2 className="text-base font-extrabold">{t("Pricing & inventory")}</h2>
            <div className="mt-4 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label" htmlFor="pf-price">
                    {t("Price *")}
                  </label>
                  <input
                    id="pf-price"
                    type="number"
                    min={0}
                    step="any"
                    value={form.price || ""}
                    onChange={(e) => set("price", e.target.value === "" ? 0 : Number(e.target.value))}
                    className="input admin-input"
                    placeholder="250000"
                    required
                  />
                </div>
                <div>
                  <label className="label" htmlFor="pf-prev">
                    {t("Previous price")}
                  </label>
                  <input
                    id="pf-prev"
                    type="number"
                    min={0}
                    step="any"
                    value={form.previousPrice ?? ""}
                    onChange={(e) => set("previousPrice", e.target.value === "" ? null : Number(e.target.value))}
                    className="input admin-input"
                    placeholder={t("Optional")}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label" htmlFor="pf-currency">
                    {t("Currency")}
                  </label>
                  <input
                    id="pf-currency"
                    value={form.currency}
                    onChange={(e) => set("currency", e.target.value.toUpperCase())}
                    className="input admin-input"
                    dir="ltr"
                    placeholder="SYP"
                  />
                </div>
                <div>
                  <label className="label" htmlFor="pf-stock">
                    {t("Stock quantity *")}
                  </label>
                  <input
                    id="pf-stock"
                    type="number"
                    min={0}
                    step={1}
                    value={form.stock}
                    onChange={(e) => set("stock", e.target.value === "" ? 0 : Number(e.target.value))}
                    className="input admin-input"
                  />
                </div>
              </div>
              <div>
                <label className="label" htmlFor="pf-category">
                  {t("Category")}
                </label>
                <select
                  id="pf-category"
                  value={form.categoryId ?? ""}
                  onChange={(e) => set("categoryId", e.target.value || null)}
                  className="select admin-input"
                >
                  <option value="">{t("— No category —")}</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {lang === "ar" ? `${c.nameAr} · ${c.nameEn}` : `${c.nameEn} · ${c.nameAr}`}
                    </option>
                  ))}
                </select>
                {categories.length === 0 ? (
                  <p className="mt-1.5 text-[11px] text-muted">
                    {t("No categories yet.")}{" "}
                    <Link href="/admin/categories" className="font-bold underline">
                      {t("Create one")}
                    </Link>
                    .
                  </p>
                ) : null}
              </div>
            </div>
          </section>

          <section className="card p-5">
            <h2 className="text-base font-extrabold">{t("Sizes")}</h2>
            <label className="label mt-4" htmlFor="pf-sizes">
              {t("Available sizes (separated by commas)")}
            </label>
            <input
              id="pf-sizes"
              value={sizesText}
              onChange={(e) => setSizesText(e.target.value)}
              className="input admin-input"
              dir="ltr"
              placeholder="40, 41, 42, 43, 44"
            />
            <div className="mt-3 flex flex-wrap gap-1.5">
              {sizesText
                .split(/[,\n]+/)
                .map((s) => s.trim())
                .filter(Boolean)
                .map((s, i) => (
                  <span key={`${s}-${i}`} dir="ltr" className="rounded-lg border border-line px-2.5 py-1 text-xs font-bold">
                    {s}
                  </span>
                ))}
            </div>
          </section>

          <section className="card p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold">{t("Colors")}</h2>
              <button
                type="button"
                onClick={() => setForm((f) => ({ ...f, colors: [...f.colors, { en: "", ar: "", hex: "#111111" }] }))}
                className="text-xs font-bold text-accent hover:underline"
              >
                {t("+ Add color")}
              </button>
            </div>
            {form.colors.length === 0 ? (
              <p className="mt-3 text-xs text-muted">{t("No colors added. Optional.")}</p>
            ) : (
              <ul className="mt-3 space-y-3">
                {form.colors.map((c, i) => (
                  <li key={i} className="rounded-xl border border-line p-3">
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        value={c.en}
                        onChange={(e) => updateColor(i, { en: e.target.value })}
                        className="input admin-input"
                        placeholder="Black"
                        aria-label={t("Color name in English")}
                      />
                      <input
                        value={c.ar}
                        onChange={(e) => updateColor(i, { ar: e.target.value })}
                        className="input admin-input"
                        dir="rtl"
                        placeholder="أسود"
                        aria-label={t("Color name in Arabic")}
                      />
                    </div>
                    <div className="mt-2 flex items-center gap-2">
                      <input
                        type="color"
                        value={c.hex || "#111111"}
                        onChange={(e) => updateColor(i, { hex: e.target.value })}
                        className="h-9 w-12 cursor-pointer rounded-lg border border-line bg-transparent"
                        aria-label={t("Color swatch")}
                      />
                      <input
                        value={c.hex || ""}
                        onChange={(e) => updateColor(i, { hex: e.target.value })}
                        className="input admin-input"
                        dir="ltr"
                        placeholder="#111111"
                        aria-label={t("Color hex value")}
                      />
                      <button
                        type="button"
                        onClick={() => setForm((f) => ({ ...f, colors: f.colors.filter((_, idx) => idx !== i) }))}
                        aria-label={t("Remove color")}
                        className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-muted hover:bg-red-500/10 hover:text-red-600"
                      >
                        <IconTrash className="h-4 w-4" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="space-y-2.5">
            <Toggle
              checked={form.isActive}
              onChange={(v) => set("isActive", v)}
              label={t("Publish product")}
              hint={t("Show on the public store")}
            />
            <Toggle
              checked={form.isFeatured}
              onChange={(v) => set("isFeatured", v)}
              label={t("Featured product")}
              hint={t("Show in the homepage Featured section")}
            />
            <Toggle
              checked={form.isNewArrival}
              onChange={(v) => set("isNewArrival", v)}
              label={t("New arrival")}
              hint={t("Show in New Arrivals with a New badge")}
            />
          </section>
        </div>
      </div>

      <div className="sticky bottom-3 z-10 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface/95 p-4 shadow-[var(--shadow)] backdrop-blur">
        <StatusMessage status={status} />
        <div className="ms-auto flex items-center gap-2">
          <Link href="/admin/products" className="btn btn-ghost btn-sm">
            {t("Cancel")}
          </Link>
          <button type="submit" disabled={saving} className={cn("btn btn-primary btn-sm")}>
            <IconCheck className="h-4 w-4" />
            {saving
              ? t("Saving...")
              : form.isActive
                ? initial?.id
                  ? t("Save & publish")
                  : t("Publish product")
                : t("Save as draft")}
          </button>
        </div>
      </div>
    </form>
  );
}
