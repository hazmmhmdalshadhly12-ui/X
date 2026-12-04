"use client";

// ============================================================
// عرض سلة التسوق — مراجعة الأصناف وتعديل الكميات
// ============================================================

import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { ArrowLeft, ArrowRight, Minus, Plus, ShoppingBag, Trash2, Truck } from "lucide-react";
import { useCart } from "@/lib/cart";
import { formatPrice } from "@/lib/utils";

/** هيكل تحميل مؤقت قبل قراءة السلة من التخزين المحلي */
function CartSkeleton() {
  return (
    <div className="card-luxe divide-y divide-line" aria-hidden>
      {[0, 1].map((i) => (
        <div key={i} className="flex items-center gap-4 p-5">
          <div className="h-20 w-24 animate-pulse rounded-xl bg-sand" />
          <div className="flex-1 space-y-2">
            <div className="h-4 w-2/5 animate-pulse rounded bg-sand" />
            <div className="h-3 w-1/4 animate-pulse rounded bg-sand" />
          </div>
          <div className="h-8 w-20 animate-pulse rounded bg-sand" />
        </div>
      ))}
    </div>
  );
}

export function CartView() {
  const t = useTranslations("cart");
  const tc = useTranslations("common");
  const locale = useLocale();
  const { ready, items, subtotal, setQty, removeItem } = useCart();
  const isAr = locale === "ar";
  const Arrow = isAr ? ArrowLeft : ArrowRight;

  if (!ready) return <CartSkeleton />;

  if (items.length === 0) {
    return (
      <div className="card-luxe flex flex-col items-center gap-5 p-12 text-center">
        <span className="flex h-20 w-20 items-center justify-center rounded-full bg-sand text-bronze">
          <ShoppingBag className="h-9 w-9" aria-hidden />
        </span>
        <div>
          <h2 className="font-display text-xl font-bold text-espresso">{t("emptyTitle")}</h2>
          <p className="mt-2 text-sm leading-7 text-ink/60">{t("emptyBody")}</p>
        </div>
        <Link href="/products" className="btn-bronze">
          {tc("browseProducts")}
          <Arrow className="h-4 w-4 rtl:rotate-180" aria-hidden />
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-3">
      {/* الأصناف */}
      <div className="card-luxe divide-y divide-line lg:col-span-2">
        {items.map((item) => {
          const name = isAr ? item.nameAr : item.nameEn;
          return (
            <div key={item.slug} className="flex flex-wrap items-center gap-4 p-5 sm:flex-nowrap">
              <Link
                href={`/products/${item.slug}`}
                className="relative block h-20 w-24 shrink-0 overflow-hidden rounded-xl bg-sand"
              >
                {item.imageUrl ? (
                  <Image
                    src={item.imageUrl}
                    alt={name}
                    fill
                    sizes="96px"
                    className="object-cover"
                  />
                ) : (
                  <span className="flex h-full items-center justify-center text-espresso/25">
                    <ShoppingBag className="h-6 w-6" aria-hidden />
                  </span>
                )}
              </Link>

              <div className="min-w-0 flex-1">
                <Link
                  href={`/products/${item.slug}`}
                  className="block truncate font-display text-base font-bold text-espresso hover:text-bronze"
                >
                  {name}
                </Link>
                <span className="mt-1 block text-xs font-bold text-bronze-dark">
                  {formatPrice(item.price, locale)}
                </span>
              </div>

              {/* الكمية */}
              <div className="flex items-center overflow-hidden rounded-full border border-line bg-white">
                <button
                  type="button"
                  onClick={() => setQty(item.slug, item.qty - 1)}
                  className="flex h-9 w-9 items-center justify-center text-espresso transition-colors hover:bg-sand"
                  aria-label={tc("decrease")}
                >
                  <Minus className="h-3.5 w-3.5" aria-hidden />
                </button>
                <span className="w-10 text-center text-sm font-black text-espresso" aria-live="polite">
                  {item.qty}
                </span>
                <button
                  type="button"
                  onClick={() => setQty(item.slug, item.qty + 1)}
                  className="flex h-9 w-9 items-center justify-center text-espresso transition-colors hover:bg-sand"
                  aria-label={tc("increase")}
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden />
                </button>
              </div>

              {/* إجمالي السطر */}
              <span className="w-24 text-end text-sm font-black text-espresso">
                {formatPrice(item.price * item.qty, locale)}
              </span>

              <button
                type="button"
                onClick={() => removeItem(item.slug)}
                className="flex h-9 w-9 items-center justify-center rounded-full text-ink/40 transition-colors hover:bg-red-50 hover:text-red-600"
                aria-label={`${tc("remove")} — ${name}`}
              >
                <Trash2 className="h-4 w-4" aria-hidden />
              </button>
            </div>
          );
        })}
      </div>

      {/* الملخص */}
      <aside className="lg:col-span-1">
        <div className="card-luxe sticky top-24 space-y-5 p-6">
          <h2 className="font-display text-lg font-bold text-espresso">{t("summaryTitle")}</h2>

          <div className="flex items-center justify-between border-b border-line pb-4">
            <span className="text-sm font-bold text-ink/60">{t("subtotal")}</span>
            <span className="text-xl font-black text-bronze-dark">
              {formatPrice(subtotal, locale)}
            </span>
          </div>

          <p className="flex items-start gap-2.5 rounded-xl bg-sand/60 p-3.5 text-xs leading-6 text-ink/70">
            <Truck className="mt-0.5 h-4 w-4 shrink-0 text-bronze" aria-hidden />
            {t("deliveryNote")}
          </p>

          <Link href="/checkout" className="btn-bronze w-full justify-center">
            {t("checkout")}
            <Arrow className="h-4 w-4 rtl:rotate-180" aria-hidden />
          </Link>
          <Link href="/products" className="btn-outline w-full justify-center">
            {t("continueShopping")}
          </Link>
        </div>
      </aside>
    </div>
  );
}
