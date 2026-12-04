"use server";

// ============================================================
// Server Actions العامة (زوار الموقع)
// حماية: Honeypot + Turnstile (اختياري) + Rate limit على مستوى قاعدة البيانات
// ============================================================

import { getSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import {
  checkoutFormSchema,
  checkoutItemSchema,
  contactFormSchema,
  orderFormSchema,
  testimonialFormSchema,
  type ActionState,
} from "@/lib/validations";
import { z, type ZodError } from "zod";

const MIN_FILL_TIME_MS = 2000; // أقل من ثانيتين = على الأرجح بوت

function fieldErrorsOf(error: ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}

/** التحقق الاختياري من Cloudflare Turnstile */
async function verifyTurnstile(token: string | null): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return true; // غير مفعّل — تجاوز
  if (!token) return false;
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ secret, response: token }),
      cache: "no-store",
    });
    const data = (await res.json()) as { success: boolean };
    return Boolean(data.success);
  } catch {
    return false;
  }
}

/** تحقق rate limit عبر دالة قاعدة البيانات */
async function checkRateLimit(key: string, max: number, windowSeconds: number): Promise<boolean> {
  try {
    const supabase = await getSupabaseServerClient();
    const { data } = await supabase.rpc("check_rate_limit", {
      p_key: key,
      p_max: max,
      p_window_seconds: windowSeconds,
    });
    return data === true;
  } catch {
    return true; // إن تعذر الفحص لا نمنع المستخدم الحقيقي
  }
}

function isLikelyBot(website: string | undefined, formLoadedAt: string | undefined): boolean {
  if (website && website.length > 0) return true; // حقل العسل مملوء
  if (formLoadedAt) {
    const loaded = Number(formLoadedAt);
    if (Number.isFinite(loaded) && Date.now() - loaded < MIN_FILL_TIME_MS) return true;
  }
  return false;
}

// ------------------------------------------------------------
// نموذج التواصل
// ------------------------------------------------------------

export async function submitContactAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const raw = Object.fromEntries(formData.entries());

  const parsed = contactFormSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      status: "error",
      code: "VALIDATION",
      message: "تحقق من البيانات المدخلة",
      fieldErrors: fieldErrorsOf(parsed.error),
    };
  }

  const values = parsed.data;

  // بوت؟ نتجاهل بصمت ونعيد رسالة نجاح وهمية
  if (isLikelyBot(values.website, values.formLoadedAt)) {
    return { status: "success", message: "OK" };
  }

  if (!isSupabaseConfigured()) {
    return {
      status: "error",
      code: "NOT_CONFIGURED",
      message: "قاعدة البيانات غير مربوطة",
    };
  }

  const turnstileOk = await verifyTurnstile(
    (formData.get("cf-turnstile-response") as string) ?? null
  );
  if (!turnstileOk) {
    return { status: "error", message: "فشل التحقق الأمني، أعد المحاولة." };
  }

  const allowed = await checkRateLimit(`contact:${values.phone}`, 5, 3600);
  if (!allowed) {
    return {
      status: "error",
      code: "RATE_LIMIT",
      message: "أرسلت عدة رسائل خلال وقت قصير، حاول مرة أخرى بعد ساعة.",
    };
  }

  try {
    const supabase = await getSupabaseServerClient();
    const { error } = await supabase.from("messages").insert({
      name: values.name,
      phone: values.phone,
      email: values.email,
      subject: values.subject,
      body: values.message,
      locale: values.locale,
    });
    if (error) throw error;
    return { status: "success", message: "OK" };
  } catch {
    return { status: "error", message: "تعذر إرسال الرسالة، حاول مرة أخرى." };
  }
}

// ------------------------------------------------------------
// نموذج طلب عرض السعر
// ------------------------------------------------------------

export async function submitOrderAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const raw = Object.fromEntries(formData.entries());

  const parsed = orderFormSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      status: "error",
      code: "VALIDATION",
      message: "تحقق من البيانات المدخلة",
      fieldErrors: fieldErrorsOf(parsed.error),
    };
  }

  const values = parsed.data;

  if (isLikelyBot(values.website, values.formLoadedAt)) {
    return { status: "success", message: "OK" };
  }

  if (!isSupabaseConfigured()) {
    return { status: "error", code: "NOT_CONFIGURED", message: "قاعدة البيانات غير مربوطة" };
  }

  const turnstileOk = await verifyTurnstile(
    (formData.get("cf-turnstile-response") as string) ?? null
  );
  if (!turnstileOk) {
    return { status: "error", message: "فشل التحقق الأمني، أعد المحاولة." };
  }

  const allowed = await checkRateLimit(`order:${values.phone}`, 5, 3600);
  if (!allowed) {
    return {
      status: "error",
      code: "RATE_LIMIT",
      message: "أرسلت عدة طلبات خلال وقت قصير، حاول مرة أخرى بعد ساعة.",
    };
  }

  try {
    const supabase = await getSupabaseServerClient();

    // جلب بيانات المنتج إن وُجد لتوثيق اسمه في الطلب
    let productId: string | null = null;
    let productName: string | null = null;
    if (values.productSlug) {
      const { data: product } = await supabase
        .from("products")
        .select("id, name_ar, name_en")
        .eq("slug", values.productSlug)
        .maybeSingle();
      if (product) {
        productId = product.id;
        productName = values.locale === "ar" ? product.name_ar : product.name_en;
      }
    }

    const { error } = await supabase.from("orders").insert({
      customer_name: values.name,
      phone: values.phone,
      city: values.city,
      address: values.address,
      product_id: productId,
      product_name_snapshot: productName,
      notes: values.notes,
      locale: values.locale,
    });
    if (error) throw error;
    return { status: "success", message: "OK" };
  } catch {
    return { status: "error", message: "تعذر إرسال الطلب، حاول مرة أخرى." };
  }
}

// ------------------------------------------------------------
// إتمام الشراء من المتجر (سلة تسوق + دفع عند الاستلام)
// الأسعار تُقرأ من قاعدة البيانات داخل دالة ذرّية — لا يُوثق في سعر العميل
// ------------------------------------------------------------

export async function submitCartOrderAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const raw = Object.fromEntries(formData.entries());

  const parsed = checkoutFormSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      status: "error",
      code: "VALIDATION",
      message: "تحقق من البيانات المدخلة",
      fieldErrors: fieldErrorsOf(parsed.error),
    };
  }

  const values = parsed.data;

  // تحقق أصناف السلة (مرسلة كنص JSON)
  let itemsRaw: unknown;
  try {
    itemsRaw = JSON.parse(String(formData.get("items") ?? "[]"));
  } catch {
    return { status: "error", message: "السلة غير صالحة، حدّث الصفحة وحاول مرة أخرى." };
  }
  const itemsParsed = z
    .array(checkoutItemSchema)
    .min(1, "السلة فارغة — أضف منتجات أولاً")
    .max(30)
    .safeParse(itemsRaw);
  if (!itemsParsed.success) {
    return {
      status: "error",
      code: "VALIDATION",
      message: itemsParsed.error.issues[0]?.message ?? "السلة غير صالحة",
    };
  }

  if (isLikelyBot(values.website, values.formLoadedAt)) {
    return { status: "success", message: "OK" };
  }

  if (!isSupabaseConfigured()) {
    return { status: "error", code: "NOT_CONFIGURED", message: "قاعدة البيانات غير مربوطة" };
  }

  const turnstileOk = await verifyTurnstile(
    (formData.get("cf-turnstile-response") as string) ?? null
  );
  if (!turnstileOk) {
    return { status: "error", message: "فشل التحقق الأمني، أعد المحاولة." };
  }

  const allowed = await checkRateLimit(`order:${values.phone}`, 5, 3600);
  if (!allowed) {
    return {
      status: "error",
      code: "RATE_LIMIT",
      message: "أرسلت عدة طلبات خلال وقت قصير، حاول مرة أخرى بعد ساعة.",
    };
  }

  try {
    const supabase = await getSupabaseServerClient();
    const { data: order, error } = await supabase.rpc("place_store_order", {
      p_customer_name: values.name,
      p_phone: values.phone,
      p_city: values.city,
      p_address: values.address,
      p_notes: values.notes,
      p_locale: values.locale,
      p_items: itemsParsed.data.map((i) => ({ slug: i.slug, qty: i.qty })),
    });
    if (error) throw error;

    const orderNumber =
      order && typeof order === "object" && "order_number" in order
        ? String((order as { order_number?: string }).order_number ?? "")
        : "";
    return { status: "success", message: "OK", orderNumber: orderNumber || undefined };
  } catch {
    return { status: "error", message: "تعذر إتمام الطلب، حاول مرة أخرى أو تواصل معنا هاتفياً." };
  }
}

// ------------------------------------------------------------
// نموذج مشاركة رأي (يُنشر بعد موافقة الإدارة)
// ------------------------------------------------------------

export async function submitTestimonialAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const raw = Object.fromEntries(formData.entries());

  const parsed = testimonialFormSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      status: "error",
      code: "VALIDATION",
      message: "تحقق من البيانات المدخلة",
      fieldErrors: fieldErrorsOf(parsed.error),
    };
  }

  const values = parsed.data;

  if (isLikelyBot(values.website, values.formLoadedAt)) {
    return { status: "success", message: "OK" };
  }

  if (!isSupabaseConfigured()) {
    return { status: "error", code: "NOT_CONFIGURED", message: "قاعدة البيانات غير مربوطة" };
  }

  const turnstileOk = await verifyTurnstile(
    (formData.get("cf-turnstile-response") as string) ?? null
  );
  if (!turnstileOk) {
    return { status: "error", message: "فشل التحقق الأمني، أعد المحاولة." };
  }

  const allowed = await checkRateLimit("testimonial:global", 20, 3600);
  if (!allowed) {
    return { status: "error", code: "RATE_LIMIT", message: "عدد كبير من الإرسالات، حاول لاحقاً." };
  }

  try {
    const supabase = await getSupabaseServerClient();
    const { error } = await supabase.from("testimonials").insert({
      customer_name: values.customer_name,
      city: values.city,
      rating: values.rating,
      text_ar: values.text,
      text_en: null,
      is_published: false,
    });
    if (error) throw error;
    return { status: "success", message: "OK" };
  } catch {
    return { status: "error", message: "تعذر إرسال رأيك، حاول مرة أخرى." };
  }
}

// ------------------------------------------------------------
// تتبع الزيارات (بدون أي بيانات شخصية)
// ------------------------------------------------------------

export async function trackPageViewAction(path: string, locale: string): Promise<void> {
  if (!isSupabaseConfigured()) return;
  if (typeof path !== "string" || path.length > 300) return;
  if (path.startsWith("/admin")) return;
  try {
    const supabase = await getSupabaseServerClient();
    await supabase.from("page_views").insert({ path, locale: locale.slice(0, 5) });
  } catch {
    // تتبع الزيارات لا يجب أن يعطل الموقع أبداً
  }
}
