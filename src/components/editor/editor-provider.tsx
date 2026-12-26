"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

const STORAGE_KEY = "bss_editor";

type EditorContextValue = {
  /** True only when the visitor is a signed-in admin (checked on the server). */
  canEdit: boolean;
  /** True when the owner has turned edit mode on for the storefront. */
  active: boolean;
  setActive: (value: boolean) => void;
};

const EditorContext = createContext<EditorContextValue>({
  canEdit: false,
  active: false,
  setActive: () => {},
});

/**
 * On-site editor mode. When a signed-in admin opens any page with `?edit=1`
 * (or /editor), edit controls appear across the storefront. The server checks
 * the admin session in every action, so hiding the controls is only cosmetic.
 */
export function EditorProvider({ canEdit, children }: { canEdit: boolean; children: ReactNode }) {
  const [active, setActiveState] = useState(false);

  useEffect(() => {
    if (!canEdit) {
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {}
      return;
    }
    let on = false;
    try {
      const url = new URL(window.location.href);
      if (url.searchParams.get("edit") === "1") {
        on = true;
        url.searchParams.delete("edit");
        window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
      } else {
        on = localStorage.getItem(STORAGE_KEY) === "1";
      }
      if (on) localStorage.setItem(STORAGE_KEY, "1");
    } catch {}
    setActiveState(on);
  }, [canEdit]);

  const setActive = useCallback(
    (value: boolean) => {
      setActiveState(value && canEdit);
      try {
        if (value && canEdit) localStorage.setItem(STORAGE_KEY, "1");
        else localStorage.removeItem(STORAGE_KEY);
      } catch {}
    },
    [canEdit],
  );

  const value = useMemo<EditorContextValue>(
    () => ({ canEdit, active: canEdit && active, setActive }),
    [canEdit, active, setActive],
  );

  return <EditorContext.Provider value={value}>{children}</EditorContext.Provider>;
}

export function useEditor(): EditorContextValue {
  return useContext(EditorContext);
}
