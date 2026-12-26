"use client";

import { Reveal } from "@/components/reveal";
import { BilingualText } from "@/components/bilingual-text";
import type { Bi } from "@/lib/types";

export function PageHero({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow?: Bi;
  title: Bi;
  subtitle?: Bi;
}) {
  return (
    <header className="container-x pb-8 pt-6 md:pb-10 md:pt-10">
      <Reveal>
        {eyebrow ? <p className="eyebrow">{eyebrow.en} · {eyebrow.ar}</p> : null}
        <h1 className="display mt-3 text-4xl sm:text-5xl md:text-6xl" data-en={title.en} data-ar={title.ar}>
          <BilingualText value={title} />
        </h1>
        {subtitle ? (
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted md:text-base">
            <BilingualText value={subtitle} />
          </p>
        ) : null}
      </Reveal>
    </header>
  );
}
