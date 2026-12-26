"use client";

import Link from "next/link";
import { useSite } from "@/components/site-provider";
import { BrandLogo } from "@/components/logo";
import { useEditor } from "@/components/editor/editor-provider";
import { EditableText } from "@/components/editor/editor-controls";
import type { BranchView, CategoryView } from "@/lib/types";
import {
  IconFacebook,
  IconInstagram,
  IconMapPin,
  IconPhone,
  IconWhatsApp,
} from "@/components/icons";

export function SiteFooter({
  categories,
  branches,
}: {
  categories: CategoryView[];
  branches: BranchView[];
}) {
  const { lang, t, pick, settings } = useSite();
  const editor = useEditor();
  const ar = lang === "ar";
  const year = new Date().getFullYear();
  const L = (en?: string | null, arText?: string | null) =>
    ar ? (arText || en || "") : (en || arText || "");

  const copyright = pick(settings.footer_copyright).replace("{year}", String(year));

  return (
    <footer className="mt-24 border-t border-line bg-surface">
      <div className="container-x grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <BrandLogo />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">
            {editor.active ? <EditableText settingKey="footer_about" multiline /> : pick(settings.footer_about)}
          </p>
          <div className="mt-5 flex items-center gap-2">
            <a
              href={settings.instagram_url?.en || "#"}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="grid h-10 w-10 place-items-center rounded-full border border-line transition-colors hover:border-ink hover:bg-ink hover:text-bg"
            >
              <IconInstagram className="h-[18px] w-[18px]" />
            </a>
            <a
              href={settings.facebook_url?.en || "#"}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
              className="grid h-10 w-10 place-items-center rounded-full border border-line transition-colors hover:border-ink hover:bg-ink hover:text-bg"
            >
              <IconFacebook className="h-[18px] w-[18px]" />
            </a>
            <a
              href={settings.whatsapp_channel_url?.en || "#"}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp Channel"
              className="grid h-10 w-10 place-items-center rounded-full border border-line transition-colors hover:border-ink hover:bg-ink hover:text-bg"
            >
              <IconWhatsApp className="h-[18px] w-[18px]" />
            </a>
          </div>
        </div>

        <nav aria-label={t("footer.shop")} className="lg:col-span-2">
          <h3 className="eyebrow">{t("footer.shop")}</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <Link href="/shop" className="text-muted transition-colors hover:text-ink">
                {t("shop.title")}
              </Link>
            </li>
            <li>
              <Link href="/new-arrivals" className="text-muted transition-colors hover:text-ink">
                {t("nav.newArrivals")}
              </Link>
            </li>
            {categories.map((c) => (
              <li key={c.id}>
                <Link
                  href={`/category/${c.slug}`}
                  className="text-muted transition-colors hover:text-ink"
                >
                  {L(c.nameEn, c.nameAr)}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/about" className="text-muted transition-colors hover:text-ink">
                {t("nav.about")}
              </Link>
            </li>
          </ul>
        </nav>

        <div className="lg:col-span-3">
          <h3 className="eyebrow">{t("footer.locations")}</h3>
          <ul className="mt-4 space-y-5 text-sm">
            {branches.map((b) => (
              <li key={b.id}>
                <p className="font-bold">{L(b.nameEn, b.nameAr)}</p>
                <p className="mt-1 flex items-start gap-1.5 text-muted">
                  <IconMapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>{L(b.addressEn, b.addressAr)}</span>
                </p>
                <a
                  href={`tel:${b.phone}`}
                  dir="ltr"
                  className="mt-1 inline-flex items-center gap-1.5 text-muted transition-colors hover:text-ink"
                >
                  <IconPhone className="h-3.5 w-3.5" />
                  {b.phone}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <nav aria-label={t("footer.legal")} className="lg:col-span-2">
          <h3 className="eyebrow">{t("footer.legal")}</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <Link href="/privacy" className="text-muted transition-colors hover:text-ink">
                {t("footer.privacy")}
              </Link>
            </li>
            <li>
              <Link href="/terms" className="text-muted transition-colors hover:text-ink">
                {t("footer.terms")}
              </Link>
            </li>
            <li>
              <Link href="/exchange-policy" className="text-muted transition-colors hover:text-ink">
                {t("footer.exchange")}
              </Link>
            </li>
            <li>
              <Link href="/locations" className="text-muted transition-colors hover:text-ink">
                {t("nav.locations")}
              </Link>
            </li>
            <li>
              <Link
                href="/about#faq"
                className="text-muted transition-colors hover:text-ink"
              >
                {ar ? "الأسئلة الشائعة" : "FAQ"}
              </Link>
            </li>
          </ul>
        </nav>
      </div>

      <div className="border-t border-line">
        <div className="container-x flex flex-col items-center justify-between gap-2 py-5 text-xs text-muted sm:flex-row">
          <p>{copyright}</p>
          <p className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden />
            <EditableText settingKey="opening_hours" /> · {ar ? "دمشق، سوريا" : "Damascus, Syria"}
          </p>
        </div>
      </div>
    </footer>
  );
}
