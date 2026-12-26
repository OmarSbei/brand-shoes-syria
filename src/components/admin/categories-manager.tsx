"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { deleteCategoryAction, saveCategoryAction } from "@/app/admin/actions";
import { useAdminLang } from "@/components/admin/admin-lang";
import { ImageSlot } from "@/components/image-slot";
import { ImageUploader, StatusMessage, Toggle } from "@/components/admin/ui";
import type { CategoryInput } from "@/lib/admin-types";
import type { CategoryView } from "@/lib/types";
import { IconCheck, IconPlus, IconTrash } from "@/components/icons";

type Status = { type: "ok" | "error"; text: string } | null;

const EMPTY: CategoryInput = {
  slug: "",
  nameEn: "",
  nameAr: "",
  descriptionEn: "",
  descriptionAr: "",
  imageUrl: "",
  sortOrder: 0,
  isActive: true,
};

export function CategoriesManager({ categories }: { categories: CategoryView[] }) {
  const router = useRouter();
  const { t, tf, lang } = useAdminLang();
  const [editing, setEditing] = useState<string | "new" | null>(null);
  const [status, setStatus] = useState<Status>(null);

  const remove = async (c: CategoryView) => {
    if (!window.confirm(tf("Delete category \"{name}\"? Products in it stay, but become uncategorised.", { name: c.nameEn }))) return;
    const res = await deleteCategoryAction(c.id);
    if (!res.ok) setStatus({ type: "error", text: res.error });
    else {
      setStatus({ type: "ok", text: tf("Category \"{name}\" deleted.", { name: c.nameEn }) });
      router.refresh();
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">
          {tf("Categories appear on the homepage and in the navigation. {n} total.", { n: categories.length })}
        </p>
        <button type="button" onClick={() => setEditing("new")} className="btn btn-primary btn-sm">
          <IconPlus className="h-4 w-4" />
          {t("Add category")}
        </button>
      </div>

      <StatusMessage status={status} />

      {editing ? (
        <CategoryForm
          key={editing}
          initial={editing === "new" ? EMPTY : toInput(categories.find((c) => c.id === editing)!)}
          onDone={(ok, msg) => {
            if (ok) {
              setEditing(null);
              setStatus({ type: "ok", text: msg });
              router.refresh();
            } else {
              setStatus({ type: "error", text: msg });
            }
          }}
          onCancel={() => setEditing(null)}
        />
      ) : null}

      <div className="grid gap-3 md:grid-cols-2">
        {categories.map((c) => (
          <article key={c.id} className="card flex items-center gap-4 p-4">
            <ImageSlot src={c.imageUrl} alt={c.nameEn} className="h-20 w-16 shrink-0 rounded-xl" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-extrabold">{lang === "ar" ? c.nameAr || c.nameEn : c.nameEn}</p>
              <p className="truncate text-xs text-muted" dir={lang === "ar" ? "ltr" : "rtl"}>
                {lang === "ar" ? c.nameEn : c.nameAr}
              </p>
              <p className="mt-1 text-[11px] text-muted">
                /category/{c.slug} · {t("Sort order")} {c.sortOrder} · {c.productCount ?? 0} {t("Products")} ·{" "}
                {c.isActive ? t("active") : t("hidden")}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <button type="button" onClick={() => setEditing(c.id)} className="btn btn-outline btn-sm">
                {t("Edit")}
              </button>
              <button
                type="button"
                onClick={() => remove(c)}
                aria-label={tf("Delete {name}", { name: c.nameEn })}
                className="grid h-8 w-8 place-items-center rounded-full text-muted hover:bg-red-500/10 hover:text-red-600"
              >
                <IconTrash className="h-4 w-4" />
              </button>
            </div>
          </article>
        ))}
        {categories.length === 0 ? <p className="text-sm text-muted">{t("No categories yet.")}</p> : null}
      </div>
    </div>
  );
}

function toInput(c: CategoryView): CategoryInput {
  return {
    id: c.id,
    slug: c.slug,
    nameEn: c.nameEn,
    nameAr: c.nameAr,
    descriptionEn: c.descriptionEn,
    descriptionAr: c.descriptionAr,
    imageUrl: c.imageUrl,
    sortOrder: c.sortOrder,
    isActive: c.isActive,
  };
}

function CategoryForm({
  initial,
  onDone,
  onCancel,
}: {
  initial: CategoryInput;
  onDone: (ok: boolean, message: string) => void;
  onCancel: () => void;
}) {
  const { t, tf } = useAdminLang();
  const [form, setForm] = useState<CategoryInput>(initial);
  const [saving, setSaving] = useState(false);

  const set = <K extends keyof CategoryInput>(k: K, v: CategoryInput[K]) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const res = await saveCategoryAction({ ...form, sortOrder: Number(form.sortOrder) || 0 });
    setSaving(false);
    onDone(res.ok, res.ok ? tf("Category \"{name}\" saved.", { name: form.nameEn }) : res.error);
  };

  return (
    <form onSubmit={submit} className="card space-y-4 border-accent/60 p-5">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-extrabold">{form.id ? t("Edit category") : t("New category")}</h2>
        <button type="button" onClick={onCancel} className="text-xs font-bold text-muted hover:text-ink">
          {t("Cancel")}
        </button>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="label">{t("Name (English) *")}</label>
          <input value={form.nameEn} onChange={(e) => set("nameEn", e.target.value)} className="input admin-input" required />
        </div>
        <div>
          <label className="label">{t("الاسم (العربية) *")}</label>
          <input value={form.nameAr} onChange={(e) => set("nameAr", e.target.value)} className="input admin-input" dir="rtl" required />
        </div>
        <div>
          <label className="label">{t("Description (English)")}</label>
          <textarea value={form.descriptionEn} onChange={(e) => set("descriptionEn", e.target.value)} rows={2} className="textarea admin-input resize-y" />
        </div>
        <div>
          <label className="label">{t("الوصف (العربية)")}</label>
          <textarea value={form.descriptionAr} onChange={(e) => set("descriptionAr", e.target.value)} rows={2} dir="rtl" className="textarea admin-input resize-y" />
        </div>
        <div>
          <label className="label">{t("Slug (optional)")}</label>
          <input value={form.slug ?? ""} onChange={(e) => set("slug", e.target.value)} className="input admin-input" dir="ltr" placeholder={t("auto")} />
        </div>
        <div>
          <label className="label">{t("Sort order")}</label>
          <input type="number" min={0} value={form.sortOrder} onChange={(e) => set("sortOrder", Number(e.target.value) || 0)} className="input admin-input" />
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <ImageUploader
          label={t("Category image")}
          value={form.imageUrl}
          onChange={(url) => set("imageUrl", url)}
          hint={t("Shown on the homepage category card. JPG, PNG or WEBP, max 8 MB.")}
        />
        <Toggle checked={form.isActive} onChange={(v) => set("isActive", v)} label={t("Show category")} hint={t("Visible on the store")} />
      </div>
      <button type="submit" disabled={saving} className="btn btn-primary btn-sm">
        <IconCheck className="h-4 w-4" />
        {saving ? t("Saving...") : t("Save category")}
      </button>
    </form>
  );
}
