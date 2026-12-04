import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";
import { getProducts, getSiteSettings } from "@/lib/data/site-data";
import { OrderForm } from "@/components/site/order-form";
import { Reveal } from "@/components/site/reveal";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ product?: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations("order");
  return { title: t("title"), description: t("subtitle") };
}

export default async function OrderPage({ params, searchParams }: Props) {
  const { locale } = await params;
  const { product } = await searchParams;
  setRequestLocale(locale);

  const t = await getTranslations("order");
  const [products, settings] = await Promise.all([getProducts(), getSiteSettings()]);
  const isAr = locale === "ar";

  const productOptions = products.map((p) => ({
    slug: p.slug,
    name: isAr ? p.name_ar : p.name_en,
  }));

  return (
    <div className="bg-cream pb-20">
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

      <div className="container-luxe py-12">
        <div className="card-luxe mx-auto max-w-3xl p-6 sm:p-10">
          <OrderForm products={productOptions} preselectedSlug={product ?? ""} />
        </div>

        {settings.business.whatsapp && (
          <p className="mt-6 text-center text-sm text-ink/60">
            {isAr ? "أو راسلنا مباشرة على واتساب" : "Or message us directly on WhatsApp"}
          </p>
        )}
      </div>
    </div>
  );
}
