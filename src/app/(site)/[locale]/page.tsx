import { getTranslations, setRequestLocale } from "next-intl/server";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import {
  ArrowLeft,
  ArrowRight,
  PackageCheck,
  Factory,
  Truck,
  ShieldCheck,
} from "lucide-react";
import {
  getCategories,
  getFaqs,
  getGallery,
  getProducts,
  getSiteSettings,
  getTestimonials,
} from "@/lib/data/site-data";
import { Reveal } from "@/components/site/reveal";
import { SectionHeading } from "@/components/site/section-heading";
import { OfferCard } from "@/components/site/offer-card";
import { CategoryCard } from "@/components/site/category-card";
import { ProductCard } from "@/components/site/product-card";
import { GalleryGrid } from "@/components/site/gallery-grid";
import { TestimonialsCarousel } from "@/components/site/testimonials-carousel";
import { FaqAccordion } from "@/components/site/faq-accordion";
import { CtaBanner } from "@/components/site/cta-banner";

export const dynamic = "force-dynamic";

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("home");
  const tc = await getTranslations("common");
  const tNav = await getTranslations("nav");

  const [settings, offers, categories, featured, gallery, testimonials, faqs] = await Promise.all([
    getSiteSettings(),
    getProducts({ offersOnly: true }),
    getCategories(),
    getProducts({ featuredOnly: true, limit: 6 }),
    getGallery(),
    getTestimonials(),
    getFaqs(),
  ]);

  const isAr = locale === "ar";
  const Arrow = isAr ? ArrowLeft : ArrowRight;
  const heroTitle = isAr ? settings.hero.title_ar : settings.hero.title_en;
  const heroSubtitle = isAr ? settings.hero.subtitle_ar : settings.hero.subtitle_en;
  const galleryPreview = gallery.slice(0, 6);

  // Structured Data — FurnitureStore
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FurnitureStore",
    name: isAr ? settings.business.name_ar : settings.business.name_en,
    description: heroSubtitle,
    image: `${process.env.NEXT_PUBLIC_SITE_URL || ""}/images/og-cover.png`,
    telephone: settings.business.phone || undefined,
    email: settings.business.email || undefined,
    address:
      settings.business.address_ar || settings.business.address_en
        ? {
            "@type": "PostalAddress",
            streetAddress: isAr ? settings.business.address_ar : settings.business.address_en,
            addressLocality: "Cairo",
            addressCountry: "EG",
          }
        : undefined,
    sameAs: [settings.business.facebook_url].filter(Boolean),
    priceRange: "EGP",
  };

  const statsItems = [
    { Icon: PackageCheck, title: t("stats.packages"), desc: t("stats.packagesDesc") },
    { Icon: Factory, title: t("stats.factory"), desc: t("stats.factoryDesc") },
    { Icon: Truck, title: t("stats.delivery"), desc: t("stats.deliveryDesc") },
    { Icon: ShieldCheck, title: t("stats.guarantee"), desc: t("stats.guaranteeDesc") },
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* ================= الواجهة الرئيسية ================= */}
      <section className="relative flex min-h-[88svh] items-center overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src={settings.hero.image || "/images/hero-main.png"}
            alt={heroTitle}
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
          <div className="hero-overlay absolute inset-0" />
        </div>

        <div className="container-luxe relative py-24 text-center">
          <Reveal>
            <span className="kicker justify-center text-gold">{t("heroKicker")}</span>
          </Reveal>
          <Reveal delay={120}>
            <h1 className="mx-auto mt-4 max-w-3xl font-display text-3xl font-bold leading-[1.35] text-cream drop-shadow-md sm:text-5xl sm:leading-[1.3]">
              {heroTitle}
            </h1>
          </Reveal>
          <Reveal delay={240}>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-cream/85 sm:text-lg">
              {heroSubtitle}
            </p>
          </Reveal>
          <Reveal delay={360}>
            <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
              <Link href="/products" className="btn-bronze px-8 py-3.5">
                {t("heroCtaPrimary")}
                <Arrow className="h-4 w-4 rtl:rotate-180" aria-hidden />
              </Link>
              <Link href="/contact" className="btn-ghost-light px-8 py-3.5">
                {t("heroCtaSecondary")}
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ================= لماذا نحن ================= */}
      <section className="section-pad bg-cream">
        <div className="container-luxe">
          <SectionHeading
            tKicker="home.heroKicker"
            tTitle="home.statsTitle"
          />
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {statsItems.map(({ Icon, title, desc }, i) => (
              <Reveal key={title} delay={i * 100}>
                <div className="card-luxe h-full p-6 text-center transition-all duration-300 hover:-translate-y-1.5 hover:shadow-(--shadow-lift)">
                  <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-sand text-bronze">
                    <Icon className="h-7 w-7" aria-hidden />
                  </span>
                  <h3 className="mt-4 font-display text-lg font-bold text-espresso">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-ink/60">{desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ================= العروض ================= */}
      {offers.length > 0 && (
        <section className="section-pad bg-sand/50">
          <div className="container-luxe">
            <SectionHeading
              tKicker="home.offersKicker"
              tTitle="home.offersTitle"
              tSubtitle="home.offersSubtitle"
            />
            <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {offers.map((offer, i) => (
                <Reveal key={offer.id} delay={i * 120}>
                  <OfferCard offer={offer} index={i} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ================= التصنيفات ================= */}
      {categories.length > 0 && (
        <section className="section-pad bg-cream">
          <div className="container-luxe">
            <SectionHeading
              tKicker="home.categoriesKicker"
              tTitle="home.categoriesTitle"
              tSubtitle="home.categoriesSubtitle"
            />
            <div className="mt-12 grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-3 xl:grid-cols-6">
              {categories.map((cat, i) => (
                <Reveal key={cat.id} delay={i * 80}>
                  <CategoryCard category={cat} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ================= منتجات مميزة ================= */}
      {featured.length > 0 && (
        <section className="section-pad bg-sand/50">
          <div className="container-luxe">
            <SectionHeading
              tKicker="home.featuredKicker"
              tTitle="home.featuredTitle"
            />
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featured.map((product, i) => (
                <Reveal key={product.id} delay={i * 100}>
                  <ProductCard product={product} priority={i < 3} />
                </Reveal>
              ))}
            </div>
            <Reveal className="mt-10 text-center">
              <Link href="/products" className="btn-outline px-8 py-3.5">
                {tc("browseProducts")}
              </Link>
            </Reveal>
          </div>
        </section>
      )}

      {/* ================= معرض الأعمال ================= */}
      {galleryPreview.length > 0 && (
        <section className="section-pad bg-cream">
          <div className="container-luxe">
            <SectionHeading
              tKicker="home.galleryKicker"
              tTitle="home.galleryTitle"
              tSubtitle="home.gallerySubtitle"
            />
            <div className="mt-12">
              <GalleryGrid items={galleryPreview} />
            </div>
            <Reveal className="mt-10 text-center">
              <Link href="/gallery" className="btn-outline px-8 py-3.5">
                {tc("viewAll")} — {tNav("gallery")}
              </Link>
            </Reveal>
          </div>
        </section>
      )}

      {/* ================= آراء العملاء ================= */}
      {testimonials.length > 0 && (
        <section className="section-pad bg-sand/50">
          <div className="container-luxe">
            <SectionHeading
              tKicker="home.testimonialsKicker"
              tTitle="home.testimonialsTitle"
            />
            <div className="mt-12">
              <TestimonialsCarousel testimonials={testimonials} />
            </div>
          </div>
        </section>
      )}

      {/* ================= الأسئلة الشائعة ================= */}
      {faqs.length > 0 && (
        <section className="section-pad bg-cream">
          <div className="container-luxe">
            <SectionHeading tKicker="home.faqKicker" tTitle="home.faqTitle" />
            <div className="mt-12">
              <FaqAccordion faqs={faqs.slice(0, 6)} />
            </div>
          </div>
        </section>
      )}

      {/* ================= دعوة أخيرة ================= */}
      <CtaBanner phone={settings.business.phone} whatsapp={settings.business.whatsapp} />
    </>
  );
}
