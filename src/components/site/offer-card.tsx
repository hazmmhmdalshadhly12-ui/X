import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { Check, Sparkles } from "lucide-react";
import type { Product } from "@/lib/types";
import { formatPrice } from "@/lib/utils";
import { AddToCartButton } from "./add-to-cart";

/** كرت عرض مميز (لباقات تجهيز الشقق) — يعرض المكونات والسعر */
export function OfferCard({ offer, index = 0 }: { offer: Product; index?: number }) {
  const locale = useLocale();
  const t = useTranslations("home");
  const tp = useTranslations("product");
  const tc = useTranslations("common");
  const isAr = locale === "ar";

  const name = isAr ? offer.name_ar : offer.name_en;
  const image = offer.images?.[0];
  const price = formatPrice(offer.price, locale);

  return (
    <article className="card-luxe group relative flex flex-col overflow-hidden transition-all duration-300 ease-(--ease-luxe) hover:-translate-y-2 hover:shadow-(--shadow-lift)">
      {index === 0 && (
        <div className="absolute end-5 -top-px z-10 rounded-b-xl bg-bronze px-4 py-1.5 text-xs font-black text-white shadow-md">
          {t("offersBadge")}
        </div>
      )}

      <div className="relative aspect-16/10 overflow-hidden bg-sand">
        {image && (
          <Image
            src={image.url}
            alt={isAr ? image.alt || name : name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-700 ease-(--ease-luxe) group-hover:scale-105"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-espresso/60 via-transparent to-transparent" />
        <div className="absolute bottom-4 start-5 end-5 flex items-end justify-between gap-3">
          <h3 className="font-display text-xl font-bold text-white drop-shadow">{name}</h3>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-6">
        <h4 className="mb-3 flex items-center gap-2 text-sm font-black tracking-wide text-bronze">
          <Sparkles className="h-4 w-4" aria-hidden />
          {t("offersContents")}
        </h4>
        <ul className="space-y-2">
          {offer.features.slice(0, 7).map((f, i) => (
            <li key={i} className="flex items-center gap-2.5 text-sm text-ink/80">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sand text-bronze">
                <Check className="h-3 w-3" aria-hidden />
              </span>
              {isAr ? f.ar : f.en}
            </li>
          ))}
        </ul>

        <div className="mt-6 flex items-center justify-between gap-3 border-t border-line pt-5">
          {price && (
            <div>
              <span className="block text-[11px] font-bold text-ink/50">{tp("price")}</span>
              <span className="text-2xl font-black text-bronze-dark">{price}</span>
            </div>
          )}
          {offer.price !== null ? (
            <div className="flex flex-col items-end gap-2">
              <AddToCartButton
                size="md"
                product={{
                  slug: offer.slug,
                  nameAr: offer.name_ar,
                  nameEn: offer.name_en,
                  price: offer.price,
                  imageUrl: image?.url ?? null,
                }}
              />
              <Link
                href={`/products/${offer.slug}`}
                className="text-[11px] font-bold text-espresso/55 underline underline-offset-4 transition-colors hover:text-bronze"
              >
                {tc("details")}
              </Link>
            </div>
          ) : (
            <Link href={`/order?product=${offer.slug}`} className="btn-bronze px-5 py-2.5 text-xs">
              {tc("orderNow")}
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
