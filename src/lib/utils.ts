// ============================================================
// أدوات مساعدة عامة
// ============================================================

/** دمج أسماء classes شرطياً (بديل خفيف لـ clsx) */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

/** تنسيق السعر بالجنيه المصري */
export function formatPrice(price: number | null, locale: string): string | null {
  if (price === null || price === undefined) return null;
  const nf = new Intl.NumberFormat(locale === "ar" ? "ar-EG" : "en-EG", {
    maximumFractionDigits: 0,
  });
  return `${nf.format(price)} ${locale === "ar" ? "ج.م" : "EGP"}`;
}

/** رابط واتساب مع رسالة جاهزة */
export function whatsappLink(number: string, message?: string): string {
  const clean = number.replace(/[^0-9]/g, "");
  const withCountry = clean.startsWith("20") ? clean : `20${clean}`;
  const text = message ? `?text=${encodeURIComponent(message)}` : "";
  return `https://wa.me/${withCountry}${text}`;
}

/** رابط اتصال هاتفي */
export function telLink(phone: string): string {
  return `tel:${phone.replace(/\s/g, "")}`;
}

/** تنسيق التاريخ للعرض */
export function formatDate(iso: string, locale = "ar"): string {
  try {
    return new Intl.DateTimeFormat(locale === "ar" ? "ar-EG" : "en-GB", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

/** عنوان بديل آمن للصورة */
export function localizedAlt(
  locale: string,
  ar: string | null | undefined,
  en: string | null | undefined
): string {
  if (locale === "ar") return ar || en || "";
  return en || ar || "";
}

/** اختيار النص حسب اللغة */
export function pickLocale<T>(locale: string, ar: T, en: T): T {
  return locale === "ar" ? ar : en;
}

/** توليد slug من نص إنجليزي */
export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}
