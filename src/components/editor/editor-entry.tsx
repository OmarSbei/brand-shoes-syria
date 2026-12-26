"use client";

import { useEffect } from "react";

/** Turns edit mode on, then loads the homepage with the editor bar. */
export function EditorEntry() {
  useEffect(() => {
    try {
      localStorage.setItem("bss_editor", "1");
    } catch {}
    window.location.replace("/");
  }, []);

  return (
    <div className="container-x flex min-h-[50vh] items-center justify-center">
      <p className="text-sm text-muted">Opening edit mode…</p>
    </div>
  );
}
