"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useSite } from "@/components/site-provider";
import { ImageSlot } from "@/components/image-slot";
import { Reveal } from "@/components/reveal";
import { ProductCard } from "@/components/product-card";
import { useEditor } from "@/components/editor/editor-provider";
import { BranchEditButton, CategoryEditButton, EditableText } from "@/components/editor/editor-controls";
import type { BranchView, CategoryView, ProductView } from "@/lib/types";
import { cn, mapsEmbedSrc, phoneToTel } from "@/lib/utils";
import {
  IconArrowRight,
  IconArrowUpRight,
  IconClock,
  IconFacebook,
  IconInstagram,
  IconMapPin,
  IconPhone,
  IconSparkle,
  IconStore,
  IconWhatsApp,
} from "@/components/icons";

/* ---------------------------------- shared ---------------------------------- */

export function L(en: string | null | undefined, arText: string | null | undefined, ar: boolean) {
  return ar ? arText || en || "" : en || arText || "";
}

export function SectionHeader({
  eyebrow,
  title,
  subtitle,
  action,
  center = false,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  action?: { href: string; label: string };
  center?: boolean;
}) {
  return (
    <div
      className={cn(
        "mb-8 flex flex-col gap-4 md:mb-12 md:flex-row md:items-end md:justify-between",
        center && "text-center md:flex-col md:items-center",
      )}
    >
      <div className={cn("max-w-2xl", center && "mx-auto")}>
        {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
        <h2 className="display mt-2 text-3xl sm:text-4xl md:text-5xl">{title}</h2>
        {subtitle ? <p className="mt-3 text-sm leading-relaxed text-muted md:text-base">{subtitle}</p> : null}
      </div>
      {action ? (
        <Link
          href={action.href}
          className="group inline-flex shrink-0 items-center gap-2 text-sm font-bold text-ink transition-colors hover:text-accent"
        >
          {action.label}
          <IconArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
        </Link>
      ) : null}
    </div>
  );
}

export function ProductGrid({
  products,
  priorityCount = 0,
}: {
  products: ProductView[];
  priorityCount?: number;
}) {
  const { t } = useSite();
  if (!products.length) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 rounded-3xl border border-dashed border-line bg-surface/60 px-6 py-16 text-center">
        <IconSparkle className="h-7 w-7 text-accent" />
        <p className="text-base font-bold">{t("common.emptyProducts")}</p>
        <p className="text-sm text-muted">{t("common.emptyProductsHint")}</p>
      </div>
    );
  }
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-9 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
      {products.map((p, i) => (
        <ProductCard key={p.id} product={p} priority={i < priorityCount} />
      ))}
    </div>
  );
}

/* ----------------------------------- hero ----------------------------------- */

export function HomeHero() {
  const { lang, t, pick, settings } = useSite();
  const editor = useEditor();
  const ar = lang === "ar";
  const title = pick(settings.hero_title);
  const subtitle = pick(settings.hero_subtitle);
  const image = settings.hero_image?.en?.trim() || settings.hero_image?.ar?.trim() || "";

  const words = title.split(" ");

  return (
    <section className="relative overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 end-[-10%] h-[520px] w-[520px] rounded-full opacity-60 blur-3xl"
        style={{ background: "radial-gradient(circle, color-mix(in srgb, var(--accent) 30%, transparent), transparent 65%)" }}
      />
      <div className="container-x relative grid items-center gap-10 py-8 lg:grid-cols-12 lg:gap-8 lg:py-14">
        <div className="lg:col-span-7">
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="eyebrow flex items-center gap-2"
          >
            <span className="h-px w-8 bg-accent" aria-hidden />
            {t("home.heroEyebrow")}
          </motion.p>

          <h1 className="display mt-5 text-[clamp(2.7rem,7.2vw,5.9rem)]">
            {editor.active ? (
              <EditableText settingKey="hero_title" />
            ) : (
              <>
                {words.map((word, i) => (
                  <motion.span
                    key={`${word}-${i}`}
                    initial={{ opacity: 0, y: 30, filter: "blur(6px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    transition={{ duration: 0.7, delay: 0.08 * i, ease: [0.2, 0.7, 0.2, 1] }}
                    className="inline-block"
                  >
                    {word}
                    {i < words.length - 1 ? "\u00A0" : ""}
                  </motion.span>
                ))}
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.45, type: "spring", stiffness: 260, damping: 18 }}
                  className="ms-1 inline-block h-3 w-3 rounded-full bg-accent align-middle sm:h-4 sm:w-4"
                  aria-hidden
                />
              </>
            )}
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.25 }}
            className="mt-5 max-w-xl text-base leading-relaxed text-muted md:text-lg"
          >
            {editor.active ? <EditableText settingKey="hero_subtitle" multiline /> : subtitle}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.38 }}
            className="mt-8 flex flex-wrap items-center gap-3"
          >
            <Link href="/shop" className="btn btn-primary">
              {t("hero.shopCta")}
              <IconArrowRight className="h-4 w-4 rtl:rotate-180" />
            </Link>
            <Link href="/new-arrivals" className="btn btn-outline">
              {t("hero.exploreCta")}
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.55 }}
            className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-line pt-5 text-xs text-muted"
          >
            <span className="flex items-center gap-2">
              <IconMapPin className="h-4 w-4 text-accent" />
              {t("home.statBranches")}
            </span>
            <span className="flex items-center gap-2">
              <IconStore className="h-4 w-4 text-accent" />
              {t("home.statTypes")}
            </span>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, delay: 0.15, ease: [0.2, 0.7, 0.2, 1] }}
          className="relative lg:col-span-5"
        >
          <div className="relative">
            <ImageSlot
              src={image}
              alt={t("hero.imageAlt")}
              className="aspect-[4/5] w-full rounded-[2rem] border border-line"
              caption={t("product.noImage")}
              priority
              sizes="(max-width: 1024px) 100vw, 40vw"
            />
            <div className="absolute -bottom-4 start-4 end-4 flex items-center justify-between gap-3 rounded-2xl border border-line bg-surface/95 px-4 py-3 shadow-[var(--shadow)] backdrop-blur sm:start-6 sm:end-auto sm:max-w-xs">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-muted">
                  {ar ? "دمشق" : "DAMASCUS"}
                </p>
                <p className="text-sm font-extrabold leading-tight">
                  {ar ? "الروضة · ساحة المحافظة" : "Al Rawda · Al Mohafazah"}
                </p>
              </div>
              <Link
                href="/locations"
                aria-label={t("home.visitLocations")}
                className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-ink text-bg transition-colors hover:bg-accent hover:text-[#1a1408]"
              >
                <IconArrowUpRight className="h-4 w-4 rtl:-scale-x-100" />
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/* -------------------------------- categories -------------------------------- */

export function CategoryGrid({ categories }: { categories: CategoryView[] }) {
  const { lang, t } = useSite();
  const ar = lang === "ar";

  const cards = [
    ...categories.map((c) => ({
      key: c.id,
      href: `/category/${c.slug}`,
      name: L(c.nameEn, c.nameAr, ar),
      image: c.imageUrl,
      highlight: false,
      category: c as CategoryView | undefined,
    })),
    {
      key: "new-arrivals",
      href: "/new-arrivals",
      name: t("home.category.newArrivals"),
      image: "",
      highlight: true,
      category: undefined as CategoryView | undefined,
    },
  ];

  return (
    <section className="container-x py-16 md:py-24">
      <SectionHeader eyebrow={ar ? "التشكيلة" : "COLLECTIONS"} title={t("home.categoriesTitle")} subtitle={t("home.categoriesSubtitle")} />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 lg:grid-cols-5">
        {cards.map((card, i) => (
          <Reveal key={card.key} delay={i * 0.05}>
            <div className="relative h-full">
            <Link
              href={card.href}
              className="group relative block overflow-hidden rounded-2xl border border-line bg-surface"
            >
              {card.highlight && !card.image ? (
                <div className="img-slot aspect-[3/4] w-full">
                  <div
                    className="absolute inset-0 flex flex-col justify-between p-5"
                    style={{
                      background:
                        "radial-gradient(120% 90% at 85% 10%, color-mix(in srgb, var(--accent) 55%, transparent), transparent 60%), var(--ink)",
                    }}
                  >
                    <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-accent">
                      {ar ? "جديد" : "JUST IN"}
                    </span>
                    <span className="display text-2xl leading-none text-white sm:text-3xl">
                      {card.name}
                    </span>
                  </div>
                </div>
              ) : (
                <>
                  <ImageSlot
                    src={card.image}
                    alt={card.name}
                    className="aspect-[3/4] w-full"
                    imgClassName="group-hover:scale-105"
                  />
                  <div
                    aria-hidden
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent"
                  />
                  <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-2">
                    <span className="display text-xl leading-none text-white sm:text-2xl">{card.name}</span>
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/15 text-white backdrop-blur transition-colors group-hover:bg-accent group-hover:text-[#1a1408]">
                      <IconArrowUpRight className="h-4 w-4 rtl:-scale-x-100" />
                    </span>
                  </div>
                </>
              )}
              {card.highlight && card.image ? (
                <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
              ) : null}
            </Link>
            {card.category ? (
              <CategoryEditButton category={card.category} className="absolute end-3 top-3 z-20" />
            ) : null}
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* --------------------------------- editorial -------------------------------- */

export function EditorialSection() {
  const { lang, t, pick, settings } = useSite();
  const editor = useEditor();
  const ar = lang === "ar";
  const title = pick(settings.editorial_title);
  const subtitle = pick(settings.editorial_subtitle);
  const image = settings.editorial_image?.en?.trim() || settings.editorial_image?.ar?.trim() || "";
  const link = (ar ? settings.editorial_link?.ar : settings.editorial_link?.en) || "/shop";

  return (
    <section className="relative isolate overflow-hidden bg-ink text-white">
      {image ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={image}
            alt={title}
            loading="lazy"
            decoding="async"
            className="absolute inset-0 -z-10 h-full w-full object-cover opacity-55"
          />
          <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-black/80 via-black/45 to-black/20 rtl:bg-gradient-to-l" />
        </>
      ) : (
        <div
          aria-hidden
          className="absolute inset-0 -z-10"
          style={{
            background:
              "radial-gradient(70% 120% at 85% 20%, color-mix(in srgb, var(--accent) 42%, transparent), transparent 60%), radial-gradient(60% 80% at 10% 100%, rgb(255 255 255 / 0.07), transparent 70%)",
          }}
        />
      )}
      <div className="container-x relative flex min-h-[380px] flex-col justify-center py-16 md:min-h-[460px] md:py-24">
        <Reveal className="max-w-3xl">
          <p className="eyebrow text-accent">{ar ? "براند شوز سوريا" : "BRAND SHOES SYRIA"}</p>
          <h2 className="display mt-4 text-white" style={{ fontSize: "clamp(2.2rem, 6vw, 4.8rem)" }}>
            {editor.active ? <EditableText settingKey="editorial_title" /> : title}
          </h2>
          {editor.active ? (
            <p className="mt-5 max-w-xl text-sm leading-relaxed text-white/75 md:text-base">
              <EditableText settingKey="editorial_subtitle" multiline />
            </p>
          ) : subtitle ? (
            <p className="mt-5 max-w-xl text-sm leading-relaxed text-white/75 md:text-base">{subtitle}</p>
          ) : null}
          <Link href={link} className="btn btn-accent mt-8">
            {t("home.editorialCta")}
            <IconArrowRight className="h-4 w-4 rtl:rotate-180" />
          </Link>
        </Reveal>
      </div>
      <div aria-hidden className="absolute bottom-0 start-0 h-1 w-full bg-gradient-to-r from-accent via-accent/20 to-transparent" />
    </section>
  );
}

/* ----------------------------------- why ------------------------------------ */

export function WhySection() {
  const { t } = useSite();
  const items = [
    { n: "01", title: t("home.why1.title"), text: t("home.why1.text"), icon: IconSparkle },
    { n: "02", title: t("home.why2.title"), text: t("home.why2.text"), icon: IconMapPin },
    { n: "03", title: t("home.why3.title"), text: t("home.why3.text"), icon: IconWhatsApp },
    { n: "04", title: t("home.why4.title"), text: t("home.why4.text"), icon: IconStore },
  ];
  return (
    <section className="container-x py-16 md:py-24">
      <SectionHeader eyebrow="BRAND SHOES SYRIA" title={t("home.whyTitle")} subtitle={t("home.whySubtitle")} center />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item, i) => (
          <Reveal key={item.n} delay={i * 0.06}>
            <div className="group card relative h-full overflow-hidden p-6 transition-colors duration-300 hover:border-accent/70">
              <div className="flex items-start justify-between">
                <span className="grid h-11 w-11 place-items-center rounded-full bg-ink text-bg transition-colors duration-300 group-hover:bg-accent group-hover:text-[#1a1408]">
                  <item.icon className="h-5 w-5" />
                </span>
                <span className="display text-3xl text-line transition-colors group-hover:text-accent/60">{item.n}</span>
              </div>
              <h3 className="mt-5 text-lg font-extrabold leading-snug">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{item.text}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* --------------------------------- locations -------------------------------- */

export function BranchCards({ branches }: { branches: BranchView[] }) {
  const { lang, t } = useSite();
  const editor = useEditor();
  const ar = lang === "ar";
  if (!branches.length) return null;
  return (
    <div className="grid gap-5 md:grid-cols-2">
      {branches.map((b, i) => {
        const embed = mapsEmbedSrc(b.mapsUrl);
        return (
          <Reveal key={b.id} delay={i * 0.08}>
            <article className="card relative flex h-full flex-col overflow-hidden">
              {editor.active ? <BranchEditButton branch={b} className="absolute end-4 top-4 z-20" /> : null}
              {embed ? (
                <iframe
                  src={embed}
                  title={L(b.nameEn, b.nameAr, ar)}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="h-56 w-full border-0 border-b border-line grayscale-[15%]"
                />
              ) : (
                <div
                  className="relative flex h-36 items-end justify-between overflow-hidden p-5"
                  style={{
                    background:
                      "radial-gradient(100% 120% at 90% 0%, color-mix(in srgb, var(--accent) 45%, transparent), transparent 65%), var(--ink)",
                  }}
                >
                  <span className="display text-3xl text-white/95 sm:text-4xl">
                    {ar ? "فرع" : "BRANCH"} {String(i + 1).padStart(2, "0")}
                  </span>
                  <IconMapPin className="h-9 w-9 text-accent" />
                </div>
              )}
              <div className="flex flex-1 flex-col p-6">
                <h3 className="text-xl font-extrabold">{L(b.nameEn, b.nameAr, ar)}</h3>
                <p className="mt-2 flex items-start gap-2 text-sm leading-relaxed text-muted">
                  <IconMapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                  {L(b.addressEn, b.addressAr, ar)}
                </p>
                <div className="mt-3 space-y-1.5 text-sm">
                  <a
                    href={phoneToTel(b.phone)}
                    className="inline-flex items-center gap-2 text-ink transition-colors hover:text-accent"
                  >
                    <IconPhone className="h-4 w-4 text-accent" />
                    <span dir="ltr">{b.phone}</span>
                  </a>
                  <p className="flex items-start gap-2 text-muted">
                    <IconClock className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                    <span>{L(b.hoursEn, b.hoursAr, ar)}</span>
                  </p>
                </div>
                <div className="mt-5 flex flex-wrap gap-2 pt-2">
                  {b.mapsUrl ? (
                    <a href={b.mapsUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm">
                      <IconMapPin className="h-4 w-4" />
                      {t("locations.directions")}
                    </a>
                  ) : null}
                  <a href={phoneToTel(b.phone)} className="btn btn-outline btn-sm">
                    <IconPhone className="h-4 w-4" />
                    {t("locations.call")}
                  </a>
                </div>
              </div>
            </article>
          </Reveal>
        );
      })}
    </div>
  );
}

export function LocationsPreview({ branches }: { branches: BranchView[] }) {
  const { t, pick, settings } = useSite();
  return (
    <section className="container-x py-16 md:py-24">
      <SectionHeader
        eyebrow={t("nav.locations")}
        title={t("home.locationsTitle")}
        subtitle={t("home.locationsSubtitle")}
        action={{ href: "/locations", label: t("home.visitLocations") }}
      />
      <BranchCards branches={branches} />
      <p className="mt-4 flex items-center gap-2 text-xs text-muted">
        <IconClock className="h-3.5 w-3.5" />
        {pick(settings.opening_hours_note)}
      </p>
    </section>
  );
}

/* ---------------------------------- social ---------------------------------- */

export function SocialSection() {
  const { t, settings } = useSite();
  const links = [
    { href: settings.instagram_url?.en, label: t("home.socialInstagram"), icon: IconInstagram },
    { href: settings.facebook_url?.en, label: t("home.socialFacebook"), icon: IconFacebook },
    { href: settings.whatsapp_channel_url?.en, label: t("home.socialWhatsApp"), icon: IconWhatsApp },
  ].filter((l) => l.href);
  return (
    <section className="container-x pb-4 pt-4 md:pb-8">
      <div className="relative overflow-hidden rounded-[2rem] border border-line bg-surface px-6 py-12 text-center md:px-12 md:py-16">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-24 start-1/2 h-64 w-64 -translate-x-1/2 rounded-full opacity-50 blur-3xl"
          style={{ background: "radial-gradient(circle, color-mix(in srgb, var(--accent) 45%, transparent), transparent 65%)" }}
        />
        <div className="relative">
          <p className="eyebrow">{t("nav.contact")}</p>
          <h2 className="display mx-auto mt-3 max-w-2xl text-3xl sm:text-4xl md:text-5xl">{t("home.socialTitle")}</h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-muted md:text-base">{t("home.socialSubtitle")}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {links.map((l) => (
              <a
                key={l.label}
                href={l.href}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-outline"
              >
                <l.icon className="h-4 w-4" />
                {l.label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
