"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  inlineUpdateBranchAction,
  inlineUpdateCategoryAction,
  inlineUpdateProductAction,
  listEditorCategoriesAction,
  saveSettingsAction,
  uploadImageAction,
} from "@/app/admin/actions";
import { ImageUploader } from "@/components/admin/ui";
import { ImageSlot } from "@/components/image-slot";
import { useEditor } from "@/components/editor/editor-provider";
import { useSite } from "@/components/site-provider";
import type { BranchView, CategoryView, ProductView } from "@/lib/types";
import { cn, formatPrice } from "@/lib/utils";

/* --------------------------------- helpers --------------------------------- */

function PencilIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden {...props}>
      <path d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17v3Z" />
      <path d="m13.5 6.5 3 3" />
    </svg>
  );
}

function useEditorText() {
  const { lang } = useSite();
  return (en: string, ar: string) => (lang === "ar" ? ar : en);
}

function EditorButton({
  label,
  onClick,
  withLabel,
  className,
}: {
  label: string;
  onClick: (e: React.MouseEvent<HTMLButtonElement>) => void;
  withLabel?: boolean;
  className?: string;
}) {
  if (withLabel) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1.5 text-xs font-bold text-[#1a1408] shadow-sm transition-transform hover:scale-105",
          className,
        )}
      >
        <PencilIcon className="h-3.5 w-3.5" />
        {label}
      </button>
    );
  }
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={cn(
        "grid h-8 w-8 place-items-center rounded-full bg-accent text-[#1a1408] shadow-md ring-1 ring-black/10 transition-transform hover:scale-110",
        className,
      )}
    >
      <PencilIcon className="h-4 w-4" />
    </button>
  );
}

function EditorModal({
  title,
  onClose,
  children,
  wide,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  wide?: boolean;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[120] flex items-end justify-center bg-black/55 p-0 backdrop-blur-sm sm:items-center sm:p-6"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        className={cn(
          "relative max-h-[92vh] w-full overflow-y-auto rounded-t-3xl border border-line bg-surface p-5 text-ink shadow-[var(--shadow)] sm:rounded-3xl sm:p-6",
          wide ? "max-w-2xl" : "max-w-lg",
        )}
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-lg font-extrabold">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="grid h-9 w-9 place-items-center rounded-full text-muted transition-colors hover:bg-ink/5 hover:text-ink"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" className="h-5 w-5" aria-hidden>
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function EditorField({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      {children}
    </label>
  );
}

function ModalFooter({
  saving,
  error,
  onCancel,
  onSave,
  saveLabel,
}: {
  saving: boolean;
  error: string;
  onCancel: () => void;
  onSave: () => void;
  saveLabel: string;
}) {
  const L = useEditorText();
  return (
    <div className="mt-5 space-y-3">
      {error ? (
        <p role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs font-semibold text-red-600 dark:text-red-400">
          {error}
        </p>
      ) : null}
      <div className="flex items-center justify-end gap-2">
        <button type="button" onClick={onCancel} className="btn btn-ghost btn-sm">
          {L("Cancel", "إلغاء")}
        </button>
        <button type="button" onClick={onSave} disabled={saving} className="btn btn-primary btn-sm">
          {saving ? L("Saving...", "جارٍ الحفظ...") : saveLabel}
        </button>
      </div>
    </div>
  );
}

/* --------------------------------- edit bar -------------------------------- */

export function EditorBar() {
  const { active, setActive } = useEditor();
  const pathname = usePathname();
  const L = useEditorText();

  if (!active || pathname.startsWith("/admin")) return null;

  return (
    <div className="fixed inset-x-0 bottom-4 z-[110] flex justify-center px-3 print:hidden">
      <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 rounded-full border border-black/10 bg-ink px-4 py-2 text-bg shadow-2xl">
        <span className="flex items-center gap-2 text-xs font-bold">
          <span className="h-2 w-2 rounded-full bg-accent" aria-hidden />
          {L("Edit mode is on — click any pencil or dashed text to edit", "وضع التحرير مفعّل — اضغط أي قلم أو نص مؤطر للتعديل")}
        </span>
        <Link href="/admin" className="rounded-full bg-bg/10 px-3 py-1 text-xs font-bold transition-colors hover:bg-bg/20">
          {L("Admin panel", "لوحة التحكم")}
        </Link>
        <button
          type="button"
          onClick={() => setActive(false)}
          className="rounded-full bg-accent px-3 py-1 text-xs font-extrabold text-[#1a1408] transition-colors hover:bg-bg"
        >
          {L("Done editing", "إنهاء التحرير")}
        </button>
      </div>
    </div>
  );
}

/* ------------------------------ inline text edit ---------------------------- */

export function EditableText({
  settingKey,
  multiline = false,
  className,
}: {
  settingKey: string;
  multiline?: boolean;
  className?: string;
}) {
  const { active } = useEditor();
  const { settings, pick } = useSite();
  const router = useRouter();
  const L = useEditorText();
  const [open, setOpen] = useState(false);
  const [en, setEn] = useState("");
  const [ar, setAr] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const current = pick(settings[settingKey]) || (settings[settingKey]?.en ?? settings[settingKey]?.ar ?? "");
  const shown = current || L("— Add text —", "— أضف نصاً —");

  if (!active) return <>{shown}</>;

  const openModal = () => {
    setEn(settings[settingKey]?.en ?? "");
    setAr(settings[settingKey]?.ar ?? "");
    setError("");
    setOpen(true);
  };

  const save = async () => {
    setSaving(true);
    setError("");
    const res = await saveSettingsAction([{ key: settingKey, valueEn: en, valueAr: ar }]);
    setSaving(false);
    if (res.ok) {
      setOpen(false);
      router.refresh();
    } else setError(res.error);
  };

  return (
    <>
      <span
        role="button"
        tabIndex={0}
        onClick={openModal}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openModal();
          }
        }}
        title={L("Click to edit", "اضغط للتعديل")}
        className={cn("editor-editable", className)}
      >
        {shown}
      </span>
      {open ? (
        <EditorModal title={L("Edit text", "تعديل النص")} onClose={() => setOpen(false)}>
          <div className="space-y-4">
            <EditorField label={L("English", "الإنجليزية")}>
              {multiline ? (
                <textarea value={en} onChange={(e) => setEn(e.target.value)} rows={4} className="textarea admin-input resize-y" />
              ) : (
                <input value={en} onChange={(e) => setEn(e.target.value)} className="input admin-input" />
              )}
            </EditorField>
            <EditorField label={L("Arabic", "العربية")}>
              {multiline ? (
                <textarea value={ar} onChange={(e) => setAr(e.target.value)} rows={4} dir="rtl" className="textarea admin-input resize-y" />
              ) : (
                <input value={ar} onChange={(e) => setAr(e.target.value)} className="input admin-input" dir="rtl" />
              )}
            </EditorField>
          </div>
          <ModalFooter
            saving={saving}
            error={error}
            onCancel={() => setOpen(false)}
            onSave={save}
            saveLabel={L("Save", "حفظ")}
          />
        </EditorModal>
      ) : null}
    </>
  );
}

/* ----------------------------- product edit modal --------------------------- */

export function ProductEditButton({
  product,
  withLabel,
  className,
}: {
  product: ProductView;
  withLabel?: boolean;
  className?: string;
}) {
  const { active } = useEditor();
  const L = useEditorText();
  const [open, setOpen] = useState(false);

  if (!active) return null;

  return (
    <>
      <EditorButton
        label={L("Edit product", "تعديل المنتج")}
        withLabel={withLabel}
        onClick={(e: React.MouseEvent) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen(true);
        }}
      />
      {open ? <ProductEditModal product={product} onClose={() => setOpen(false)} /> : null}
    </>
  );
}

function ProductEditModal({ product, onClose }: { product: ProductView; onClose: () => void }) {
  const L = useEditorText();
  const router = useRouter();
  const [nameEn, setNameEn] = useState(product.nameEn);
  const [nameAr, setNameAr] = useState(product.nameAr);
  const [descriptionEn, setDescriptionEn] = useState(product.descriptionEn);
  const [descriptionAr, setDescriptionAr] = useState(product.descriptionAr);
  const [price, setPrice] = useState(String(product.price));
  const [previousPrice, setPreviousPrice] = useState(product.previousPrice === null ? "" : String(product.previousPrice));
  const [stock, setStock] = useState(String(product.stock));
  const [sizesText, setSizesText] = useState(product.sizes.join(", "));
  const [categoryId, setCategoryId] = useState(product.categoryId ?? "");
  const [categories, setCategories] = useState<{ id: string; nameEn: string; nameAr: string }[]>([]);
  const [isActive, setIsActive] = useState(product.isActive);
  const [isFeatured, setIsFeatured] = useState(product.isFeatured);
  const [isNewArrival, setIsNewArrival] = useState(product.isNewArrival);
  const [images, setImages] = useState<{ url: string }[]>(product.images.map((i) => ({ url: i.url })));
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    listEditorCategoriesAction().then((res) => {
      if (res.ok) setCategories(res.categories);
    });
  }, []);

  const uploadFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    setUploading(true);
    setError("");
    const added: { url: string }[] = [];
    for (const file of Array.from(files).slice(0, 12)) {
      const fd = new FormData();
      fd.append("file", file);
      const res = await uploadImageAction(fd);
      if (res.ok) added.push({ url: res.url });
      else setError(res.error);
    }
    if (added.length) setImages((prev) => [...prev, ...added].slice(0, 12));
    setUploading(false);
    if (fileRef.current) fileRef.current.value = "";
  };

  const save = async () => {
    if (!nameEn.trim() || !nameAr.trim()) {
      setError(L("English and Arabic names are required.", "الاسم بالإنجليزية والعربية مطلوب."));
      return;
    }
    setSaving(true);
    setError("");
    const res = await inlineUpdateProductAction(product.id, {
      nameEn: nameEn.trim(),
      nameAr: nameAr.trim(),
      descriptionEn: descriptionEn.trim(),
      descriptionAr: descriptionAr.trim(),
      price: Math.max(0, Number(price) || 0),
      previousPrice: previousPrice.trim() === "" ? null : Math.max(0, Number(previousPrice) || 0),
      stock: Math.max(0, Math.floor(Number(stock) || 0)),
      sizes: [...new Set(sizesText.split(/[,\n]+/).map((s) => s.trim()).filter(Boolean))],
      categoryId: categoryId || null,
      isActive,
      isFeatured,
      isNewArrival,
      images: images.filter((i) => i.url.trim()),
    });
    setSaving(false);
    if (res.ok) {
      onClose();
      router.refresh();
    } else setError(res.error);
  };

  const lang = typeof document !== "undefined" ? document.documentElement.lang : "en";

  return (
    <EditorModal title={L("Edit product", "تعديل المنتج")} onClose={onClose} wide>
      <div className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <EditorField label={L("Name (English)", "الاسم (بالإنجليزية)")}>
            <input value={nameEn} onChange={(e) => setNameEn(e.target.value)} className="input admin-input" />
          </EditorField>
          <EditorField label={L("Name (Arabic)", "الاسم (بالعربية)")}>
            <input value={nameAr} onChange={(e) => setNameAr(e.target.value)} className="input admin-input" dir="rtl" />
          </EditorField>
        </div>

        <div>
          <span className="label">{L("Photos", "الصور")} · {images.length} / 12</span>
          <div
            className={cn(
              "flex flex-wrap items-start gap-3 rounded-xl border-2 border-dashed p-2 transition-colors",
              dragging ? "border-accent bg-accent/5" : "border-transparent hover:border-line-strong",
            )}
            onDragOver={(e) => {
              e.preventDefault();
              e.stopPropagation();
              if (!uploading) setDragging(true);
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
              if (!uploading && images.length < 12) uploadFiles(e.dataTransfer.files);
            }}
          >
            {images.map((img, i) => (
              <div key={`${img.url}-${i}`} className="relative w-24">
                <ImageSlot src={img.url} alt={`${product.nameEn} ${i + 1}`} className="h-28 w-24 rounded-xl border border-line" />
                <div className="mt-1.5 flex items-center justify-between gap-1">
                  {i === 0 ? (
                    <span className="text-[10px] font-bold text-accent">{L("Main", "رئيسية")}</span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setImages((prev) => [prev[i], ...prev.filter((_, idx) => idx !== i)])}
                      className="text-[10px] font-bold text-muted hover:text-ink"
                    >
                      {L("Make main", "اجعلها رئيسية")}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setImages((prev) => prev.filter((_, idx) => idx !== i))}
                    aria-label={L("Remove photo", "إزالة الصورة")}
                    className="text-[10px] font-bold text-red-600 hover:underline dark:text-red-400"
                  >
                    {L("Remove", "إزالة")}
                  </button>
                </div>
              </div>
            ))}
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={uploading || images.length >= 12}
              className="grid h-28 w-24 place-items-center rounded-xl border border-dashed border-line-strong text-xs font-bold text-muted transition-colors hover:border-ink hover:text-ink disabled:opacity-50"
            >
              {uploading ? L("Uploading...", "جارٍ الرفع...") : L("+ Upload photo", "+ رفع صورة")}
            </button>
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            className="hidden"
            onChange={(e) => uploadFiles(e.target.files)}
          />
          <p className="mt-2 text-[11px] text-muted">{L("JPG, PNG or WEBP, max 8 MB. Drag and drop photos here, or click + Upload photo.", "JPG أو PNG أو WEBP، حتى 8 ميغابايت. اسحب وأفلت الصور هنا، أو اضغط + رفع صورة.")}</p>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <EditorField label={L("Price (SYP)", "السعر (ل.س)")}>
            <input type="number" min={0} step="any" value={price} onChange={(e) => setPrice(e.target.value)} className="input admin-input" dir="ltr" />
          </EditorField>
          <EditorField label={L("Previous price", "السعر السابق")}>
            <input type="number" min={0} step="any" value={previousPrice} onChange={(e) => setPreviousPrice(e.target.value)} className="input admin-input" dir="ltr" placeholder={L("Optional", "اختياري")} />
          </EditorField>
          <EditorField label={L("Stock", "المخزون")}>
            <input type="number" min={0} step={1} value={stock} onChange={(e) => setStock(e.target.value)} className="input admin-input" dir="ltr" />
          </EditorField>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <EditorField label={L("Category", "الفئة")}>
            <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="select admin-input">
              <option value="">{L("— No category —", "— بدون فئة —")}</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {lang === "ar" ? `${c.nameAr} · ${c.nameEn}` : `${c.nameEn} · ${c.nameAr}`}
                </option>
              ))}
            </select>
          </EditorField>
          <EditorField label={L("Sizes (comma separated)", "المقاسات (مفصولة بفواصل)")}>
            <input value={sizesText} onChange={(e) => setSizesText(e.target.value)} className="input admin-input" dir="ltr" placeholder="40, 41, 42" />
          </EditorField>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <EditorField label={L("Description (English)", "الوصف (بالإنجليزية)")}>
            <textarea value={descriptionEn} onChange={(e) => setDescriptionEn(e.target.value)} rows={3} className="textarea admin-input resize-y" />
          </EditorField>
          <EditorField label={L("Description (Arabic)", "الوصف (بالعربية)")}>
            <textarea value={descriptionAr} onChange={(e) => setDescriptionAr(e.target.value)} rows={3} dir="rtl" className="textarea admin-input resize-y" />
          </EditorField>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { on: isActive, set: setIsActive, label: L("Published", "منشور") },
            { on: isFeatured, set: setIsFeatured, label: L("Featured", "مميز") },
            { on: isNewArrival, set: setIsNewArrival, label: L("New arrival", "وصل حديثاً") },
          ].map((tog) => (
            <button
              key={tog.label}
              type="button"
              aria-pressed={tog.on}
              onClick={() => tog.set(!tog.on)}
              className={cn(
                "rounded-full border px-3 py-1.5 text-xs font-bold transition-colors",
                tog.on ? "border-ink bg-ink text-bg" : "border-line text-muted hover:border-ink hover:text-ink",
              )}
            >
              {tog.label}
            </button>
          ))}
        </div>

        <p className="text-[11px] text-muted">
          {L("Showing price:", "السعر المعروض:")} <span className="font-bold text-ink">{formatPrice(Number(price) || 0, product.currency, "en")}</span>
        </p>
      </div>

      <ModalFooter
        saving={saving}
        error={error}
        onCancel={onClose}
        onSave={save}
        saveLabel={L("Save product", "حفظ المنتج")}
      />
    </EditorModal>
  );
}

/* ----------------------------- category inline edit ------------------------- */

export function CategoryEditButton({
  category,
  withLabel,
  className,
}: {
  category: Pick<CategoryView, "id" | "nameEn" | "nameAr" | "descriptionEn" | "descriptionAr" | "imageUrl">;
  withLabel?: boolean;
  className?: string;
}) {
  const { active } = useEditor();
  const L = useEditorText();
  const [open, setOpen] = useState(false);
  if (!active) return null;
  return (
    <>
      <EditorButton
        label={L("Edit category", "تعديل الفئة")}
        withLabel={withLabel}
        className={className}
        onClick={() => setOpen(true)}
      />
      {open ? <CategoryEditModal category={category} onClose={() => setOpen(false)} /> : null}
    </>
  );
}

function CategoryEditModal({
  category,
  onClose,
}: {
  category: Pick<CategoryView, "id" | "nameEn" | "nameAr" | "descriptionEn" | "descriptionAr" | "imageUrl">;
  onClose: () => void;
}) {
  const L = useEditorText();
  const router = useRouter();
  const [nameEn, setNameEn] = useState(category.nameEn);
  const [nameAr, setNameAr] = useState(category.nameAr);
  const [descriptionEn, setDescriptionEn] = useState(category.descriptionEn);
  const [descriptionAr, setDescriptionAr] = useState(category.descriptionAr);
  const [imageUrl, setImageUrl] = useState(category.imageUrl);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const save = async () => {
    if (!nameEn.trim() || !nameAr.trim()) {
      setError(L("English and Arabic names are required.", "الاسم بالإنجليزية والعربية مطلوب."));
      return;
    }
    setSaving(true);
    setError("");
    const res = await inlineUpdateCategoryAction(category.id, {
      nameEn: nameEn.trim(),
      nameAr: nameAr.trim(),
      descriptionEn: descriptionEn.trim(),
      descriptionAr: descriptionAr.trim(),
      imageUrl: imageUrl.trim(),
    });
    setSaving(false);
    if (res.ok) {
      onClose();
      router.refresh();
    } else setError(res.error);
  };

  return (
    <EditorModal title={L("Edit category", "تعديل الفئة")} onClose={onClose}>
      <div className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <EditorField label={L("Name (English)", "الاسم (بالإنجليزية)")}>
            <input value={nameEn} onChange={(e) => setNameEn(e.target.value)} className="input admin-input" />
          </EditorField>
          <EditorField label={L("Name (Arabic)", "الاسم (بالعربية)")}>
            <input value={nameAr} onChange={(e) => setNameAr(e.target.value)} className="input admin-input" dir="rtl" />
          </EditorField>
        </div>
        <ImageUploader
          label={L("Category image", "صورة الفئة")}
          value={imageUrl}
          onChange={setImageUrl}
          hint={L("Shown on the category card. JPG, PNG or WEBP, max 8 MB.", "تظهر في بطاقة الفئة. JPG أو PNG أو WEBP، حتى 8 ميغابايت.")}
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <EditorField label={L("Description (English)", "الوصف (بالإنجليزية)")}>
            <textarea value={descriptionEn} onChange={(e) => setDescriptionEn(e.target.value)} rows={2} className="textarea admin-input resize-y" />
          </EditorField>
          <EditorField label={L("Description (Arabic)", "الوصف (بالعربية)")}>
            <textarea value={descriptionAr} onChange={(e) => setDescriptionAr(e.target.value)} rows={2} dir="rtl" className="textarea admin-input resize-y" />
          </EditorField>
        </div>
      </div>
      <ModalFooter saving={saving} error={error} onCancel={onClose} onSave={save} saveLabel={L("Save category", "حفظ الفئة")} />
    </EditorModal>
  );
}

/* ------------------------------ branch inline edit -------------------------- */

export function BranchEditButton({
  branch,
  className,
}: {
  branch: Pick<BranchView, "id" | "nameEn" | "nameAr" | "addressEn" | "addressAr" | "phone" | "hoursEn" | "hoursAr">;
  className?: string;
}) {
  const { active } = useEditor();
  const L = useEditorText();
  const [open, setOpen] = useState(false);
  if (!active) return null;
  return (
    <>
      <EditorButton label={L("Edit branch", "تعديل الفرع")} className={className} onClick={() => setOpen(true)} />
      {open ? <BranchEditModal branch={branch} onClose={() => setOpen(false)} /> : null}
    </>
  );
}

function BranchEditModal({
  branch,
  onClose,
}: {
  branch: Pick<BranchView, "id" | "nameEn" | "nameAr" | "addressEn" | "addressAr" | "phone" | "hoursEn" | "hoursAr">;
  onClose: () => void;
}) {
  const L = useEditorText();
  const router = useRouter();
  const [nameEn, setNameEn] = useState(branch.nameEn);
  const [nameAr, setNameAr] = useState(branch.nameAr);
  const [addressEn, setAddressEn] = useState(branch.addressEn);
  const [addressAr, setAddressAr] = useState(branch.addressAr);
  const [phone, setPhone] = useState(branch.phone);
  const [hoursEn, setHoursEn] = useState(branch.hoursEn);
  const [hoursAr, setHoursAr] = useState(branch.hoursAr);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const save = async () => {
    if (!nameEn.trim() || !nameAr.trim()) {
      setError(L("English and Arabic names are required.", "الاسم بالإنجليزية والعربية مطلوب."));
      return;
    }
    setSaving(true);
    setError("");
    const res = await inlineUpdateBranchAction(branch.id, {
      nameEn: nameEn.trim(),
      nameAr: nameAr.trim(),
      addressEn: addressEn.trim(),
      addressAr: addressAr.trim(),
      phone: phone.trim(),
      hoursEn: hoursEn.trim(),
      hoursAr: hoursAr.trim(),
    });
    setSaving(false);
    if (res.ok) {
      onClose();
      router.refresh();
    } else setError(res.error);
  };

  return (
    <EditorModal title={L("Edit branch", "تعديل الفرع")} onClose={onClose}>
      <div className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <EditorField label={L("Name (English)", "الاسم (بالإنجليزية)")}>
            <input value={nameEn} onChange={(e) => setNameEn(e.target.value)} className="input admin-input" />
          </EditorField>
          <EditorField label={L("Name (Arabic)", "الاسم (بالعربية)")}>
            <input value={nameAr} onChange={(e) => setNameAr(e.target.value)} className="input admin-input" dir="rtl" />
          </EditorField>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <EditorField label={L("Address (English)", "العنوان (بالإنجليزية)")}>
            <textarea value={addressEn} onChange={(e) => setAddressEn(e.target.value)} rows={2} className="textarea admin-input resize-y" />
          </EditorField>
          <EditorField label={L("Address (Arabic)", "العنوان (بالعربية)")}>
            <textarea value={addressAr} onChange={(e) => setAddressAr(e.target.value)} rows={2} dir="rtl" className="textarea admin-input resize-y" />
          </EditorField>
        </div>
        <EditorField label={L("Phone", "الهاتف")}>
          <input value={phone} onChange={(e) => setPhone(e.target.value)} className="input admin-input" dir="ltr" />
        </EditorField>
        <div className="grid gap-3 sm:grid-cols-2">
          <EditorField label={L("Opening hours (English)", "ساعات العمل (بالإنجليزية)")}>
            <input value={hoursEn} onChange={(e) => setHoursEn(e.target.value)} className="input admin-input" />
          </EditorField>
          <EditorField label={L("Opening hours (Arabic)", "ساعات العمل (بالعربية)")}>
            <input value={hoursAr} onChange={(e) => setHoursAr(e.target.value)} className="input admin-input" dir="rtl" />
          </EditorField>
        </div>
      </div>
      <ModalFooter saving={saving} error={error} onCancel={onClose} onSave={save} saveLabel={L("Save branch", "حفظ الفرع")} />
    </EditorModal>
  );
}
