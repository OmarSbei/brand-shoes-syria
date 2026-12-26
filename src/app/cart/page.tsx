export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import { CartPageClient } from "@/components/cart-page-client";

export const metadata: Metadata = {
  title: "Shopping Cart",
  description: "Review your shopping cart at Brand Shoes Syria before sending your order request via WhatsApp.",
  alternates: { canonical: "/cart" },
  robots: { index: false, follow: true },
};

export default function CartPage() {
  return <CartPageClient />;
}
