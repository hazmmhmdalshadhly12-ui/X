import { defineRouting } from "next-intl/routing";

export const locales = ["ar", "en"] as const;
export type Locale = (typeof locales)[number];

export const routing = defineRouting({
  locales,
  defaultLocale: "ar",
  // العربية على الجذر / بدون بادئة — والإنجليزية على /en
  localePrefix: "as-needed",
  // جمهور النشاط عربي: الجذر عربي دائماً والتبديل يدوي عبر زر اللغة
  localeDetection: false,
});

export function isRtl(locale: string): boolean {
  return locale === "ar";
}
