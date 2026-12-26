import type { Lang } from "@/lib/i18n";
import { formatPrice, whatsappLink } from "@/lib/utils";

export type OrderLine = {
  nameEn: string;
  nameAr: string;
  size: string;
  colorEn: string;
  colorAr: string;
  quantity: number;
  price: number;
  currency: string;
};

export type OrderDetails = {
  customerName: string;
  phone: string;
  branchNameEn: string;
  branchNameAr: string;
  items: OrderLine[];
  subtotal: number;
  currency: string;
  notes: string;
};

export function buildWhatsAppMessage(lang: Lang, order: OrderDetails): string {
  const ar = lang === "ar";
  const L = (en: string, arText: string) => (ar ? arText : en);
  const lines: string[] = [];

  lines.push(ar ? "براند شوز سوريا — طلب جديد" : "Brand Shoes Syria — New Order");
  lines.push("");
  lines.push(`${L("Customer", "الاسم")}: ${order.customerName}`);
  lines.push(`${L("Phone", "الهاتف")}: ${order.phone}`);
  lines.push(
    `${L("Selected Branch", "الفرع المختار")}: ${ar ? order.branchNameAr : order.branchNameEn}`,
  );
  lines.push("");
  lines.push(`${L("Products", "المنتجات")}:`);
  const none = L("Not specified", "غير محدد");

  order.items.forEach((item, i) => {
    lines.push(`${i + 1}. ${ar ? item.nameAr : item.nameEn}`);
    lines.push(`   ${L("Size", "المقاس")}: ${item.size || none}`);
    lines.push(`   ${L("Color", "اللون")}: ${(ar ? item.colorAr : item.colorEn) || none}`);
    lines.push(`   ${L("Quantity", "الكمية")}: ${item.quantity}`);
    lines.push(`   ${L("Price", "السعر")}: ${formatPrice(item.price * item.quantity, item.currency, lang)}`);
  });

  lines.push("");
  lines.push(`${L("Subtotal", "المجموع")}: ${formatPrice(order.subtotal, order.currency, lang)}`);
  lines.push("");
  lines.push(`${L("Additional Notes", "ملاحظات إضافية")}: ${order.notes.trim() || L("None", "لا يوجد")}`);
  lines.push("");
  lines.push(
    L(
      "Note: This is an order request. The order is confirmed only after the store replies.",
      "ملاحظة: هذا طلب مبدئي، ويُعتبر الطلب مؤكداً فقط بعد رد المتجر.",
    ),
  );
  return lines.join("\n");
}

export function buildOrderWhatsAppLink(phone: string, lang: Lang, order: OrderDetails) {
  return whatsappLink(phone, buildWhatsAppMessage(lang, order));
}
