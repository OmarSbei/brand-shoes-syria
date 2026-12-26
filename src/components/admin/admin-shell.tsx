"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { logoutAction } from "@/app/admin/actions";
import { AdminLangProvider, useAdminLang } from "@/components/admin/admin-lang";
import { IconArrowUpRight, IconClose, IconMenu } from "@/components/icons";
import {
  IconClipboard,
  IconFile,
  IconGrid,
  IconLayers,
  IconLogout,
  IconPlus,
  IconSettings,
  IconBox,
  IconMapPin,
  IconTag,
} from "@/components/icons";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: IconGrid, exact: true },
  { href: "/admin/products", label: "Products", icon: IconTag },
  { href: "/admin/products/new", label: "Add Product", icon: IconPlus, exact: true },
  { href: "/admin/categories", label: "Categories", icon: IconLayers },
  { href: "/admin/inventory", label: "Inventory", icon: IconBox },
  { href: "/admin/orders", label: "Orders", icon: IconClipboard },
  { href: "/admin/content", label: "Website Content", icon: IconFile },
  { href: "/admin/branches", label: "Branches", icon: IconMapPin },
  { href: "/admin/settings", label: "Settings", icon: IconSettings },
];

function GlobeIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" aria-hidden {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9S14.5 18.4 12 21c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3Z" />
    </svg>
  );
}

export function AdminShell({
  admin,
  children,
}: {
  admin: { username: string; email: string };
  children: React.ReactNode;
}) {
  return (
    <AdminLangProvider>
      <AdminShellInner admin={admin}>{children}</AdminShellInner>
    </AdminLangProvider>
  );
}

function AdminShellInner({
  admin,
  children,
}: {
  admin: { username: string; email: string };
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { lang, dir, toggle, t, tf } = useAdminLang();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const isActive = (item: (typeof NAV)[number]) => {
    if (item.exact) return pathname === item.href;
    if (item.href === "/admin/products") {
      return pathname.startsWith("/admin/products") && !pathname.startsWith("/admin/products/new");
    }
    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  };

  const current = NAV.find(isActive);

  const langButton = (
    <button
      type="button"
      onClick={toggle}
      aria-label={t("Admin language")}
      title={t("Admin language")}
      className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line px-3 text-xs font-bold text-ink transition-colors hover:border-ink"
    >
      <GlobeIcon className="h-4 w-4" />
      {lang === "ar" ? "EN" : "ع"}
    </button>
  );

  const nav = (
    <nav className="flex flex-1 flex-col gap-1" aria-label={t("Admin navigation")}>
      {NAV.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={isActive(item) ? "page" : undefined}
          className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${
            isActive(item) ? "bg-ink text-bg" : "text-muted hover:bg-ink/5 hover:text-ink"
          }`}
        >
          <item.icon className="h-[18px] w-[18px]" />
          {t(item.label)}
        </Link>
      ))}
      <form action={logoutAction} className="mt-auto pt-4">
        <button
          type="submit"
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-red-600 transition-colors hover:bg-red-500/10 dark:text-red-400"
        >
          <IconLogout className="h-[18px] w-[18px]" />
          {t("Logout")}
        </button>
      </form>
    </nav>
  );

  return (
    <div dir={dir} lang={lang} style={lang === "ar" ? { fontFamily: "var(--font-ar)" } : undefined}>
      <div className="container-x py-6 md:py-8">
        <div className="grid gap-6 lg:grid-cols-[250px_1fr]">
          {/* Desktop sidebar */}
          <aside className="hidden lg:block">
            <div className="sticky top-6 flex max-h-[calc(100vh-3rem)] flex-col rounded-2xl border border-line bg-surface p-4">
              <div className="mb-5 border-b border-line px-2 pb-4">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-accent">Brand Shoes Syria</p>
                <p className="mt-1 text-sm font-extrabold">{t("Admin Panel")}</p>
                <p className="mt-0.5 truncate text-xs text-muted" dir="ltr">
                  {admin.email}
                </p>
              </div>
              {nav}
            </div>
          </aside>

          {/* Mobile header + drawer */}
          <div className="lg:hidden">
            <div className="flex items-center justify-between gap-2 rounded-2xl border border-line bg-surface px-4 py-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-accent">{t("Admin Panel")}</p>
                <p className="text-sm font-extrabold">{current ? t(current.label) : t("Dashboard")}</p>
              </div>
              <div className="flex items-center gap-2">
                {langButton}
                <button
                  type="button"
                  onClick={() => setOpen(true)}
                  aria-label={t("Open admin menu")}
                  className="grid h-10 w-10 place-items-center rounded-full hover:bg-ink/5"
                >
                  <IconMenu className="h-6 w-6" />
                </button>
              </div>
            </div>

            <AnimatePresence>
              {open ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 z-[95] bg-ink/50 backdrop-blur-sm"
                  onClick={() => setOpen(false)}
                >
                  <motion.div
                    initial={{ x: dir === "rtl" ? "100%" : "-100%" }}
                    animate={{ x: 0 }}
                    exit={{ x: dir === "rtl" ? "100%" : "-100%" }}
                    transition={{ type: "spring", stiffness: 340, damping: 36 }}
                    onClick={(e) => e.stopPropagation()}
                    className="absolute inset-y-0 start-0 flex w-72 flex-col border-e border-line bg-surface p-4"
                  >
                    <div className="mb-5 flex items-center justify-between px-2 pb-2">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-accent">
                          Brand Shoes Syria
                        </p>
                        <p className="text-sm font-extrabold">{t("Admin Panel")}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setOpen(false)}
                        aria-label={t("Close admin menu")}
                        className="grid h-9 w-9 place-items-center rounded-full hover:bg-ink/5"
                      >
                        <IconClose className="h-5 w-5" />
                      </button>
                    </div>
                    {nav}
                  </motion.div>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>

          <div className="min-w-0">
            <div className="mb-5 hidden items-center justify-between gap-3 lg:flex">
              <div>
                <h1 className="text-2xl font-extrabold">{current ? t(current.label) : t("Dashboard")}</h1>
                <p className="mt-0.5 text-xs text-muted">{tf("Signed in as {name}", { name: admin.username })}</p>
              </div>
              <div className="flex items-center gap-2">
                {langButton}
                <Link
                  href="/editor"
                  target="_blank"
                  title={t("Edit website (browse as editor)")}
                  className="btn btn-outline btn-sm"
                >
                  <IconFile className="h-4 w-4" />
                  {t("Edit website")}
                </Link>
                <Link href="/" target="_blank" className="btn btn-outline btn-sm">
                  {t("View store")}
                  <IconArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
