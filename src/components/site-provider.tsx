"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { translate, type Lang, type TKey } from "@/lib/i18n";
import type { SettingsMap } from "@/lib/types";

type Theme = "light" | "dark";

type SiteContextValue = {
  lang: Lang;
  dir: "ltr" | "rtl";
  setLang: (lang: Lang) => void;
  toggleLang: () => void;
  theme: Theme;
  toggleTheme: () => void;
  t: (key: TKey) => string;
  pick: (value?: { en?: string; ar?: string } | null) => string;
  settings: SettingsMap;
};

const SiteContext = createContext<SiteContextValue | null>(null);

const LANG_KEY = "bss_lang";
const THEME_KEY = "bss_theme";

function writeCookie(name: string, value: string) {
  document.cookie = `${name}=${value}; path=/; max-age=31536000; samesite=lax`;
}

export function SiteProvider({
  initialLang,
  settings,
  children,
}: {
  initialLang: Lang;
  settings: SettingsMap;
  children: ReactNode;
}) {
  const [lang, setLangState] = useState<Lang>(initialLang);
  const [theme, setTheme] = useState<Theme>("light");

  // Sync language with stored preference / browser language on first visit.
  useEffect(() => {
    let next: Lang | null = null;
    try {
      const stored = localStorage.getItem(LANG_KEY);
      if (stored === "ar" || stored === "en") next = stored;
    } catch {}
    if (!next) {
      const nav = (navigator.language || "en").toLowerCase();
      next = nav.startsWith("ar") ? "ar" : "en";
    }
    if (next !== lang) setLangState(next);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    try {
      localStorage.setItem(LANG_KEY, lang);
    } catch {}
    writeCookie("bss_lang", lang);
  }, [lang]);

  // Theme (class is set before paint by the inline script in layout).
  useEffect(() => {
    const isDark = document.documentElement.classList.contains("dark");
    setTheme(isDark ? "dark" : "light");
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next: Theme = prev === "dark" ? "light" : "dark";
      document.documentElement.classList.toggle("dark", next === "dark");
      document.documentElement.style.colorScheme = next;
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch {}
      return next;
    });
  }, []);

  const setLang = useCallback((l: Lang) => setLangState(l), []);
  const toggleLang = useCallback(() => setLangState((p) => (p === "ar" ? "en" : "ar")), []);

  const value = useMemo<SiteContextValue>(
    () => ({
      lang,
      dir: lang === "ar" ? "rtl" : "ltr",
      setLang,
      toggleLang,
      theme,
      toggleTheme,
      t: (key: TKey) => translate(lang, key),
      pick: (v) => {
        if (!v) return "";
        const chosen = (lang === "ar" ? v.ar : v.en) ?? "";
        return chosen.trim() || v.en || v.ar || "";
      },
      settings,
    }),
    [lang, theme, setLang, toggleLang, toggleTheme, settings],
  );

  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}

export function useSite(): SiteContextValue {
  const ctx = useContext(SiteContext);
  if (!ctx) throw new Error("useSite must be used inside SiteProvider");
  return ctx;
}
