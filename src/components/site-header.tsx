"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useSite } from "@/components/site-provider";
import { useCart } from "@/components/cart-provider";
import { BrandLogo } from "@/components/logo";
import { useEditor } from "@/components/editor/editor-provider";
import { EditableText } from "@/components/editor/editor-controls";
import type { TKey } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import {
  IconBag,
  IconClose,
  IconGlobe,
  IconMenu,
  IconMoon,
  IconSearch,
  IconSun,
} from "@/components/icons";

const NAV: { href: string; key: TKey }[] = [
  { href: "/", key: "nav.home" },
  { href: "/shop", key: "nav.shop" },
  { href: "/category/men", key: "nav.men" },
  { href: "/category/women", key: "nav.women" },
  { href: "/new-arrivals", key: "nav.newArrivals" },
  { href: "/locations", key: "nav.locations" },
];

function useLockBody(locked: boolean) {
  useEffect(() => {
    if (!locked) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [locked]);
}

function IconButton({
  label,
  onClick,
  children,
  className,
}: {
  label: string;
  onClick?: () => void;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={cn(
        "relative grid h-10 w-10 place-items-center rounded-full text-ink transition-colors hover:bg-ink/5 active:scale-95",
        className,
      )}
    >
      {children}
    </button>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { lang, t, pick, settings, theme, toggleTheme, toggleLang } = useSite();
  const { count, openCart } = useCart();
  const editor = useEditor();

  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const searchInput = useRef<HTMLInputElement>(null);

  useLockBody(menuOpen || searchOpen);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen && !searchOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        setSearchOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen, searchOpen]);

  useEffect(() => {
    if (searchOpen) setTimeout(() => searchInput.current?.focus(), 60);
  }, [searchOpen]);

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    setSearchOpen(false);
    router.push(q ? `/shop?q=${encodeURIComponent(q)}` : "/shop");
  };

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  const announcement = pick(settings.announcement_bar);
  const ar = lang === "ar";

  return (
    <>
      {/* Announcement bar */}
      {announcement ? (
        <div className="relative z-40 overflow-hidden bg-ink text-bg">
          <div className="container-x flex h-9 items-center justify-center gap-2 text-center">
            <span className="hidden h-1 w-1 rounded-full bg-accent sm:block" aria-hidden />
            <p className="truncate text-[11px] font-semibold tracking-[0.18em] uppercase opacity-95">
              {editor.active ? <EditableText settingKey="announcement_bar" /> : announcement}
            </p>
            <span className="hidden h-1 w-1 rounded-full bg-accent sm:block" aria-hidden />
          </div>
        </div>
      ) : null}

      <header
        className={cn(
          "sticky top-0 z-40 border-b transition-[background-color,border-color,box-shadow] duration-300",
          scrolled
            ? "border-line bg-bg/85 shadow-[0_10px_30px_-24px_rgba(0,0,0,0.4)] backdrop-blur-xl"
            : "border-transparent bg-bg",
        )}
      >
        <div className="container-x flex h-16 items-center justify-between gap-3 md:h-[76px]">
          <BrandLogo />

          <nav aria-label={ar ? "التنقل الرئيسي" : "Main navigation"} className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {NAV.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={isActive(item.href) ? "page" : undefined}
                    className={cn(
                      "relative rounded-full px-3.5 py-2 text-[13px] font-semibold transition-colors",
                      isActive(item.href) ? "text-ink" : "text-muted hover:text-ink",
                    )}
                  >
                    {t(item.key)}
                    {isActive(item.href) ? (
                      <motion.span
                        layoutId="nav-underline"
                        className="absolute inset-x-3.5 -bottom-0.5 h-[2px] rounded-full bg-accent"
                      />
                    ) : null}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-0.5 sm:gap-1">
            <IconButton label={t("common.search")} onClick={() => setSearchOpen(true)}>
              <IconSearch className="h-5 w-5" />
            </IconButton>

            <button
              type="button"
              onClick={toggleLang}
              aria-label={t("common.language")}
              title={t("common.language")}
              className="flex h-10 items-center gap-1.5 rounded-full px-2.5 text-[12px] font-bold text-ink transition-colors hover:bg-ink/5 active:scale-95"
            >
              <IconGlobe className="h-[18px] w-[18px]" />
              <span>{ar ? "EN" : "ع"}</span>
            </button>

            <IconButton
              label={theme === "dark" ? t("common.lightMode") : t("common.darkMode")}
              onClick={toggleTheme}
              className="hidden sm:grid"
            >
              {theme === "dark" ? <IconSun className="h-5 w-5" /> : <IconMoon className="h-5 w-5" />}
            </IconButton>

            <IconButton label={t("cart.open")} onClick={openCart}>
              <IconBag className="h-5 w-5" />
              <AnimatePresence>
                {count > 0 ? (
                  <motion.span
                    key="badge"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    className="absolute -top-0.5 -end-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-[10px] font-extrabold text-[#1a1408]"
                  >
                    {count}
                  </motion.span>
                ) : null}
              </AnimatePresence>
            </IconButton>

            <IconButton
              label={t("nav.openMenu")}
              onClick={() => setMenuOpen(true)}
              className="lg:hidden"
            >
              <IconMenu className="h-6 w-6" />
            </IconButton>
          </div>
        </div>
      </header>

      {/* Search overlay */}
      <AnimatePresence>
        {searchOpen ? (
          <motion.div
            key="search"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] bg-ink/40 backdrop-blur-sm"
            onClick={() => setSearchOpen(false)}
          >
            <motion.div
              initial={{ y: -24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -24, opacity: 0 }}
              transition={{ type: "spring", stiffness: 320, damping: 30 }}
              onClick={(e) => e.stopPropagation()}
              className="mx-auto mt-24 w-[calc(100%-2rem)] max-w-2xl rounded-2xl border border-line bg-surface p-5 shadow-[var(--shadow)]"
              role="dialog"
              aria-modal="true"
              aria-label={t("search.title")}
            >
              <form onSubmit={submitSearch} className="flex items-center gap-2">
                <IconSearch className="h-5 w-5 shrink-0 text-muted" />
                <input
                  ref={searchInput}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t("search.placeholder")}
                  className="min-w-0 flex-1 bg-transparent py-2 text-base outline-none placeholder:text-muted"
                  aria-label={t("search.title")}
                />
                <button type="submit" className="btn btn-primary btn-sm">
                  {t("search.submit")}
                </button>
                <IconButton label={t("common.close")} onClick={() => setSearchOpen(false)}>
                  <IconClose className="h-5 w-5" />
                </IconButton>
              </form>
              <div className="mt-3 flex flex-wrap gap-2 border-t border-line pt-3">
                {(["men", "women", "sports", "sets", "hoodies", "soccer", "crocs"] as const).map((slug) => (
                  <Link
                    key={slug}
                    href={`/category/${slug}`}
                    onClick={() => setSearchOpen(false)}
                    className="rounded-full border border-line px-3 py-1.5 text-xs font-semibold text-muted transition-colors hover:border-ink hover:text-ink"
                  >
                    {ar
                      ? { men: "أحذية رجالية", women: "أحذية نسائية", sports: "أحذية رياضية", sets: "أطقم كاملة", hoodies: "هوديات", soccer: "كرة قدم", crocs: "كروكس" }[slug]
                      : { men: "Men", women: "Women", sports: "Sports", sets: "Full Sets", hoodies: "Hoodies", soccer: "Soccer", crocs: "Crocs" }[slug]}
                  </Link>
                ))}
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Mobile menu */}
      <AnimatePresence>
        {menuOpen ? (
          <motion.div
            key="menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] flex flex-col bg-bg lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-label={t("nav.menu")}
          >
            <div className="container-x flex h-16 items-center justify-between border-b border-line">
              <BrandLogo onClick={() => setMenuOpen(false)} />
              <IconButton label={t("nav.closeMenu")} onClick={() => setMenuOpen(false)}>
                <IconClose className="h-6 w-6" />
              </IconButton>
            </div>

            <nav className="container-x flex-1 overflow-y-auto py-6" aria-label={t("nav.menu")}>
              <ul className="flex flex-col">
                {NAV.map((item, i) => (
                  <motion.li
                    key={item.href}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.04 * i + 0.05, duration: 0.3 }}
                    className="border-b border-line"
                  >
                    <Link
                      href={item.href}
                      onClick={() => setMenuOpen(false)}
                      className={cn(
                        "display flex items-center justify-between py-4 text-[26px]",
                        isActive(item.href) ? "text-ink" : "text-ink/80",
                      )}
                    >
                      {t(item.key)}
                      {isActive(item.href) ? (
                        <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden />
                      ) : null}
                    </Link>
                  </motion.li>
                ))}
              </ul>

              <div className="mt-8 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={toggleLang}
                  className="btn btn-outline btn-sm"
                >
                  <IconGlobe className="h-4 w-4" />
                  {ar ? "English" : "العربية"}
                </button>
                <button type="button" onClick={toggleTheme} className="btn btn-outline btn-sm">
                  {theme === "dark" ? <IconSun className="h-4 w-4" /> : <IconMoon className="h-4 w-4" />}
                  {theme === "dark" ? t("common.lightMode") : t("common.darkMode")}
                </button>
              </div>

              <div className="mt-8 space-y-1.5 text-sm text-muted">
                <p className="text-ink">{settings.phone_1?.en}</p>
                <p className="text-ink">{settings.phone_2?.en}</p>
                <p>{pick(settings.opening_hours)}</p>
              </div>
            </nav>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
