import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { setRequestLocale, getTranslations } from "next-intl/server";
import { Amiri, Tajawal, Playfair_Display, Inter } from "next/font/google";
import { routing, isRtl } from "@/i18n/routing";
import { getSiteSettings, getCategories } from "@/lib/data/site-data";
import { CartProvider } from "@/lib/cart";
import { SiteHeader } from "@/components/site/header";
import { SiteFooter } from "@/components/site/footer";
import { WhatsAppFloat } from "@/components/site/whatsapp-float";
import { PageViewTracker } from "@/components/site/page-view-tracker";
import "@/app/globals.css";

const amiri = Amiri({
  subsets: ["arabic", "latin"],
  weight: ["400", "700"],
  variable: "--font-amiri",
  display: "swap",
});

const tajawal = Tajawal({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "700", "800"],
  variable: "--font-tajawal",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  const settings = await getSiteSettings();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: t("title"),
      template: `%s | ${t("siteName")}`,
    },
    description: t("description"),
    keywords: [
      "أثاث",
      "غرف نوم",
      "غرف أطفال",
      "ركنات سفرة",
      "نيش",
      "جزامة",
      "صالونات",
      "معرض أثاث",
      "القاهرة",
      "furniture Egypt",
      "luxury furniture",
    ],
    openGraph: {
      type: "website",
      locale: locale === "ar" ? "ar_EG" : "en_US",
      alternateLocale: locale === "ar" ? "en_US" : "ar_EG",
      siteName: t("siteName"),
      title: t("title"),
      description: t("description"),
      images: [
        {
          url: settings.hero.image || "/images/og-cover.png",
          width: 1344,
          height: 768,
          alt: t("ogAlt"),
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: t("title"),
      description: t("description"),
    },
    robots: { index: true, follow: true },
    alternates: {
      canonical: locale === "ar" ? siteUrl : `${siteUrl}/en`,
      languages: { ar: siteUrl, en: `${siteUrl}/en` },
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }
  setRequestLocale(locale);

  const [settings, categories] = await Promise.all([getSiteSettings(), getCategories()]);
  const businessName = locale === "ar" ? settings.business.name_ar : settings.business.name_en;

  return (
    <html
      lang={locale}
      dir={isRtl(locale) ? "rtl" : "ltr"}
      data-scroll-behavior="smooth"
      className={`${amiri.variable} ${tajawal.variable} ${playfair.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <NextIntlClientProvider>
          <CartProvider>
            <SiteHeader businessName={businessName} phone={settings.business.phone} />
            <main className="flex-1">{children}</main>
            <SiteFooter business={settings.business} categories={categories} />
            <WhatsAppFloat whatsapp={settings.business.whatsapp} />
            <PageViewTracker />
          </CartProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
