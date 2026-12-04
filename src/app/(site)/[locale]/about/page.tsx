import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";
import Image from "next/image";
import { Award, HandHeart, Handshake, ShieldCheck } from "lucide-react";
import { getSiteSettings } from "@/lib/data/site-data";
import { Reveal } from "@/components/site/reveal";
import { CtaBanner } from "@/components/site/cta-banner";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations("about");
  return { title: t("title"), description: t("subtitle") };
}

export default async function AboutPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("about");
  const settings = await getSiteSettings();
  const isAr = locale === "ar";

  const values = [
    { Icon: ShieldCheck, title: t("values.qualityTitle"), desc: t("values.qualityDesc") },
    { Icon: Handshake, title: t("values.honestyTitle"), desc: t("values.honestyDesc") },
    { Icon: HandHeart, title: t("values.serviceTitle"), desc: t("values.serviceDesc") },
    { Icon: Award, title: t("values.fairTitle"), desc: t("values.fairDesc") },
  ];

  return (
    <div className="bg-cream pb-20">
      <section className="bg-espresso py-14 text-center text-cream">
        <div className="container-luxe">
          <Reveal>
            <span className="kicker justify-center text-gold">{t("kicker")}</span>
            <h1 className="mt-3 font-display text-3xl font-bold sm:text-4xl">{t("title")}</h1>
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-cream/75">
              {t("subtitle")}
            </p>
          </Reveal>
        </div>
      </section>

      <div className="container-luxe grid items-center gap-10 py-16 lg:grid-cols-2">
        <Reveal>
          <div className="relative aspect-4/3 overflow-hidden rounded-2xl shadow-(--shadow-lift)">
            <Image
              src={settings.about.workshop_image || "/images/about-workshop.png"}
              alt={isAr ? settings.about.title_ar : settings.about.title_en}
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
        </Reveal>
        <Reveal delay={120}>
          <div>
            <span className="kicker">{t("kicker")}</span>
            <h2 className="mt-3 font-display text-2xl font-bold text-espresso sm:text-3xl">
              {t("storyTitle")}
            </h2>
            <p className="mt-5 text-sm leading-8 text-ink/70">
              {isAr ? settings.about.body_ar : settings.about.body_en}
            </p>
            <p className="mt-4 text-sm leading-8 text-ink/70">{t("storyP2")}</p>
          </div>
        </Reveal>
      </div>

      {/* القيم */}
      <section className="bg-sand/50 py-16">
        <div className="container-luxe">
          <Reveal className="text-center">
            <h2 className="font-display text-2xl font-bold text-espresso sm:text-3xl">
              {t("valuesTitle")}
            </h2>
            <div className="ornament mt-4" aria-hidden>
              <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
                <path d="M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4L12 2z" />
              </svg>
            </div>
          </Reveal>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {values.map(({ Icon, title, desc }, i) => (
              <Reveal key={title} delay={i * 100}>
                <div className="card-luxe h-full p-6 text-center transition-all duration-300 hover:-translate-y-1.5 hover:shadow-(--shadow-lift)">
                  <span className="mx-auto flex h-13 w-13 items-center justify-center rounded-full bg-sand text-bronze">
                    <Icon className="h-6 w-6" aria-hidden />
                  </span>
                  <h3 className="mt-4 font-display text-base font-bold text-espresso">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-ink/60">{desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <div className="container-luxe py-16 text-center">
        <Reveal>
          <h2 className="font-display text-2xl font-bold text-espresso sm:text-3xl">
            {t("workshopTitle")}
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-8 text-ink/70">{t("workshopP")}</p>
        </Reveal>
      </div>

      <CtaBanner phone={settings.business.phone} whatsapp={settings.business.whatsapp} />
    </div>
  );
}
