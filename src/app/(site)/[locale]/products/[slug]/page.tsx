import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ListChecks,
  MessageCircle,
  Sparkles,
  Tag,
} from "lucide-react";
import { getProductBySlug, getProducts, getSiteSettings } from "@/lib/data/site-data";
import { ProductCard } from "@/components/site/product-card";
import { ProductPurchasePanel } from "@/components/site/add-to-cart";
import { Reveal } from "@/components/site/reveal";
import { formatPrice, whatsappLink } from "@/lib/utils";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ locale: string; slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "404" };
  const isAr = locale === "ar";
  const name = isAr ? product.name_ar : product.name_en;
  const description =
    (isAr ? product.description_ar : product.description_en) ??
    (isAr ? product.name_ar : product.name_en);
  return {
    title: name,
    description: description ?? undefined,
    openGraph: {
      title: name,
      description: description ?? undefined,
      images: product.images?.[0] ? [{ url: product.images[0].url }] : undefined,
    },
  };
}

export default async function ProductDetailPage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("product");
  const tp = await getTranslations("products");
  const isAr = locale === "ar";
  const Arrow = isAr ? ArrowLeft : ArrowRight;

  const [product, settings] = await Promise.all([getProductBySlug(slug), getSiteSettings()]);
  if (!product) notFound();

  const related = (
    await getProducts({ categorySlug: product.category_slug ?? undefined, limit: 4 })
  )
    .filter((p) => p.id !== product.id)
    .slice(0, 3);

  const name = isAr ? product.name_ar : product.name_en;
  const description = isAr ? product.description_ar : product.description_en;
  const price = formatPrice(product.price, locale);
  const image = product.images?.[0];

  // رسالة واتساب مترجمة
  const waText = t("whatsappMessage", { name });

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name,
    description: description ?? undefined,
    image: product.images?.map((i) => i.url) ?? [],
    category: isAr ? product.category_name_ar : product.category_name_en,
    offers: product.price
      ? {
          "@type": "Offer",
          price: product.price,
          priceCurrency: "EGP",
          availability: "https://schema.org/InStock",
        }
      : undefined,
  };

  return (
    <div className="bg-cream pb-20">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="container-luxe pt-8">
        {/* مسار التنقل */}
        <nav className="mb-8 flex flex-wrap items-center gap-1.5 text-xs font-bold text-ink/50" aria-label="breadcrumb">
          <Link href="/products" className="hover:text-bronze">
            {tp("title")}
          </Link>
          <span aria-hidden>/</span>
          <span className="text-espresso">{name}</span>
        </nav>

        <div className="grid gap-10 lg:grid-cols-2">
          {/* الصورة */}
          <Reveal>
            <div className="card-luxe relative aspect-4/3 overflow-hidden">
              {image ? (
                <Image
                  src={image.url}
                  alt={isAr ? image.alt || name : name}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center bg-sand text-espresso/30">
                  <Tag className="h-12 w-12" aria-hidden />
                </div>
              )}
              {product.is_offer && (
                <span className="badge-offer absolute start-4 top-4">
                  <Sparkles className="h-3 w-3" aria-hidden />
                  {isAr ? product.offer_tag_ar || tp("offerBadge") : product.offer_tag_en || tp("offerBadge")}
                </span>
              )}
            </div>
          </Reveal>

          {/* التفاصيل */}
          <Reveal delay={120}>
            <div className="flex h-full flex-col">
              {product.category_name_ar && (
                <span className="text-xs font-bold tracking-wide text-bronze">
                  {isAr ? product.category_name_ar : product.category_name_en}
                </span>
              )}
              <h1 className="mt-2 font-display text-2xl font-bold leading-snug text-espresso sm:text-3xl">
                {name}
              </h1>

              {description && (
                <p className="mt-4 text-sm leading-8 text-ink/70">{description}</p>
              )}

              {price && (
                <div className="mt-6 flex items-center gap-3">
                  <span className="text-xs font-bold text-ink/50">{t("price")}:</span>
                  <span className="text-2xl font-black text-bronze-dark">{price}</span>
                </div>
              )}

              {product.features.length > 0 && (
                <div className="mt-6 rounded-2xl border border-line bg-sand/50 p-5">
                  <h2 className="flex items-center gap-2 text-sm font-black text-espresso">
                    <ListChecks className="h-4 w-4 text-bronze" aria-hidden />
                    {t("contents")}
                  </h2>
                  <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                    {product.features.map((f, i) => (
                      <li key={i} className="flex items-center gap-2 text-sm text-ink/80">
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white text-bronze">
                          <Check className="h-3 w-3" aria-hidden />
                        </span>
                        {isAr ? f.ar : f.en}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* الشراء: منتج مسعّر = سلة/شراء فوري، غير مسعّر = طلب عرض سعر */}
              {product.price !== null ? (
                <ProductPurchasePanel
                  product={{
                    slug: product.slug,
                    nameAr: product.name_ar,
                    nameEn: product.name_en,
                    price: product.price,
                    imageUrl: image?.url ?? null,
                  }}
                />
              ) : (
                <div className="mt-8 flex flex-wrap gap-3">
                  <Link href={`/order?product=${product.slug}`} className="btn-bronze flex-1 px-6 py-3.5 sm:flex-none">
                    {t("orderCta")}
                    <Arrow className="h-4 w-4 rtl:rotate-180" aria-hidden />
                  </Link>
                </div>
              )}

              {settings.business.whatsapp && (
                <a
                  href={whatsappLink(settings.business.whatsapp, waText)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-whatsapp mt-3 px-6 py-3.5 sm:flex-none"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden />
                  {t("whatsappCta")}
                </a>
              )}
            </div>
          </Reveal>
        </div>

        {/* منتجات ذات صلة */}
        {related.length > 0 && (
          <section className="mt-20">
            <h2 className="mb-8 text-center font-display text-2xl font-bold text-espresso">
              {t("relatedTitle")}
            </h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((p, i) => (
                <Reveal key={p.id} delay={i * 100}>
                  <ProductCard product={p} />
                </Reveal>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
