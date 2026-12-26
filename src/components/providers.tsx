"use client";

import type { ReactNode } from "react";
import type { Lang } from "@/lib/i18n";
import type { SettingsMap } from "@/lib/types";
import { SiteProvider } from "@/components/site-provider";
import { CartProvider } from "@/components/cart-provider";
import { EditorProvider } from "@/components/editor/editor-provider";
import { EditorBar } from "@/components/editor/editor-controls";

export function Providers({
  initialLang,
  settings,
  canEdit,
  children,
}: {
  initialLang: Lang;
  settings: SettingsMap;
  canEdit: boolean;
  children: ReactNode;
}) {
  return (
    <SiteProvider initialLang={initialLang} settings={settings}>
      <EditorProvider canEdit={canEdit}>
        <CartProvider>
          {children}
          <EditorBar />
        </CartProvider>
      </EditorProvider>
    </SiteProvider>
  );
}
