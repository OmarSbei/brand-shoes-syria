import type { Metadata } from "next";
import { cookies, headers } from "next/headers";
import "./globals.css";
import type { Lang } from "@/lib/i18n";
import { getBranches, getCategories, getSettings } from "@/lib/queries";
import { Providers } from "@/components/providers";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { CartDrawer } from "@/components/cart-drawer";
import { MobileCartBar } from "@/components/mobile-cart-bar";
import { siteUrl } from "@/lib/site";
import { getAdmin } from "@/lib/auth";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  icons: { icon: "/images/logo.svg", apple: "/images/logo.svg" },
  title: {
    default: "Brand Shoes Syria | براند شوز — Shoes & Sneakers in Damascus",
    template: "%s | Brand Shoes Syria",
  },
  description:
    "Brand Shoes Syria (براند شوز) — men's, women's, sports and casual shoes in Damascus. Visit our Al Rawda and Al Mohafazah branches, or order via WhatsApp.",
  keywords: [
    "Brand Shoes Syria",
    "براند شوز سوريا",
    "shoes in Damascus",
    "sneakers in Damascus",
    "أحذية دمشق",
    "أحذية رياضية دمشق",
    "أحذية رجالية دمشق",
    "أحذية نسائية دمشق",
    "محلات أحذية في دمشق",
    "footwear store Damascus",
  ],
  applicationName: "Brand Shoes Syria",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: "Brand Shoes Syria",
    locale: "ar_SY",
    alternateLocale: "en_US",
    url: "/",
    title: "Brand Shoes Syria | براند شوز",
    description:
      "Men's, women's, sports and casual footwear in Damascus. Two branches: Al Rawda and Al Mohafazah Square.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Brand Shoes Syria | براند شوز",
    description: "Men's, women's, sports and casual footwear in Damascus.",
  },
  robots: { index: true, follow: true },
};

const themeScript = `(function(){try{var t=localStorage.getItem('bss_theme');var d=t?t==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;var e=document.documentElement;if(d){e.classList.add('dark');e.style.colorScheme='dark'}else{e.style.colorScheme='light'}}catch(e){}})();`;

async function detectLang(): Promise<Lang> {
  const cookieStore = await cookies();
  const value = cookieStore.get("bss_lang")?.value;
  if (value === "ar" || value === "en") return value;
  const h = await headers();
  const accept = (h.get("accept-language") || "").toLowerCase();
  return accept.startsWith("ar") || accept.includes(",ar") ? "ar" : "en";
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [lang, settings, categories, branches, admin] = await Promise.all([
    detectLang(),
    getSettings(),
    getCategories(true),
    getBranches(true),
    getAdmin(),
  ]);

  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${siteUrl}/#organization`,
    name: "Brand Shoes Syria",
    alternateName: "براند شوز",
    url: siteUrl,
    description:
      "Footwear store in Damascus, Syria offering men's, women's, sports and casual shoes.",
    sameAs: [
      settings.instagram_url?.en,
      settings.facebook_url?.en,
      settings.whatsapp_channel_url?.en,
    ].filter(Boolean),
    contactPoint: [
      { "@type": "ContactPoint", telephone: "+963933416107", contactType: "customer service" },
      { "@type": "ContactPoint", telephone: "+963995882417", contactType: "customer service" },
    ],
  };

  return (
    <html lang={lang} dir={lang === "ar" ? "rtl" : "ltr"} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
        />
        <meta name="theme-color" content="#F7F7F5" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd).replace(/</g, "\\u003c") }}
        />
      </head>
      <body className="min-h-screen antialiased">
        <Providers initialLang={lang} settings={settings} canEdit={Boolean(admin)}>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:start-3 focus:z-[100] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-bg"
          >
            Skip to content
          </a>
          <SiteHeader />
          <main id="main" className="min-h-[60vh]">
            {children}
          </main>
          <SiteFooter categories={categories} branches={branches} />
          <CartDrawer />
          <MobileCartBar />
        </Providers>
      </body>
    </html>
  );
}
