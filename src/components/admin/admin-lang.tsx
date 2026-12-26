"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { ADMIN_DICT, type AdminLang } from "@/lib/admin-i18n";

const STORAGE_KEY = "bss_admin_lang";

type AdminLangValue = {
  lang: AdminLang;
  dir: "ltr" | "rtl";
  setLang: (lang: AdminLang) => void;
  toggle: () => void;
  /** Translate an English UI string. Falls back to English when there is no Arabic entry. */
  t: (en: string) => string;
  /** Translate and fill {placeholders}. */
  tf: (en: string, vars: Record<string, string | number>) => string;
};

const Ctx = createContext<AdminLangValue | null>(null);

export function AdminLangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<AdminLang>("en");

  useEffect(() => {
    try {
      if (localStorage.getItem(STORAGE_KEY) === "ar") setLangState("ar");
    } catch {}
  }, []);

  const setLang = useCallback((next: AdminLang) => {
    setLangState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {}
  }, []);

  const toggle = useCallback(() => setLang(lang === "ar" ? "en" : "ar"), [lang, setLang]);

  const value = useMemo<AdminLangValue>(() => {
    const tr = (en: string) => {
      if (lang !== "ar") return en;
      return ADMIN_DICT[en] ?? en;
    };
    return {
      lang,
      dir: lang === "ar" ? "rtl" : "ltr",
      setLang,
      toggle,
      t: tr,
      tf: (en, vars) => {
        let out = tr(en);
        for (const [k, v] of Object.entries(vars)) out = out.replaceAll(`{${k}}`, String(v));
        return out;
      },
    };
  }, [lang, setLang, toggle]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

const FALLBACK: AdminLangValue = {
  lang: "en",
  dir: "ltr",
  setLang: () => {},
  toggle: () => {},
  t: (en) => en,
  tf: (en, vars) => {
    let out = en;
    for (const [k, v] of Object.entries(vars)) out = out.replaceAll(`{${k}}`, String(v));
    return out;
  },
};

export function useAdminLang(): AdminLangValue {
  return useContext(Ctx) ?? FALLBACK;
}
