"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { ShoppingBag } from "lucide-react";
import { useCart } from "@/lib/cart";

/** أيقونة سلة التسوق لشريط التنقل مع عدّاد القطع */
export function CartButton() {
  const t = useTranslations("nav");
  const { count, ready } = useCart();

  return (
    <Link
      href="/cart"
      className="relative flex h-10 items-center gap-1.5 rounded-full border border-line bg-white px-3 text-xs font-bold text-espresso transition-colors hover:border-bronze hover:text-bronze"
      aria-label={`${t("cart")} (${count})`}
    >
      <span className="relative">
        <ShoppingBag className="h-4.5 w-4.5" aria-hidden />
        {ready && count > 0 && (
          <span className="absolute -end-2 -top-2 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-bronze px-1 text-[10px] font-black leading-none text-white">
            {count > 99 ? "99+" : count}
          </span>
        )}
      </span>
      <span className="hidden sm:inline">{t("cart")}</span>
    </Link>
  );
}
