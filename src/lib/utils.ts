export function cn(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

export function slugify(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/['"’]/g, "")
    .replace(/[^a-z0-9\u0600-\u06FF]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function formatPrice(value: number, currency: string, lang: "en" | "ar") {
  const num = new Intl.NumberFormat(lang === "ar" ? "en-US" : "en-US", {
    maximumFractionDigits: 0,
  }).format(value);
  if (lang === "ar") {
    const label = currency === "SYP" ? "ل.س" : currency === "USD" ? "$" : currency;
    return `${num} ${label}`;
  }
  return `${num} ${currency}`;
}

export function discountPercent(price: number, previous?: number | null) {
  if (!previous || previous <= price) return null;
  return Math.round(((previous - price) / previous) * 100);
}

/** Converts a local Syrian number (09xxxxxxxx) to international format (+9639xxxxxxxx). */
export function toInternationalPhone(local: string) {
  const digits = local.replace(/[^\d+]/g, "");
  if (digits.startsWith("+")) return digits;
  if (digits.startsWith("963")) return `+${digits}`;
  if (digits.startsWith("0")) return `+963${digits.slice(1)}`;
  return `+963${digits}`;
}

export function whatsappLink(phone: string, message: string) {
  const intl = toInternationalPhone(phone).replace("+", "");
  return `https://wa.me/${intl}?text=${encodeURIComponent(message)}`;
}

export function safeJsonHead<T>(value: T) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

export function phoneToTel(phone: string) {
  return `tel:${toInternationalPhone(phone)}`;
}

export function mapsEmbedSrc(mapsUrl: string): string | null {
  // Only build an embed when we can extract coordinates or a place query.
  const m = mapsUrl.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
  if (m) return `https://www.google.com/maps?q=${m[1]},${m[2]}&output=embed`;
  const q = mapsUrl.match(/[?&]q=([^&]+)/);
  if (q) return `https://www.google.com/maps?q=${encodeURIComponent(decodeURIComponent(q[1]))}&output=embed`;
  return null;
}
