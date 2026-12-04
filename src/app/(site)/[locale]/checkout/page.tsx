import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";
import { CheckoutForm } from "@/components/site/checkout-form";
import { Reveal } from "@/components/site/reveal";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "checkout" });
  return {
    title: t("title"),
    robots: { index: false, follow: true },
  };
}

export default async function CheckoutPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "checkout" });

  return (
    <div className="bg-cream pb-20">
      <div className="container-luxe pt-10 sm:pt-14">
        <Reveal>
          <header className="mb-8 text-center">
            <h1 className="font-display text-3xl font-bold text-espresso sm:text-4xl">
              {t("title")}
            </h1>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-ink/60">
              {t("subtitle")}
            </p>
          </header>
        </Reveal>
        <Reveal delay={100}>
          <CheckoutForm />
        </Reveal>
      </div>
    </div>
  );
}
