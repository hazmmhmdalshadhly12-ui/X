import type { MetadataRoute } from "next";
import { getAllProductSlugs } from "@/lib/data/site-data";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const locales = ["ar", "en"];
  const staticPages = [
    "",
    "/products",
    "/gallery",
    "/testimonials",
    "/about",
    "/faq",
    "/contact",
    "/order",
    "/privacy",
    "/terms",
  ];

  const productSlugs = await getAllProductSlugs();

  const entries: MetadataRoute.Sitemap = [];

  for (const locale of locales) {
    // العربية (الافتراضية) على الجذر بدون بادئة، والإنجليزية على /en
    const prefix = locale === "ar" ? "" : `/${locale}`;
    for (const page of staticPages) {
      entries.push({
        url: `${siteUrl}${prefix}${page}`,
        lastModified: new Date(),
        changeFrequency: page === "" ? "daily" : "weekly",
        priority: page === "" ? 1 : page === "/products" ? 0.9 : 0.6,
      });
    }
    for (const slug of productSlugs) {
      entries.push({
        url: `${siteUrl}${prefix}/products/${slug}`,
        lastModified: new Date(),
        changeFrequency: "weekly",
        priority: 0.8,
      });
    }
  }

  return entries;
}
