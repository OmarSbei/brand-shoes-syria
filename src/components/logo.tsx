"use client";

import Link from "next/link";
import { useSite } from "@/components/site-provider";
import { cn } from "@/lib/utils";

/**
 * Brand logo. Shows the uploaded logo when the owner sets one in the admin panel,
 * otherwise a clean typographic wordmark that is not presented as the official logo.
 */
export function BrandLogo({ className, onClick }: { className?: string; onClick?: () => void }) {
  const { lang, settings } = useSite();
  const logoUrl = settings.logo_url?.en?.trim();
  const ar = lang === "ar";

  return (
    <Link
      href="/"
      onClick={onClick}
      aria-label={ar ? "براند شوز سوريا — الصفحة الرئيسية" : "Brand Shoes Syria — Home"}
      className={cn("group inline-flex items-center gap-2.5", className)}
    >
      {logoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={logoUrl}
          alt="Brand Shoes Syria"
          className="h-10 w-10 shrink-0 rounded-[11px] object-contain sm:h-11 sm:w-11"
        />
      ) : (
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-ink text-[13px] font-extrabold tracking-tight text-bg transition-colors duration-300 group-hover:bg-accent group-hover:text-[#1a1408]">
          BS
        </span>
      )}
      <span className="flex flex-col leading-none whitespace-nowrap">
        <span className="display text-[15px] tracking-[0.06em] sm:text-base">
          {ar ? "براند شوز" : "BRAND SHOES"}
        </span>
        <span className="mt-1 whitespace-nowrap text-[9px] font-semibold tracking-[0.24em] text-accent">
          {ar ? "BRAND SHOES · SYRIA" : "SYRIA · براند شوز"}
        </span>
      </span>
    </Link>
  );
}
