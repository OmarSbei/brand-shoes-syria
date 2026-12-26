export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import { getBranches } from "@/lib/queries";
import { CheckoutClient } from "@/components/checkout-client";

export const metadata: Metadata = {
  title: "Checkout — Order via WhatsApp",
  description: "Review your cart and send your order request to Brand Shoes Syria through WhatsApp.",
  alternates: { canonical: "/checkout" },
  robots: { index: false, follow: true },
};

export default async function CheckoutPage() {
  const branches = await getBranches(true);
  return <CheckoutClient branches={branches} />;
}
