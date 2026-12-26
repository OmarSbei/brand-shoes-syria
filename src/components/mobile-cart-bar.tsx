"use client";

import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useSite } from "@/components/site-provider";
import { useCart } from "@/components/cart-provider";
import { formatPrice } from "@/lib/utils";
import { IconBag } from "@/components/icons";

/** Bottom-friendly cart access on mobile. */
export function MobileCartBar() {
  const pathname = usePathname();
  const { lang, t } = useSite();
  const { count, subtotal, currency, mounted, isOpen } = useCart();

  const hidden = pathname === "/cart" || pathname === "/checkout" || pathname.startsWith("/admin");
  const show = mounted && count > 0 && !hidden && !isOpen;

  return (
    <AnimatePresence>
      {show ? (
        <motion.div
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 28 }}
          className="fixed inset-x-3 bottom-3 z-30 lg:hidden"
        >
          <Link
            href="/cart"
            className="flex items-center justify-between gap-3 rounded-2xl bg-ink px-4 py-3.5 text-bg shadow-[var(--shadow)]"
          >
            <span className="flex items-center gap-2.5 text-sm font-bold">
              <span className="relative grid h-8 w-8 place-items-center rounded-full bg-accent text-[#1a1408]">
                <IconBag className="h-4 w-4" />
                <span className="absolute -top-1 -end-1 grid h-4 min-w-4 place-items-center rounded-full bg-bg px-0.5 text-[9px] font-extrabold text-ink">
                  {count}
                </span>
              </span>
              {t("cart.viewCart")}
            </span>
            <span className="text-sm font-extrabold">{formatPrice(subtotal, currency, lang)}</span>
          </Link>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
