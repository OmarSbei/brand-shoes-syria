"use client";

import Link from "next/link";
import { useSite } from "@/components/site-provider";
import { PageHero } from "@/components/page-hero";
import type { Bi } from "@/lib/types";
import { IconPhone } from "@/components/icons";
import { phoneToTel } from "@/lib/utils";

type LegalSection = { h: Bi; body: Bi[] };

function LegalLayout({
  eyebrow,
  title,
  subtitle,
  sections,
  children,
}: {
  eyebrow: Bi;
  title: Bi;
  subtitle: Bi;
  sections: LegalSection[];
  children?: React.ReactNode;
}) {
  const { lang, t, settings } = useSite();
  const ar = lang === "ar";
  const b = (v: Bi) => (ar ? v.ar || v.en : v.en || v.ar);

  return (
    <>
      <PageHero eyebrow={eyebrow} title={title} subtitle={subtitle} />
      <article className="container-x max-w-3xl pb-14">
        <div className="space-y-9">
          {sections.map((s, i) => (
            <section key={i} className="border-t border-line pt-7 first:border-t-0 first:pt-0">
              <h2 className="text-lg font-extrabold md:text-xl">{b(s.h)}</h2>
              <div className="mt-3 space-y-3 text-sm leading-relaxed text-muted md:text-[15px]">
                {s.body.map((p, j) => (
                  <p key={j}>{b(p)}</p>
                ))}
              </div>
            </section>
          ))}
        </div>
        {children}
        <div className="card mt-12 p-6">
          <h2 className="text-base font-extrabold">{t("legal.contactTitle")}</h2>
          <p className="mt-2 text-sm text-muted">{t("legal.contactText")}</p>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            <li className="rounded-xl border border-line p-4">
              <p className="font-bold">{ar ? "فرع الروضة" : "Al Rawda Branch"}</p>
              <a
                href={phoneToTel(settings.phone_1?.en || "")}
                className="mt-1 inline-flex items-center gap-2 text-sm text-muted hover:text-accent"
              >
                <IconPhone className="h-4 w-4 text-accent" />
                <span dir="ltr">{settings.phone_1?.en}</span>
              </a>
            </li>
            <li className="rounded-xl border border-line p-4">
              <p className="font-bold">{ar ? "فرع المحافظة" : "Al Mohafazah Branch"}</p>
              <a
                href={phoneToTel(settings.phone_2?.en || "")}
                className="mt-1 inline-flex items-center gap-2 text-sm text-muted hover:text-accent"
              >
                <IconPhone className="h-4 w-4 text-accent" />
                <span dir="ltr">{settings.phone_2?.en}</span>
              </a>
            </li>
          </ul>
          <Link
            href="/locations"
            className="mt-5 inline-flex text-sm font-bold text-ink underline-offset-4 hover:text-accent hover:underline"
          >
            {t("home.visitLocations")}
          </Link>
        </div>
      </article>
    </>
  );
}

/* --------------------------------- privacy ---------------------------------- */

const PRIVACY: LegalSection[] = [
  {
    h: { en: "1. Overview", ar: "1. نظرة عامة" },
    body: [
      {
        en: "This Privacy Policy explains how Brand Shoes Syria (براند شوز) handles information when you use this website. By using the website, you agree to the practices described here.",
        ar: "توضح سياسة الخصوصية هذه كيفية تعامل براند شوز سوريا مع المعلومات عند استخدامك لهذا الموقع. باستخدامك للموقع، فإنك توافق على الممارسات الموضحة هنا.",
      },
    ],
  },
  {
    h: { en: "2. Information you give us", ar: "2. المعلومات التي تقدمها لنا" },
    body: [
      {
        en: "When you prepare an order request through the checkout page, you enter your name, phone number, selected branch and optional notes. You provide this information voluntarily. This website does not create customer accounts and does not collect payment card details.",
        ar: "عند تحضير طلب عبر صفحة إتمام الطلب، تُدخل اسمك ورقم هاتفك والفرع المختار وأي ملاحظات إضافية. تقدم هذه المعلومات طوعاً. لا ينشئ هذا الموقع حسابات للعملاء ولا يجمع بيانات بطاقات الدفع.",
      },
    ],
  },
  {
    h: { en: "3. Shopping cart information", ar: "3. معلومات سلة التسوق" },
    body: [
      {
        en: "Your shopping cart (products, sizes, colors and quantities) is stored only in your own browser using local storage. It is not sent to us until you submit an order request.",
        ar: "تُخزَّن سلة التسوق (المنتجات والمقاسات والألوان والكميات) في متصفحك فقط باستخدام التخزين المحلي. ولا تُرسل إلينا إلا عند إرسالك طلباً.",
      },
    ],
  },
  {
    h: { en: "4. How we use information", ar: "4. كيف نستخدم المعلومات" },
    body: [
      {
        en: "We use the information you provide to prepare and review your order request, to contact you about it, and to answer your questions. We do not sell your information and we do not use it for advertising.",
        ar: "نستخدم المعلومات التي تقدمها لتحضير طلبك ومراجعته، وللتواصل معك بشأنه، وللإجابة عن استفساراتك. لا نبيع معلوماتك ولا نستخدمها للإعلانات.",
      },
    ],
  },
  {
    h: { en: "5. How information is stored", ar: "5. كيف تُخزَّن المعلومات" },
    body: [
      {
        en: "When you submit an order request, a copy of the request (name, phone number, branch, products and notes) is saved on our website server so the store team can manage and follow up on it. Access to the administration area is restricted to authorised store staff with a protected account.",
        ar: "عند إرسال طلب، تُحفظ نسخة من الطلب (الاسم، رقم الهاتف، الفرع، المنتجات، الملاحظات) على خادم الموقع ليتمكن فريق المتجر من إدارته ومتابعته. الوصول إلى لوحة الإدارة مقصور على موظفي المتجر المصرح لهم عبر حساب محمي.",
      },
    ],
  },
  {
    h: { en: "6. Cookies and local storage", ar: "6. ملفات تعريف الارتباط والتخزين المحلي" },
    body: [
      {
        en: "This website uses browser storage (cookies and local storage) only to remember your chosen language, your light or dark theme preference, and your shopping cart. We do not use advertising cookies or third-party tracking tools.",
        ar: "يستخدم هذا الموقع تخزين المتصفح (ملفات تعريف الارتباط والتخزين المحلي) فقط لتذكّر اللغة التي اخترتها، وتفضيل المظهر الفاتح أو الداكن، وسلة التسوق. لا نستخدم ملفات تعريف ارتباط إعلانية ولا أدوات تتبع تابعة لجهات أخرى.",
      },
    ],
  },
  {
    h: { en: "7. WhatsApp and third-party links", ar: "7. واتساب والروابط الخارجية" },
    body: [
      {
        en: "Order requests are sent through WhatsApp. When you send a message, your use of WhatsApp is governed by WhatsApp's own privacy policy. Our website also links to Instagram, Facebook, Google Maps and our WhatsApp Channel. We are not responsible for the privacy practices of these services.",
        ar: "تُرسَل طلبات الشراء عبر واتساب. عند إرسال رسالة، يخضع استخدامك لواتساب لسياسة الخصوصية الخاصة به. يحتوي موقعنا أيضاً على روابط لإنستغرام وفيسبوك وخرائط جوجل وقناة واتساب. لسنا مسؤولين عن ممارسات الخصوصية لهذه الخدمات.",
      },
    ],
  },
  {
    h: { en: "8. Data protection", ar: "8. حماية البيانات" },
    body: [
      {
        en: "We take reasonable technical and organisational measures to protect the information saved on our server, including encrypted connections and restricted access. No method of transmission or storage over the internet is completely secure.",
        ar: "نتخذ إجراءات تقنية وتنظيمية معقولة لحماية المعلومات المحفوظة على خادمنا، بما في ذلك الاتصالات المشفرة والوصول المقيّد. لا توجد وسيلة نقل أو تخزين عبر الإنترنت آمنة بشكل كامل.",
      },
    ],
  },
  {
    h: { en: "9. Your privacy rights", ar: "9. حقوقك المتعلقة بالخصوصية" },
    body: [
      {
        en: "You can ask us what order request information we hold about you, request a correction, or ask us to delete it. To make a request, contact either branch using the phone numbers below.",
        ar: "يمكنك أن تسألنا عن معلومات طلباتك المحفوظة لدينا، أو تطلب تصحيحها، أو تطلب حذفها. لتقديم طلب، تواصل مع أي من الفرعين عبر أرقام الهاتف أدناه.",
      },
    ],
  },
  {
    h: { en: "10. Changes to this policy", ar: "10. تغييرات على هذه السياسة" },
    body: [
      {
        en: "We may update this Privacy Policy from time to time. The updated version will be published on this page.",
        ar: "قد نحدّث سياسة الخصوصية هذه من وقت لآخر. تُنشر النسخة المحدّثة على هذه الصفحة.",
      },
    ],
  },
];

export function PrivacyContent() {
  return (
    <LegalLayout
      eyebrow={{ en: "LEGAL", ar: "قانوني" }}
      title={{ en: "Privacy Policy", ar: "سياسة الخصوصية" }}
      subtitle={{
        en: "How Brand Shoes Syria handles your information when you use this website.",
        ar: "كيف يتعامل براند شوز سوريا مع معلوماتك عند استخدامك لهذا الموقع.",
      }}
      sections={PRIVACY}
    />
  );
}

/* ---------------------------------- terms ----------------------------------- */

const TERMS: LegalSection[] = [
  {
    h: { en: "1. Using this website", ar: "1. استخدام هذا الموقع" },
    body: [
      {
        en: "By browsing or using this website, you agree to these Terms of Use. If you do not agree, please do not use the website.",
        ar: "بتصفحك أو استخدامك لهذا الموقع، فإنك توافق على شروط الاستخدام هذه. إذا لم توافق، يُرجى عدم استخدام الموقع.",
      },
    ],
  },
  {
    h: { en: "2. Product information", ar: "2. معلومات المنتجات" },
    body: [
      {
        en: "We aim to describe our products accurately. Colors, materials and details may appear slightly different on different screens. If something is not clear, contact the store before ordering.",
        ar: "نسعى إلى وصف منتجاتنا بدقة. قد تظهر الألوان والخامات والتفاصيل بشكل مختلف قليلاً بين الشاشات. إذا كان هناك أمر غير واضح، تواصل مع المتجر قبل الطلب.",
      },
    ],
  },
  {
    h: { en: "3. Product availability", ar: "3. توفر المنتجات" },
    body: [
      {
        en: "Products shown on the website are subject to availability at the branch. Displaying a product does not guarantee it is still in stock. Availability is confirmed by the store when it reviews your order request.",
        ar: "المنتجات المعروضة على الموقع تخضع لتوفرها في الفرع. عرض المنتج لا يضمن توفره. يؤكد المتجر التوفر عند مراجعته لطلبك.",
      },
    ],
  },
  {
    h: { en: "4. Prices", ar: "4. الأسعار" },
    body: [
      {
        en: "Prices are displayed in Syrian Pounds (SYP). Prices and offers may change without notice. The price shown when the store confirms your order request is the price that applies.",
        ar: "تُعرض الأسعار بالليرة السورية. قد تتغير الأسعار والعروض دون إشعار مسبق. السعر المعروض عند تأكيد المتجر لطلبك هو السعر المعتمد.",
      },
    ],
  },
  {
    h: { en: "5. Product images", ar: "5. صور المنتجات" },
    body: [
      {
        en: "Product images are for illustration. Photography lighting and screen settings may affect how colors look. Where a photo is not yet published for a product, a placeholder is shown until the store adds the real product photo.",
        ar: "صور المنتجات لأغراض العرض. قد تؤثر الإضاءة وإعدادات الشاشة على شكل الألوان. وإذا لم تُنشر صورة للمنتج بعد، تُعرض مساحة بديلة حتى يضيف المتجر صورة المنتج الحقيقية.",
      },
    ],
  },
  {
    h: { en: "6. Ordering procedure", ar: "6. إجراءات الطلب" },
    body: [
      {
        en: "Choose your products, sizes and colors, and add them to the cart. At checkout, enter your name and phone number and choose your preferred branch. The website then prepares a WhatsApp message with your order details.",
        ar: "اختر منتجاتك ومقاساتها وألوانها، وأضفها إلى السلة. في صفحة إتمام الطلب، أدخل اسمك ورقم هاتفك واختر الفرع. ثم يُحضّر الموقع رسالة واتساب تحتوي تفاصيل طلبك.",
      },
    ],
  },
  {
    h: { en: "7. WhatsApp order confirmation", ar: "7. تأكيد الطلب عبر واتساب" },
    body: [
      {
        en: "Sending the WhatsApp message does not automatically confirm your order. Your message is an order request. The order becomes confirmed only when the store replies and confirms availability, price and pickup details. This website does not process online payments.",
        ar: "إرسال رسالة واتساب لا يعني تأكيد الطلب تلقائياً. رسالتك هي طلب مبدئي. لا يُعتبر الطلب مؤكداً إلا عندما يرد المتجر ويؤكد التوفر والسعر وتفاصيل الاستلام. لا يعالج هذا الموقع أي مدفوعات إلكترونية.",
      },
    ],
  },
  {
    h: { en: "8. Customer responsibilities", ar: "8. مسؤوليات العميل" },
    body: [
      {
        en: "You are responsible for entering a correct name and phone number, choosing the correct size and color, and providing accurate details. You are also responsible for keeping your WhatsApp available so the store can reach you.",
        ar: "أنت مسؤول عن إدخال اسم ورقم هاتف صحيحين، واختيار المقاس واللون الصحيحين، وتقديم تفاصيل دقيقة. كما أنت مسؤول عن إبقاء واتساب متاحاً ليتمكن المتجر من التواصل معك.",
      },
    ],
  },
  {
    h: { en: "9. Intellectual property", ar: "9. الملكية الفكرية" },
    body: [
      {
        en: "The design, text and layout of this website belong to Brand Shoes Syria. Third-party brand names or logos shown on products remain the property of their respective owners.",
        ar: "يعود تصميم هذا الموقع ونصوصه وتنسيقه إلى براند شوز سوريا. تبقى أسماء أو شعارات العلامات التجارية الأخرى الظاهرة على المنتجات ملكاً لأصحابها.",
      },
    ],
  },
  {
    h: { en: "10. Website availability", ar: "10. توفّر الموقع" },
    body: [
      {
        en: "We may update, change or temporarily interrupt parts of the website for maintenance or improvements. We do not guarantee that the website will be available at all times or free of errors.",
        ar: "قد نحدّث أجزاء من الموقع أو نغيّرها أو نوقفها مؤقتاً للصيانة أو التحسين. لا نضمن توفّر الموقع في جميع الأوقات أو خلوه من الأخطاء.",
      },
    ],
  },
  {
    h: { en: "11. Changes to these terms", ar: "11. تعديل الشروط" },
    body: [
      {
        en: "We may update these Terms of Use from time to time. The updated version will be published on this page.",
        ar: "قد نحدّث شروط الاستخدام هذه من وقت لآخر. تُنشر النسخة المحدّثة على هذه الصفحة.",
      },
    ],
  },
  {
    h: { en: "12. Contact information", ar: "12. معلومات التواصل" },
    body: [
      {
        en: "For questions about these terms, contact Brand Shoes Syria at either branch. Al Rawda Branch: 0933416107. Al Mohafazah Branch: 0995882417.",
        ar: "لأي استفسار حول هذه الشروط، تواصل مع براند شوز سوريا في أي من الفرعين. فرع الروضة: 0933416107. فرع المحافظة: 0995882417.",
      },
    ],
  },
];

export function TermsContent() {
  return (
    <LegalLayout
      eyebrow={{ en: "LEGAL", ar: "قانوني" }}
      title={{ en: "Terms of Use", ar: "شروط الاستخدام" }}
      subtitle={{
        en: "The rules for using the Brand Shoes Syria website and sending order requests.",
        ar: "قواعد استخدام موقع براند شوز سوريا وإرسال طلبات الشراء.",
      }}
      sections={TERMS}
    />
  );
}

/* --------------------------------- exchange --------------------------------- */

export function ExchangeContent() {
  const { lang, t, settings, pick } = useSite();
  const ar = lang === "ar";
  const policy = pick(settings.exchange_policy);
  const paragraphs = policy
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <LegalLayout
      eyebrow={{ en: "LEGAL", ar: "قانوني" }}
      title={{ en: "Exchange Policy", ar: "سياسة الاستبدال" }}
      subtitle={{
        en: "Please read this policy before requesting an exchange.",
        ar: "يرجى قراءة هذه السياسة قبل طلب الاستبدال.",
      }}
      sections={[]}
    >
      <div className="mb-6 rounded-2xl border border-accent/40 bg-accent/10 p-5">
        <p className="text-sm font-extrabold">
          {ar ? "لا يوجد إرجاع عادي أو استرداد نقدي." : "No ordinary returns or cash refunds."}
        </p>
        <p className="mt-1 text-sm text-muted">
          {ar
            ? "يمكن طلب الاستبدال مباشرة عبر المتجر وفق شروطه."
            : "Exchanges can be requested directly through the store, subject to its conditions."}
        </p>
      </div>
      <div className="space-y-4 text-sm leading-relaxed text-muted md:text-[15px]">
        {paragraphs.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>
      <p className="mt-6 text-xs text-muted">{t("legal.lastUpdated")}: 2026</p>
    </LegalLayout>
  );
}
