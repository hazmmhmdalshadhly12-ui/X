import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";
import { getGallery } from "@/lib/data/site-data";
import { GalleryGrid } from "@/components/site/gallery-grid";
import { Reveal } from "@/components/site/reveal";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations("gallery");
  return { title: t("title"), description: t("subtitle") };
}

export default async function GalleryPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("gallery");
  const items = await getGallery();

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
        <GalleryGrid items={items} />
      </div>
    </div>
  );
}
