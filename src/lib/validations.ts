// ============================================================
// مخططات التحقق (Zod) — تُستخدم في العميل والسيرفر معاً
// ============================================================

import { z } from "zod";

// رقم موبايل مصري: يقبل 01xxxxxxxxx أو +201xxxxxxxxx أو 201xxxxxxxxx
// (مع تنظيف المسافات والشرطات قبل التحقق)
const egyptianPhone = z
  .string()
  .trim()
  .transform((v) => v.replace(/[\s()\-]/g, ""))
  .pipe(
    z
      .string()
      .regex(
        /^(?:\+?20)?01[0125]\d{8}$/,
        "أدخل رقم موبايل صحيح (مثال: 01012345678)"
      )
  );

// ---------- النماذج العامة ----------

export const contactFormSchema = z.object({
  name: z.string().trim().min(3, "الاسم قصير جداً").max(80, "الاسم طويل جداً"),
  phone: egyptianPhone,
  email: z
    .union([z.string().trim().email("بريد إلكتروني غير صحيح"), z.literal("")])
    .optional()
    .transform((v) => (v ? v : null)),
  subject: z.enum(["general", "offer", "product", "complaint", "other"]),
  message: z.string().trim().min(10, "الرسالة قصيرة جداً").max(2000, "الرسالة طويلة جداً"),
  // حماية من السبام
  website: z.string().max(0, "تم رفض الإرسال").optional().default(""),
  formLoadedAt: z.string().optional(),
  locale: z.enum(["ar", "en"]).default("ar"),
});

export type ContactFormValues = z.infer<typeof contactFormSchema>;
export type ContactFormInput = z.input<typeof contactFormSchema>;

export const orderFormSchema = z.object({
  name: z.string().trim().min(3, "الاسم قصير جداً").max(80, "الاسم طويل جداً"),
  phone: egyptianPhone,
  city: z.string().trim().min(2, "أدخل المدينة").max(60, "اسم المدينة طويل"),
  address: z
    .union([z.string().trim().max(300), z.literal("")])
    .optional()
    .transform((v) => (v ? v : null)),
  productSlug: z
    .union([z.string().trim().max(200), z.literal("")])
    .optional()
    .transform((v) => (v ? v : null)),
  notes: z
    .union([z.string().trim().max(1000), z.literal("")])
    .optional()
    .transform((v) => (v ? v : null)),
  website: z.string().max(0, "تم رفض الإرسال").optional().default(""),
  formLoadedAt: z.string().optional(),
  locale: z.enum(["ar", "en"]).default("ar"),
});

export type OrderFormValues = z.infer<typeof orderFormSchema>;
export type OrderFormInput = z.input<typeof orderFormSchema>;

// ---------- نموذج إتمام الشراء (المتجر) ----------

/** صنف واحد في السلة (يُرسل كسلسلة JSON ويُتحقق منه على السيرفر) */
export const checkoutItemSchema = z.object({
  slug: z.string().trim().min(1).max(120),
  qty: z.coerce.number().int().min(1, "الكمية غير صحيحة").max(99),
});

export const checkoutFormSchema = z.object({
  name: z.string().trim().min(3, "الاسم قصير جداً").max(80, "الاسم طويل جداً"),
  phone: egyptianPhone,
  city: z.string().trim().min(2, "أدخل المدينة").max(60, "اسم المدينة طويل"),
  address: z.string().trim().min(10, "أدخل عنواناً تفصيلياً يكفي للتوصيل").max(300, "العنوان طويل جداً"),
  notes: z
    .union([z.string().trim().max(1000), z.literal("")])
    .optional()
    .transform((v) => (v ? v : null)),
  website: z.string().max(0, "تم رفض الإرسال").optional().default(""),
  formLoadedAt: z.string().optional(),
  locale: z.enum(["ar", "en"]).default("ar"),
});

export type CheckoutFormValues = z.infer<typeof checkoutFormSchema>;
export type CheckoutFormInput = z.input<typeof checkoutFormSchema>;

export const testimonialFormSchema = z.object({
  customer_name: z.string().trim().min(2, "الاسم قصير جداً").max(60),
  city: z
    .union([z.string().trim().max(60), z.literal("")])
    .optional()
    .transform((v) => (v ? v : null)),
  rating: z.coerce.number().int().min(1, "اختر تقييماً").max(5),
  text: z.string().trim().min(10, "الرأي قصير جداً").max(600, "الرأي طويل جداً"),
  website: z.string().max(0, "تم رفض الإرسال").optional().default(""),
  formLoadedAt: z.string().optional(),
  locale: z.enum(["ar", "en"]).default("ar"),
});

export type TestimonialFormValues = z.infer<typeof testimonialFormSchema>;
export type TestimonialFormInput = z.input<typeof testimonialFormSchema>;

// ---------- نماذج لوحة التحكم ----------

export const adminLoginSchema = z.object({
  email: z.string().trim().email("بريد إلكتروني غير صحيح"),
  password: z.string().min(8, "كلمة المرور 8 أحرف على الأقل"),
});

export type AdminLoginValues = z.infer<typeof adminLoginSchema>;

export const productAdminSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9-]+$/, "المعرف (slug) بحروف إنجليزية صغيرة وأرقام وشرطات فقط"),
  category_id: z.string().uuid("اختر تصنيفاً"),
  name_ar: z.string().trim().min(2, "أدخل الاسم بالعربية").max(160),
  name_en: z.string().trim().min(2, "أدخل الاسم بالإنجليزية").max(160),
  description_ar: z.union([z.string().trim().max(3000), z.literal("")]).optional().transform((v) => v || null),
  description_en: z.union([z.string().trim().max(3000), z.literal("")]).optional().transform((v) => v || null),
  price: z.union([
    z.coerce.number().min(0).max(99_999_999),
    z.literal(""),
    z.null(),
  ]).transform((v) => (v === "" || v === null ? null : Number(v))),
  is_offer: z.coerce.boolean().default(false),
  offer_tag_ar: z.union([z.string().trim().max(60), z.literal("")]).optional().transform((v) => v || null),
  offer_tag_en: z.union([z.string().trim().max(60), z.literal("")]).optional().transform((v) => v || null),
  features: z.array(z.object({ ar: z.string().trim().min(1).max(200), en: z.string().trim().max(200) })).max(20).default([]),
  images: z.array(z.object({ url: z.string().min(1).max(500), alt: z.string().max(200) })).max(12).default([]),
  featured: z.coerce.boolean().default(false),
  is_active: z.coerce.boolean().default(true),
  sort_order: z.coerce.number().int().min(0).max(9999).default(0),
});

export type ProductAdminValues = z.infer<typeof productAdminSchema>;
export type ProductAdminInput = z.input<typeof productAdminSchema>;

export const categoryAdminSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9-]+$/, "المعرف بحروف إنجليزية صغيرة وأرقام وشرطات فقط"),
  name_ar: z.string().trim().min(2, "أدخل الاسم بالعربية").max(120),
  name_en: z.string().trim().min(2, "أدخل الاسم بالإنجليزية").max(120),
  description_ar: z.union([z.string().trim().max(1000), z.literal("")]).optional().transform((v) => v || null),
  description_en: z.union([z.string().trim().max(1000), z.literal("")]).optional().transform((v) => v || null),
  image_url: z.union([z.string().trim().max(500), z.literal("")]).optional().transform((v) => v || null),
  sort_order: z.coerce.number().int().min(0).max(9999).default(0),
  is_active: z.coerce.boolean().default(true),
});

export type CategoryAdminValues = z.infer<typeof categoryAdminSchema>;
export type CategoryAdminInput = z.input<typeof categoryAdminSchema>;

export const galleryAdminSchema = z.object({
  title_ar: z.string().trim().min(2, "أدخل العنوان بالعربية").max(160),
  title_en: z.string().trim().min(2, "أدخل العنوان بالإنجليزية").max(160),
  image_url: z.string().trim().min(1, "أضف صورة").max(500),
  section: z.enum(["showroom", "projects", "details"]).default("projects"),
  sort_order: z.coerce.number().int().min(0).max(9999).default(0),
  is_active: z.coerce.boolean().default(true),
});

export type GalleryAdminValues = z.infer<typeof galleryAdminSchema>;
export type GalleryAdminInput = z.input<typeof galleryAdminSchema>;

export const testimonialAdminSchema = z.object({
  customer_name: z.string().trim().min(2).max(60),
  city: z.union([z.string().trim().max(60), z.literal("")]).optional().transform((v) => v || null),
  rating: z.coerce.number().int().min(1).max(5),
  text_ar: z.string().trim().min(10, "النص قصير جداً").max(600),
  text_en: z.union([z.string().trim().max(600), z.literal("")]).optional().transform((v) => v || null),
  is_published: z.coerce.boolean().default(false),
  sort_order: z.coerce.number().int().min(0).max(9999).default(0),
});

export type TestimonialAdminValues = z.infer<typeof testimonialAdminSchema>;
export type TestimonialAdminInput = z.input<typeof testimonialAdminSchema>;

export const faqAdminSchema = z.object({
  question_ar: z.string().trim().min(5, "السؤال قصير جداً").max(300),
  question_en: z.string().trim().min(5).max(300),
  answer_ar: z.string().trim().min(10, "الإجابة قصيرة جداً").max(2000),
  answer_en: z.string().trim().min(10).max(2000),
  sort_order: z.coerce.number().int().min(0).max(9999).default(0),
  is_active: z.coerce.boolean().default(true),
});

export type FaqAdminValues = z.infer<typeof faqAdminSchema>;
export type FaqAdminInput = z.input<typeof faqAdminSchema>;

export const businessSettingsSchema = z.object({
  name_ar: z.string().trim().min(2).max(120),
  name_en: z.string().trim().min(2).max(120),
  tagline_ar: z.string().trim().max(200).default(""),
  tagline_en: z.string().trim().max(200).default(""),
  phone: z.string().trim().max(30).default(""),
  whatsapp: z
    .string()
    .trim()
    .max(30)
    .default("")
    .refine((v) => v === "" || /^\d{8,15}$/.test(v.replace(/[^0-9]/g, "")), "رقم واتساب غير صحيح"),
  email: z.union([z.string().trim().email("بريد غير صحيح"), z.literal("")]).default(""),
  address_ar: z.string().trim().max(300).default(""),
  address_en: z.string().trim().max(300).default(""),
  working_hours_ar: z.string().trim().max(200).default(""),
  working_hours_en: z.string().trim().max(200).default(""),
  map_url: z.union([z.string().trim().url("رابط غير صحيح"), z.literal("")]).default(""),
  facebook_url: z.union([z.string().trim().url("رابط غير صحيح"), z.literal("")]).default(""),
  instagram_url: z.union([z.string().trim().url("رابط غير صحيح"), z.literal("")]).default(""),
  tiktok_url: z.union([z.string().trim().url("رابط غير صحيح"), z.literal("")]).default(""),
});

export type BusinessSettingsValues = z.infer<typeof businessSettingsSchema>;
export type BusinessSettingsInput = z.input<typeof businessSettingsSchema>;
export type HeroSettingsValues = z.infer<typeof heroSettingsSchema>;
export type HeroSettingsInput = z.input<typeof heroSettingsSchema>;
export type AboutSettingsValues = z.infer<typeof aboutSettingsSchema>;
export type AboutSettingsInput = z.input<typeof aboutSettingsSchema>;

export const heroSettingsSchema = z.object({
  title_ar: z.string().trim().min(3).max(200),
  title_en: z.string().trim().min(3).max(200),
  subtitle_ar: z.string().trim().min(3).max(400),
  subtitle_en: z.string().trim().min(3).max(400),
  image: z.string().trim().min(1).max(500),
});

export const aboutSettingsSchema = z.object({
  title_ar: z.string().trim().min(3).max(200),
  title_en: z.string().trim().min(3).max(200),
  body_ar: z.string().trim().min(20).max(3000),
  body_en: z.string().trim().min(20).max(3000),
  workshop_image: z.string().trim().min(1).max(500),
});

// ---------- حالة النتائج الموحدة للـ Server Actions ----------

export type ActionErrorCode =
  | "NOT_CONFIGURED"
  | "RATE_LIMIT"
  | "VALIDATION"
  | "UNAUTHORIZED"
  | "UNKNOWN";

export type ActionState =
  | { status: "idle" }
  | { status: "success"; message: string; orderNumber?: string }
  | {
      status: "error";
      message: string;
      code?: ActionErrorCode;
      fieldErrors?: Record<string, string>;
    };

export const idleState: ActionState = { status: "idle" };
