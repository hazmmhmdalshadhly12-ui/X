import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { ArrowLeft, ArrowRight, Sparkles, Star } from "lucide-react";
import type { Product } from "@/lib/types";
import { formatPrice } from "@/lib/utils";
import { AddToCartButton } from "./add-to-cart";

/** كرت منتج في الشبكة — مع زر إضافة للسلة للمنتجات المسعّرة */
export function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const locale = useLocale();
  const t = useTranslations("products");
  const tc = useTranslations("common");
  const isAr = locale === "ar";
  const Arrow = isAr ? ArrowLeft : ArrowRight;

  const name = isAr ? product.name_ar : product.name_en;
  const image = product.images?.[0];
  const price = formatPrice(product.price, locale);

  return (
    <article className="card-luxe group flex flex-col overflow-hidden transition-all duration-300 ease-(--ease-luxe) hover:-translate-y-1.5 hover:shadow-(--shadow-lift)">
      <Link
        href={`/products/${product.slug}`}
        className="flex flex-1 flex-col"
        aria-label={name}
      >
        <div className="relative aspect-4/3 overflow-hidden bg-sand">
          {image ? (
            <Image
              src={image.url}
              alt={isAr ? image.alt || name : name}
              fill
              priority={priority}
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover transition-transform duration-700 ease-(--ease-luxe) group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-espresso/30">
              <Star className="h-10 w-10" aria-hidden />
            </div>
          )}
          <div className="absolute start-3 top-3 flex flex-col gap-1.5">
            {product.is_offer && (
              <span className="badge-offer">
                <Sparkles className="h-3 w-3" aria-hidden />
                {product.offer_tag_ar ? (isAr ? product.offer_tag_ar : product.offer_tag_en) : t("offerBadge")}
              </span>
            )}
            {product.featured && !product.is_offer && <span className="badge-soft">{t("featuredBadge")}</span>}
          </div>
        </div>

        <div className="flex flex-1 flex-col p-5 pb-4">
          {product.category_name_ar && (
            <span className="text-[11px] font-bold tracking-wide text-bronze">
              {isAr ? product.category_name_ar : product.category_name_en}
            </span>
          )}
          <h3 className="mt-1 font-display text-lg font-bold leading-snug text-espresso group-hover:text-bronze-dark">
            {name}
          </h3>
          <span className="mt-3 flex items-center gap-1 text-xs font-bold text-espresso/60 transition-colors group-hover:text-bronze">
            {tc("details")}
            <Arrow className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" aria-hidden />
          </span>
        </div>
      </Link>

      <div className="flex items-center justify-between gap-3 border-t border-line bg-white/40 p-4">
        {price && product.price !== null ? (
          <>
            <span className="text-lg font-black text-bronze-dark">{price}</span>
            <AddToCartButton
              product={{
                slug: product.slug,
                nameAr: product.name_ar,
                nameEn: product.name_en,
                price: product.price,
                imageUrl: image?.url ?? null,
              }}
            />
          </>
        ) : (
          <span className="badge-soft w-full justify-center py-2">{t("askPrice")}</span>
        )}
      </div>
    </article>
  );
}
