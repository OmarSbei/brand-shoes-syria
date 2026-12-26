"use client";

import Link from "next/link";
import { useSite } from "@/components/site-provider";
import { PageHero } from "@/components/page-hero";
import { WhySection } from "@/components/home/home-client";
import { BranchCards } from "@/components/home/home-client";
import { Reveal } from "@/components/reveal";
import { FAQ } from "@/lib/faq";
import { useEditor } from "@/components/editor/editor-provider";
import { EditableText } from "@/components/editor/editor-controls";
import type { BranchView } from "@/lib/types";
import { IconCheck, IconChevronDown, IconWhatsApp } from "@/components/icons";

export function AboutContent({ branches }: { branches: BranchView[] }) {
  const { lang, t, settings, pick } = useSite();
  const editor = useEditor();
  const ar = lang === "ar";

  const paragraphs = pick(settings.about_body)
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <>
      <PageHero
        eyebrow={{ en: "BRAND SHOES SYRIA", ar: "براند شوز سوريا" }}
        title={{ en: "About Brand Shoes Syria", ar: "عن براند شوز سوريا" }}
        subtitle={{ en: "Footwear for the way you move.", ar: "أحذية تناسب طريقة حركتك." }}
      />

      <section className="container-x pb-14 md:pb-20">
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
          <Reveal className="lg:col-span-7">
            <h2 className="display text-3xl sm:text-4xl md:text-5xl">
              {editor.active ? <EditableText settingKey="about_title" /> : pick(settings.about_title)}
            </h2>
            <div className="mt-6 space-y-4 text-[15px] leading-relaxed text-muted md:text-base">
              {editor.active ? (
                <EditableText settingKey="about_body" multiline className="block whitespace-pre-line" />
              ) : (
                paragraphs.map((p, i) => <p key={i}>{p}</p>)
              )}
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/shop" className="btn btn-primary">
                {t("hero.shopCta")}
              </Link>
              <Link href="/locations" className="btn btn-outline">
                {t("home.visitLocations")}
              </Link>
            </div>
          </Reveal>

          <Reveal delay={0.1} className="lg:col-span-5">
            <div className="card overflow-hidden p-6 md:p-8">
              <p className="eyebrow">{ar ? "معلومات المتجر" : "STORE FACTS"}</p>
              <dl className="mt-5 space-y-4 text-sm">
                <div>
                  <dt className="text-muted">{ar ? "الاسم" : "Name"}</dt>
                  <dd className="mt-0.5 text-base font-extrabold">Brand Shoes Syria · براند شوز</dd>
                </div>
                <div>
                  <dt className="text-muted">{ar ? "النشاط" : "Category"}</dt>
                  <dd className="mt-0.5 font-bold">
                    {ar ? "أحذية رجالية ونسائية ورياضية وكاجوال" : "Men's, women's, sports and casual footwear"}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted">{t("locations.address")}</dt>
                  <dd className="mt-1 space-y-2">
                    {branches.map((b) => (
                      <div key={b.id} className="flex items-start gap-2">
                        <IconCheck className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                        <span>
                          <span className="font-bold">{ar ? b.nameAr || b.nameEn : b.nameEn}</span>
                          <span className="block text-muted">
                            {ar ? b.addressAr || b.addressEn : b.addressEn}
                          </span>
                        </span>
                      </div>
                    ))}
                  </dd>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <dt className="text-muted">{t("locations.hours")}</dt>
                    <dd className="mt-0.5 font-bold">{pick(settings.opening_hours)}</dd>
                  </div>
                  <div>
                    <dt className="text-muted">{t("locations.phone")}</dt>
                    <dd className="mt-0.5 font-bold" dir="ltr">
                      {settings.phone_1?.en}
                    </dd>
                    <dd className="font-bold" dir="ltr">
                      {settings.phone_2?.en}
                    </dd>
                  </div>
                </div>
              </dl>
              <Link href="/checkout" className="btn btn-whatsapp btn-sm mt-6 w-full">
                <IconWhatsApp className="h-4 w-4" />
                {t("product.orderWhatsApp")}
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      <WhySection />

      <section id="faq" className="container-x scroll-mt-28 py-14 md:py-20">
        <p className="eyebrow">{ar ? "مساعدة" : "HELP"}</p>
        <h2 className="display mt-2 text-3xl sm:text-4xl md:text-5xl">{t("about.faqTitle")}</h2>
        <div className="mt-8 grid gap-3 lg:grid-cols-2">
          {FAQ.map((item, i) => (
            <Reveal key={i} delay={i * 0.03}>
              <details className="group card p-5 transition-colors open:border-accent/60 md:p-6">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-start text-base font-extrabold [&::-webkit-details-marker]:hidden">
                  {ar ? item.q.ar : item.q.en}
                  <IconChevronDown className="h-5 w-5 shrink-0 text-accent transition-transform duration-300 group-open:rotate-180" />
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  {ar ? item.a.ar : item.a.en}
                </p>
              </details>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="container-x pb-16 md:pb-24">
        <p className="eyebrow">{t("about.findUs")}</p>
        <h2 className="display mt-2 mb-8 text-3xl sm:text-4xl">{t("home.locationsTitle")}</h2>
        <BranchCards branches={branches} />
      </section>
    </>
  );
}
