"use client";

import Link from "next/link";
import { useAdminLang } from "@/components/admin/admin-lang";
import { IconPlus } from "@/components/icons";

/** Translated single-line note for server-rendered admin pages. */
export function AdminNote({
  en,
  vars,
  className,
}: {
  en: string;
  vars?: Record<string, string | number>;
  className?: string;
}) {
  const { t, tf } = useAdminLang();
  return <p className={className ?? "text-sm text-muted"}>{vars ? tf(en, vars) : t(en)}</p>;
}

/** Translated inline text (for links and headings). */
export function AdminNoteBack({ en, className }: { en: string; className?: string }) {
  const { t } = useAdminLang();
  return <span className={className}>{t(en)}</span>;
}

/** Translated "Edit: name" heading. */
export function EditProductHeading({ name }: { name: string }) {
  const { tf } = useAdminLang();
  return <h2 className="text-lg font-extrabold">{tf("Edit: {name}", { name })}</h2>;
}

/** Link to open the product on the storefront. */
export function ViewOnStoreLink({ href }: { href: string }) {
  const { t } = useAdminLang();
  return (
    <Link href={href} target="_blank" className="text-xs font-bold text-accent hover:underline">
      {t("View on store →")}
    </Link>
  );
}

/** Translated link button rendered as a rounded pill. */
export function AdminLinkButton({
  href,
  en,
  primary = false,
  withPlus = false,
  target,
  className,
}: {
  href: string;
  en: string;
  primary?: boolean;
  withPlus?: boolean;
  target?: string;
  className?: string;
}) {
  const { t } = useAdminLang();
  return (
    <Link
      href={href}
      target={target}
      className={className ?? `btn btn-sm ${primary ? "btn-primary" : "btn-outline"}`}
    >
      {withPlus ? <IconPlus className="h-4 w-4" /> : null}
      {t(en)}
    </Link>
  );
}
