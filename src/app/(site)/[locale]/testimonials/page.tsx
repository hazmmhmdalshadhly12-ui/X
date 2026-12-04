import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";
import { Quote } from "lucide-react";
import { getTestimonials } from "@/lib/data/site-data";
import { TestimonialsCarousel } from "@/components/site/testimonials-carousel";
import { TestimonialForm } from "@/components/site/testimonial-form";
import { Reveal } from "@/components/site/reveal";
import { Stars } from "@/components/ui/alerts";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations("testimonials");
  return { title: t("title"), description: t("subtitle") };
}

export default async function TestimonialsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("testimonials");
  const testimonials = await getTestimonials();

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
        {testimonials.length > 0 ? (
          <>
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {testimonials.map((item, i) => (
                <Reveal key={item.id} delay={(i % 3) * 100}>
                  <figure className="card-luxe flex h-full flex-col p-6">
                    <div className="flex items-center justify-between">
                      <Quote className="h-7 w-7 text-bronze/30" aria-hidden />
                      <Stars value={item.rating} size="h-4 w-4" />
                    </div>
                    <blockquote className="mt-3 flex-1 text-sm leading-7 text-ink/80">
                      {locale === "ar" ? item.text_ar : item.text_en || item.text_ar}
                    </blockquote>
                    <figcaption className="mt-4 border-t border-line pt-4">
                      <span className="block text-sm font-black text-espresso">
                        {item.customer_name}
                      </span>
                      {item.city && <span className="text-xs text-ink/50">{item.city}</span>}
                    </figcaption>
                  </figure>
                </Reveal>
              ))}
            </div>

            <div className="mt-10 lg:hidden">
              <TestimonialsCarousel testimonials={testimonials} />
            </div>
          </>
        ) : (
          <TestimonialsCarousel testimonials={testimonials} />
        )}

        {/* نموذج مشاركة الرأي */}
        <section className="mt-16">
          <div className="card-luxe mx-auto max-w-2xl p-6 sm:p-8">
            <h2 className="font-display text-xl font-bold text-espresso">{t("shareTitle")}</h2>
            <p className="mt-1.5 text-sm text-ink/60">{t("shareSubtitle")}</p>
            <div className="mt-6">
              <TestimonialForm />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
