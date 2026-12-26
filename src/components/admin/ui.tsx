"use client";

import { useRef, useState } from "react";
import { uploadImageAction } from "@/app/admin/actions";
import { useAdminLang } from "@/components/admin/admin-lang";
import { ImageSlot } from "@/components/image-slot";
import { IconTrash, IconUpload } from "@/components/icons";
import { cn } from "@/lib/utils";

export function Toggle({
  checked,
  onChange,
  label,
  hint,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  hint?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-3 rounded-xl border border-line bg-surface px-4 py-3 text-start transition-colors hover:border-line-strong"
    >
      <span>
        <span className="block text-sm font-bold">{label}</span>
        {hint ? <span className="mt-0.5 block text-xs text-muted">{hint}</span> : null}
      </span>
      <span
        className={cn(
          "relative h-6 w-11 shrink-0 rounded-full transition-colors duration-200",
          checked ? "bg-accent" : "bg-ink/15 dark:bg-white/15",
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all duration-200",
            checked ? "start-[22px]" : "start-0.5",
          )}
        />
      </span>
    </button>
  );
}

export function ImageUploader({
  value,
  onChange,
  label,
  hint,
  className,
}: {
  value: string;
  onChange: (url: string) => void;
  label: string;
  hint?: string;
  className?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);
  const { t } = useAdminLang();

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    setError("");
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await uploadImageAction(fd);
      if (res.ok) onChange(res.url);
      else setError(res.error);
    } catch {
      setError(t("Upload failed. Please try again."));
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className={className}>
      <span className="label">{label}</span>
      <div
        className={cn(
          "flex items-start gap-3 rounded-xl border-2 border-dashed p-2 transition-colors",
          dragging ? "border-accent bg-accent/5" : "border-transparent",
        )}
        onDragOver={(e) => {
          e.preventDefault();
          e.stopPropagation();
          if (!busy) setDragging(true);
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
          if (!busy) onFile(e.dataTransfer.files?.[0]);
        }}
      >
        <ImageSlot src={value} alt={label} className="h-24 w-24 shrink-0 rounded-xl border border-line" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={busy}
              className="btn btn-outline btn-sm"
            >
              <IconUpload className="h-4 w-4" />
              {busy ? t("Uploading...") : value ? t("Replace") : t("Upload image")}
            </button>
            {value ? (
              <button type="button" onClick={() => onChange("")} className="btn btn-ghost btn-sm text-muted">
                <IconTrash className="h-4 w-4" />
                {t("Remove")}
              </button>
            ) : null}
          </div>
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(e) => onFile(e.target.files?.[0])}
          />
          <p className="mt-2 text-[11px] leading-relaxed text-muted">
            {hint || t("JPG, PNG or WEBP. Maximum 8 MB.")} {t("Drag and drop an image here, or click Upload.")}
          </p>
          {error ? <p className="mt-1 text-xs font-semibold text-red-600 dark:text-red-400">{error}</p> : null}
        </div>
      </div>
    </div>
  );
}

export function StatusMessage({ status }: { status: { type: "ok" | "error"; text: string } | null }) {
  if (!status) return null;
  return (
    <p
      role="status"
      className={cn(
        "rounded-xl px-3.5 py-2.5 text-xs font-semibold",
        status.type === "ok"
          ? "border border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
          : "border border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-400",
      )}
    >
      {status.text}
    </p>
  );
}

export const adminInputClass = "input admin-input";
export const adminTextareaClass = "textarea admin-input resize-y";
