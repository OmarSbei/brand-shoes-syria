"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { deleteBranchAction, saveBranchAction } from "@/app/admin/actions";
import { useAdminLang } from "@/components/admin/admin-lang";
import { StatusMessage, Toggle } from "@/components/admin/ui";
import type { BranchInput } from "@/lib/admin-types";
import type { BranchView } from "@/lib/types";
import { IconCheck, IconPlus, IconTrash } from "@/components/icons";

type Status = { type: "ok" | "error"; text: string } | null;

const EMPTY: BranchInput = {
  slug: "",
  nameEn: "",
  nameAr: "",
  addressEn: "",
  addressAr: "",
  phone: "",
  mapsUrl: "",
  hoursEn: "",
  hoursAr: "",
  sortOrder: 0,
  isActive: true,
};

export function BranchesManager({ branches }: { branches: BranchView[] }) {
  const router = useRouter();
  const { t, tf } = useAdminLang();
  const [status, setStatus] = useState<Status>(null);
  const [adding, setAdding] = useState(false);

  const remove = async (b: BranchView) => {
    if (!window.confirm(tf("Delete branch \"{name}\"?", { name: b.nameEn }))) return;
    const res = await deleteBranchAction(b.id);
    if (!res.ok) setStatus({ type: "error", text: res.error });
    else {
      setStatus({ type: "ok", text: tf("Branch \"{name}\" deleted.", { name: b.nameEn }) });
      router.refresh();
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">
          {t("Branch details appear on the homepage, the Locations page, the footer and the checkout.")}
        </p>
        <button type="button" onClick={() => setAdding(true)} className="btn btn-primary btn-sm">
          <IconPlus className="h-4 w-4" />
          {t("Add branch")}
        </button>
      </div>
      <StatusMessage status={status} />

      {adding ? (
        <BranchForm
          initial={EMPTY}
          onSaved={(ok, msg) => {
            setStatus(ok ? { type: "ok", text: msg } : { type: "error", text: msg });
            if (ok) {
              setAdding(false);
              router.refresh();
            }
          }}
          onDelete={undefined}
        />
      ) : null}

      {branches.map((b) => (
        <BranchForm
          key={b.id}
          initial={{
            id: b.id,
            slug: b.slug,
            nameEn: b.nameEn,
            nameAr: b.nameAr,
            addressEn: b.addressEn,
            addressAr: b.addressAr,
            phone: b.phone,
            mapsUrl: b.mapsUrl,
            hoursEn: b.hoursEn,
            hoursAr: b.hoursAr,
            sortOrder: b.sortOrder,
            isActive: b.isActive,
          }}
          onSaved={(ok, msg) => {
            setStatus(ok ? { type: "ok", text: msg } : { type: "error", text: msg });
            if (ok) router.refresh();
          }}
          onDelete={() => remove(b)}
        />
      ))}
    </div>
  );
}

function BranchForm({
  initial,
  onSaved,
  onDelete,
}: {
  initial: BranchInput;
  onSaved: (ok: boolean, message: string) => void;
  onDelete?: () => void;
}) {
  const { t, tf } = useAdminLang();
  const [form, setForm] = useState<BranchInput>(initial);
  const [saving, setSaving] = useState(false);
  const set = <K extends keyof BranchInput>(k: K, v: BranchInput[K]) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const res = await saveBranchAction({ ...form, sortOrder: Number(form.sortOrder) || 0 });
    setSaving(false);
    onSaved(res.ok, res.ok ? tf("Branch \"{name}\" saved.", { name: form.nameEn }) : res.error);
  };

  return (
    <form onSubmit={submit} className="card space-y-4 p-5 md:p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-base font-extrabold">{form.id ? form.nameEn || t("Branch") : t("New branch")}</h2>
        {onDelete ? (
          <button
            type="button"
            onClick={onDelete}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-muted hover:text-red-600"
          >
            <IconTrash className="h-3.5 w-3.5" />
            {t("Delete branch")}
          </button>
        ) : null}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="label">{t("Branch name (English) *")}</label>
          <input value={form.nameEn} onChange={(e) => set("nameEn", e.target.value)} className="input admin-input" required />
        </div>
        <div>
          <label className="label">{t("اسم الفرع (العربية) *")}</label>
          <input value={form.nameAr} onChange={(e) => set("nameAr", e.target.value)} className="input admin-input" dir="rtl" required />
        </div>
        <div>
          <label className="label">{t("Address (English)")}</label>
          <textarea value={form.addressEn} onChange={(e) => set("addressEn", e.target.value)} rows={2} className="textarea admin-input resize-y" />
        </div>
        <div>
          <label className="label">{t("العنوان (العربية)")}</label>
          <textarea value={form.addressAr} onChange={(e) => set("addressAr", e.target.value)} rows={2} dir="rtl" className="textarea admin-input resize-y" />
        </div>
        <div>
          <label className="label">{t("Phone")}</label>
          <input value={form.phone} onChange={(e) => set("phone", e.target.value)} className="input admin-input" dir="ltr" placeholder="09xxxxxxxx" />
        </div>
        <div>
          <label className="label">{t("Google Maps link")}</label>
          <input value={form.mapsUrl} onChange={(e) => set("mapsUrl", e.target.value)} className="input admin-input" dir="ltr" placeholder="https://maps.app.goo.gl/..." />
        </div>
        <div>
          <label className="label">{t("Opening hours (English)")}</label>
          <input value={form.hoursEn} onChange={(e) => set("hoursEn", e.target.value)} className="input admin-input" />
        </div>
        <div>
          <label className="label">{t("ساعات العمل (العربية)")}</label>
          <input value={form.hoursAr} onChange={(e) => set("hoursAr", e.target.value)} className="input admin-input" dir="rtl" />
        </div>
        <div>
          <label className="label">{t("Sort order")}</label>
          <input type="number" min={0} value={form.sortOrder} onChange={(e) => set("sortOrder", Number(e.target.value) || 0)} className="input admin-input" />
        </div>
        <div className="self-end">
          <Toggle checked={form.isActive} onChange={(v) => set("isActive", v)} label={t("Show branch")} hint={t("Visible on the store and checkout")} />
        </div>
      </div>

      <button type="submit" disabled={saving} className="btn btn-primary btn-sm">
        <IconCheck className="h-4 w-4" />
        {saving ? t("Saving...") : t("Save branch")}
      </button>
    </form>
  );
}
