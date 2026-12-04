"use client";

// ============================================================
// أزرار الشراء — تُستخدم في كروت المنتجات وصفحة تفاصيل المنتج
// ============================================================

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import { Check, Minus, Plus, ShoppingCart } from "lucide-react";
import { useCart } from "@/lib/cart";
import { cn } from "@/lib/utils";

type ProductInfo = {
  slug: string;
  nameAr: string;
  nameEn: string;
  price: number;
  imageUrl: string | null;
};

/** زر مدمج لإضافة منتج مسعّر إلى السلة (لكروت المنتجات والعروض) */
export function AddToCartButton({
  product,
  size = "sm",
}: {
  product: ProductInfo;
  size?: "sm" | "md";
}) {
  const t = useTranslations("common");
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);

  const onClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addItem({
      slug: product.slug,
      nameAr: product.nameAr,
      nameEn: product.nameEn,
      price: product.price,
      imageUrl: product.imageUrl,
    });
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1600);
  };

  return (
    <button
      type="button"
      onClick={onClick}
      aria-live="polite"
      className={cn(
        "btn btn-outline inline-flex items-center justify-center gap-1.5 font-bold",
        size === "sm" ? "px-3.5 py-2 text-xs" : "px-5 py-2.5 text-sm",
        added && "border-green-600 text-green-700 hover:border-green-600"
      )}
    >
      {added ? (
        <>
          <Check className="h-3.5 w-3.5" aria-hidden />
          {t("addedToCart")}
        </>
      ) : (
        <>
          <ShoppingCart className="h-3.5 w-3.5" aria-hidden />
          {t("addToCart")}
        </>
      )}
    </button>
  );
}

/** لوحة الشراء في صفحة المنتج: اختيار الكمية + إضافة للسلة / شراء فوري */
export function ProductPurchasePanel({ product }: { product: ProductInfo }) {
  const t = useTranslations("product");
  const tc = useTranslations("common");
  const { addItem } = useCart();
  const router = useRouter();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  const item = () => ({
    slug: product.slug,
    nameAr: product.nameAr,
    nameEn: product.nameEn,
    price: product.price,
    imageUrl: product.imageUrl,
  });

  const onAdd = () => {
    addItem(item(), qty);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 2200);
  };

  const onBuyNow = () => {
    addItem(item(), qty);
    router.push("/checkout");
  };

  return (
    <div className="mt-8 space-y-4">
      {/* اختيار الكمية */}
      <div className="flex flex-wrap items-center gap-4">
        <span className="text-xs font-bold text-ink/50">{t("quantity")}</span>
        <div className="flex items-center overflow-hidden rounded-full border border-line bg-white">
          <button
            type="button"
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            className="flex h-11 w-11 items-center justify-center text-espresso transition-colors hover:bg-sand disabled:opacity-40"
            disabled={qty <= 1}
            aria-label={tc("decrease")}
          >
            <Minus className="h-4 w-4" aria-hidden />
          </button>
          <span className="w-12 text-center text-base font-black text-espresso" aria-live="polite">
            {qty}
          </span>
          <button
            type="button"
            onClick={() => setQty((q) => Math.min(99, q + 1))}
            className="flex h-11 w-11 items-center justify-center text-espresso transition-colors hover:bg-sand disabled:opacity-40"
            disabled={qty >= 99}
            aria-label={tc("increase")}
          >
            <Plus className="h-4 w-4" aria-hidden />
          </button>
        </div>
      </div>

      {/* أزرار الشراء */}
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={onBuyNow}
          className="btn-bronze px-6 py-3.5"
        >
          <ShoppingCart className="h-4 w-4" aria-hidden />
          {t("buyNow")}
        </button>
        <button
          type="button"
          onClick={onAdd}
          className="btn-outline px-6 py-3.5"
          aria-live="polite"
        >
          {added ? (
            <>
              <Check className="h-4 w-4 text-green-600" aria-hidden />
              {tc("addedToCart")}
            </>
          ) : (
            <>
              <Plus className="h-4 w-4" aria-hidden />
              {tc("addToCart")}
            </>
          )}
        </button>
      </div>

      {added && (
        <p className="text-xs font-bold text-green-700">
          {tc("addedToCart")} —{" "}
          <Link href="/cart" className="underline underline-offset-4 hover:text-green-800">
            {tc("viewCart")}
          </Link>
        </p>
      )}
    </div>
  );
}
