"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { saveSettingsAction } from "@/app/admin/actions";
import { useAdminLang } from "@/components/admin/admin-lang";
import { ImageUploader, StatusMessage } from "@/components/admin/ui";
import type { SettingsMap } from "@/lib/types";
import { IconCheck } from "@/components/icons";

type Field = {
  key: string;
  label: string;
  type: "text" | "textarea" | "image" | "url";
  rows?: number;
  hint?: string;
};

const GROUPS: { title: string; note?: string; fields: Field[] }[] = [
  {
    title: "Announcement bar",
    fields: [{ key: "announcement_bar", label: "Announcement text", type: "text" }],
  },
  {
    title: "Homepage hero",
    fields: [
      { key: "hero_title", label: "Headline", type: "text" },
      { key: "hero_subtitle", label: "Supporting text", type: "textarea", rows: 3 },
      { key: "hero_image", label: "Hero image", type: "image", hint: "Vertical photo (4:5). JPG, PNG or WEBP, max 8 MB." },
    ],
  },
  {
    title: "Editorial / promotional banner",
    note: "This is the wide photographic banner on the homepage.",
    fields: [
      { key: "editorial_title", label: "Banner headline", type: "text" },
      { key: "editorial_subtitle", label: "Banner text", type: "textarea", rows: 3 },
      { key: "editorial_image", label: "Banner image", type: "image", hint: "Wide photo works best (16:9 or wider)." },
      { key: "editorial_link", label: "Button link", type: "url", hint: "For example /shop or /category/men" },
    ],
  },
  {
    title: "About section",
    fields: [
      { key: "about_title", label: "About title", type: "text" },
      { key: "about_body", label: "About text", type: "textarea", rows: 6 },
    ],
  },
  {
    title: "Contact, opening hours and social links",
    fields: [
      { key: "phone_1", label: "Phone 1", type: "text" },
      { key: "phone_2", label: "Phone 2", type: "text" },
      { key: "opening_hours", label: "Opening hours", type: "text" },
      { key: "opening_hours_note", label: "Opening hours note", type: "text" },
      { key: "instagram_url", label: "Instagram URL", type: "url" },
      { key: "facebook_url", label: "Facebook URL", type: "url" },
      { key: "whatsapp_channel_url", label: "WhatsApp Channel URL", type: "url" },
      { key: "logo_url", label: "Logo image", type: "image", hint: "Replace the typographic wordmark with your official logo. PNG with transparent background works best." },
    ],
  },
  {
    title: "Footer",
    fields: [
      { key: "footer_about", label: "Footer description", type: "textarea", rows: 3 },
      { key: "footer_copyright", label: "Copyright line ({year} is replaced automatically)", type: "text" },
    ],
  },
  {
    title: "Exchange policy",
    note: "Shown on the Exchange Policy page. Separate paragraphs with a blank line. Do not remove the sentence about consumer protection rights.",
    fields: [{ key: "exchange_policy", label: "Policy text", type: "textarea", rows: 10 }],
  },
];

export function ContentManager({ settings }: { settings: SettingsMap }) {
  const router = useRouter();
  const { t } = useAdminLang();
  const [values, setValues] = useState<Record<string, { en: string; ar: string }>>(() => {
    const init: Record<string, { en: string; ar: string }> = {};
    for (const g of GROUPS) {
      for (const f of g.fields) {
        init[f.key] = { en: settings[f.key]?.en ?? "", ar: settings[f.key]?.ar ?? "" };
      }
    }
    return init;
  });
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  const setVal = (key: string, lang: "en" | "ar", value: string) =>
    setValues((v) => ({ ...v, [key]: { ...v[key], [lang]: value } }));

  const save = async () => {
    setSaving(true);
    setStatus(null);
    const entries = Object.entries(values).map(([key, v]) => ({ key, valueEn: v.en, valueAr: v.ar }));
    const res = await saveSettingsAction(entries);
    setSaving(false);
    if (res.ok) {
      setStatus({ type: "ok", text: t("Website content saved. Changes are live on the store.") });
      router.refresh();
    } else {
      setStatus({ type: "error", text: res.error });
    }
  };

  return (
    <div className="space-y-5">
      <p className="text-sm text-muted">
        {t("Edit the text and images shown on the public website, in English and Arabic. Empty fields fall back to the other language.")}
      </p>

      {GROUPS.map((group) => (
        <section key={group.title} className="card p-5 md:p-6">
          <h2 className="text-base font-extrabold">{t(group.title)}</h2>
          {group.note ? <p className="mt-1 text-xs text-muted">{t(group.note)}</p> : null}
          <div className="mt-4 space-y-4">
            {group.fields.map((field) => (
              <div key={field.key} className={field.type === "image" ? "" : "grid gap-3 md:grid-cols-2"}>
                {field.type === "image" ? (
                  <ImageUploader
                    label={t(field.label)}
                    hint={field.hint ? t(field.hint) : undefined}
                    value={values[field.key]?.en || values[field.key]?.ar || ""}
                    onChange={(url) => setValues((v) => ({ ...v, [field.key]: { en: url, ar: url } }))}
                  />
                ) : (
                  <>
                    <div>
                      <label className="label" htmlFor={`${field.key}-en`}>
                        {t(field.label)} {t("— English")}
                      </label>
                      {field.type === "textarea" ? (
                        <textarea
                          id={`${field.key}-en`}
                          value={values[field.key]?.en ?? ""}
                          onChange={(e) => setVal(field.key, "en", e.target.value)}
                          rows={field.rows ?? 3}
                          className="textarea admin-input resize-y"
                        />
                      ) : (
                        <input
                          id={`${field.key}-en`}
                          value={values[field.key]?.en ?? ""}
                          onChange={(e) => setVal(field.key, "en", e.target.value)}
                          className="input admin-input"
                          dir={field.type === "url" ? "ltr" : undefined}
                        />
                      )}
                      {field.hint ? <p className="mt-1 text-[11px] text-muted">{t(field.hint)}</p> : null}
                    </div>
                    <div>
                      <label className="label" htmlFor={`${field.key}-ar`}>
                        {t(field.label)} {t("— العربية")}
                      </label>
                      {field.type === "textarea" ? (
                        <textarea
                          id={`${field.key}-ar`}
                          value={values[field.key]?.ar ?? ""}
                          onChange={(e) => setVal(field.key, "ar", e.target.value)}
                          rows={field.rows ?? 3}
                          dir="rtl"
                          className="textarea admin-input resize-y"
                        />
                      ) : (
                        <input
                          id={`${field.key}-ar`}
                          value={values[field.key]?.ar ?? ""}
                          onChange={(e) => setVal(field.key, "ar", e.target.value)}
                          className="input admin-input"
                          dir={field.type === "url" ? "ltr" : "rtl"}
                        />
                      )}
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        </section>
      ))}

      <div className="sticky bottom-3 z-10 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface/95 p-4 shadow-[var(--shadow)] backdrop-blur">
        <StatusMessage status={status} />
        <button type="button" onClick={save} disabled={saving} className="btn btn-primary btn-sm ms-auto">
          <IconCheck className="h-4 w-4" />
          {saving ? t("Saving...") : t("Save website content")}
        </button>
      </div>
    </div>
  );
}
