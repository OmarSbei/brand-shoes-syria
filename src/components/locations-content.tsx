"use client";

import { useSite } from "@/components/site-provider";
import { PageHero } from "@/components/page-hero";
import { BranchCards } from "@/components/home/home-client";
import type { BranchView } from "@/lib/types";
import { IconClock, IconPhone } from "@/components/icons";
import { phoneToTel } from "@/lib/utils";

export function LocationsContent({ branches }: { branches: BranchView[] }) {
  const { lang, t, settings, pick } = useSite();
  const ar = lang === "ar";

  return (
    <>
      <PageHero
        eyebrow={{ en: "DAMASCUS, SYRIA", ar: "دمشق، سوريا" }}
        title={{ en: "Our Locations", ar: "فروعنا" }}
        subtitle={{
          en: "Visit Brand Shoes Syria at either of our two Damascus branches.",
          ar: "زيّن خطوتك من أحد فرعي براند شوز سوريا في دمشق.",
        }}
      />
      <div className="container-x pb-8">
        <BranchCards branches={branches} />
      </div>
      <div className="container-x pb-16">
        <div className="card grid gap-6 p-6 md:grid-cols-3 md:p-8">
          <div>
            <p className="eyebrow flex items-center gap-2">
              <IconClock className="h-4 w-4" />
              {t("locations.hours")}
            </p>
            <p className="mt-2 text-lg font-extrabold">{pick(settings.opening_hours)}</p>
            <p className="mt-1 text-xs text-muted">{pick(settings.opening_hours_note)}</p>
          </div>
          <div>
            <p className="eyebrow flex items-center gap-2">
              <IconPhone className="h-4 w-4" />
              {t("locations.phone")}
            </p>
            <div className="mt-2 space-y-1.5 text-sm">
              <a href={phoneToTel(settings.phone_1?.en || "")} className="block font-bold hover:text-accent" dir="ltr">
                {settings.phone_1?.en}
              </a>
              <a href={phoneToTel(settings.phone_2?.en || "")} className="block font-bold hover:text-accent" dir="ltr">
                {settings.phone_2?.en}
              </a>
            </div>
          </div>
          <div>
            <p className="eyebrow">{ar ? "تابعنا" : "FOLLOW US"}</p>
            <div className="mt-2 flex flex-col gap-1.5 text-sm">
              <a
                href={settings.instagram_url?.en || "#"}
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold hover:text-accent"
              >
                Instagram
              </a>
              <a
                href={settings.facebook_url?.en || "#"}
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold hover:text-accent"
              >
                Facebook
              </a>
              <a
                href={settings.whatsapp_channel_url?.en || "#"}
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold hover:text-accent"
              >
                {t("home.socialWhatsApp")}
              </a>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
