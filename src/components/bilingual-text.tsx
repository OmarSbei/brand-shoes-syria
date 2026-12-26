"use client";

import { useSite } from "@/components/site-provider";
import type { Bi } from "@/lib/types";

export function BilingualText({ value }: { value: Bi }) {
  const { lang } = useSite();
  const text = lang === "ar" ? value.ar || value.en : value.en || value.ar;
  return <>{text}</>;
}
