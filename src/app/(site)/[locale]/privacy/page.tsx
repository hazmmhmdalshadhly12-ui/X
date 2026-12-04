import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";
import { Reveal } from "@/components/site/reveal";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations("privacy");
  return { title: t("title") };
}

export default async function PrivacyPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("privacy");
  const sections = t.raw("sections") as Array<{ h: string; p: string }>;

  return (
    <div className="bg-cream pb-20">
      <section className="bg-espresso py-14 text-center text-cream">
        <div className="container-luxe">
          <Reveal>
            <span className="kicker justify-center text-gold">
              <ShieldCheck className="h-4 w-4" aria-hidden />
            </span>
            <h1 className="mt-3 font-display text-3xl font-bold sm:text-4xl">{t("title")}</h1>
          </Reveal>
        </div>
      </section>

      <div className="container-luxe py-12">
        <div className="mx-auto max-w-3xl space-y-6">
          <p className="card-luxe p-5 text-sm leading-8 text-ink/70">{t("intro")}</p>
          {sections.map((section, i) => (
            <Reveal key={i} delay={i * 60}>
              <section className="card-luxe p-6">
                <h2 className="font-display text-lg font-bold text-espresso">
                  {i + 1}. {section.h}
                </h2>
                <p className="mt-3 text-sm leading-8 text-ink/70">{section.p}</p>
              </section>
            </Reveal>
          ))}
        </div>
      </div>
    </div>
  );
}
