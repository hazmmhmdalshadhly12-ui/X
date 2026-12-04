import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";
import { Link } from "@/i18n/navigation";
import { SlidersHorizontal, Sparkles } from "lucide-react";
import { getCategories, getProducts } from "@/lib/data/site-data";
import { ProductCard } from "@/components/site/product-card";
import { Reveal } from "@/components/site/reveal";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ category?: string; offers?: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations("products");
  return { title: t("title"), description: t("subtitle") };
}

export default async function ProductsPage({ params, searchParams }: Props) {
  const { locale } = await params;
  const { category, offers } = await searchParams;
  setRequestLocale(locale);

  const t = await getTranslations("products");
  const isAr = locale === "ar";

  const [categories, allProducts] = await Promise.all([
    getCategories(),
    getProducts({
      categorySlug: category || undefined,
      offersOnly: offers === "1",
    }),
  ]);

  const query = (catSlug?: string, offersOnly?: boolean) => {
    const sp = new URLSearchParams();
    if (catSlug) sp.set("category", catSlug);
    if (offersOnly) sp.set("offers", "1");
    const qs = sp.toString();
    return qs ? `/products?${qs}` : "/products";
  };

  return (
    <div className="bg-cream pb-20">
      {/* ترويسة الصفحة */}
      <section className="bg-espresso py-14 text-center text-cream">
        <div className="container-luxe">
          <Reveal>
            <span className="kicker justify-center text-gold">{t("title")}</span>
            <h1 className="mt-3 font-display text-3xl font-bold sm:text-4xl">{t("title")}</h1>
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-cream/75">
              {t("subtitle")}
            </p>
          </Reveal>
        </div>
      </section>

      <div className="container-luxe pt-10">
        {/* شريط التصفية */}
        <Reveal>
          <div className="card-luxe mb-8 flex flex-wrap items-center gap-2 p-4">
            <SlidersHorizontal className="me-1 h-4 w-4 text-bronze" aria-hidden />
            <Link
              href={query(undefined, offers === "1")}
              className={cn(
                "rounded-full px-4 py-1.5 text-xs font-bold transition-colors",
                !category
                  ? "bg-espresso text-cream"
                  : "bg-sand text-espresso hover:bg-linen"
              )}
            >
              {t("allCategories")}
            </Link>
            {categories.map((c) => (
              <Link
                key={c.id}
                href={query(c.slug, offers === "1")}
                className={cn(
                  "rounded-full px-4 py-1.5 text-xs font-bold transition-colors",
                  category === c.slug
                    ? "bg-espresso text-cream"
                    : "bg-sand text-espresso hover:bg-linen"
                )}
              >
                {isAr ? c.name_ar : c.name_en}
              </Link>
            ))}
            <span className="mx-1 hidden h-5 w-px bg-line sm:block" aria-hidden />
            <Link
              href={query(category, offers !== "1")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition-colors",
                offers === "1"
                  ? "bg-bronze text-white"
                  : "bg-sand text-bronze-dark hover:bg-linen"
              )}
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden />
              {t("offersOnly")}
            </Link>
          </div>
        </Reveal>

        {/* الشبكة */}
        {allProducts.length === 0 ? (
          <div className="card-luxe py-20 text-center">
            <p className="text-ink/50">{t("empty")}</p>
          </div>
        ) : (
          <p className="mb-6 text-xs font-bold text-ink/50">
            {t("resultsCount", { count: allProducts.length })}
          </p>
        )}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {allProducts.map((product, i) => (
            <Reveal key={product.id} delay={(i % 3) * 100}>
              <ProductCard product={product} priority={i < 3} />
            </Reveal>
          ))}
        </div>
      </div>
    </div>
  );
}
