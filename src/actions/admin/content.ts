"use server";

// ============================================================
// عمليات CRUD للمحتوى — للمشرفين فقط (تحقق مزدوج: هنا + RLS)
// ============================================================

import { revalidatePath } from "next/cache";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth-guard";
import {
  categoryAdminSchema,
  faqAdminSchema,
  galleryAdminSchema,
  productAdminSchema,
  testimonialAdminSchema,
  type CategoryAdminValues,
  type FaqAdminValues,
  type GalleryAdminValues,
  type ProductAdminValues,
  type TestimonialAdminValues,
} from "@/lib/validations";

export type CrudResult = { ok: true } | { ok: false; error: string };

async function guard(): Promise<CrudResult | null> {
  try {
    await requireAdmin();
    return null;
  } catch {
    return { ok: false, error: "غير مصرح — سجّل الدخول كمشرف" };
  }
}

function fail(err: unknown, fallback: string): CrudResult {
  if (err && typeof err === "object" && "message" in err) {
    const msg = String((err as { message: unknown }).message);
    if (msg.includes("duplicate key")) {
      return { ok: false, error: "القيمة مكررة (تأكد أن المعرف slug غير مستخدم)" };
    }
  }
  return { ok: false, error: fallback };
}

function refreshAll() {
  revalidatePath("/", "layout");
}

// ------------------------------------------------------------
// المنتجات
// ------------------------------------------------------------

export async function saveProductAction(
  values: ProductAdminValues,
  id?: string
): Promise<CrudResult> {
  const denied = await guard();
  if (denied) return denied;

  const parsed = productAdminSchema.safeParse(values);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "بيانات غير صالحة" };
  }
  const v = parsed.data;

  try {
    const supabase = await getSupabaseServerClient();
    const payload = {
      slug: v.slug,
      category_id: v.category_id,
      name_ar: v.name_ar,
      name_en: v.name_en,
      description_ar: v.description_ar,
      description_en: v.description_en,
      price: v.price,
      is_offer: v.is_offer,
      offer_tag_ar: v.offer_tag_ar,
      offer_tag_en: v.offer_tag_en,
      features: v.features,
      images: v.images,
      featured: v.featured,
      is_active: v.is_active,
      sort_order: v.sort_order,
    };
    const { error } = id
      ? await supabase.from("products").update(payload).eq("id", id)
      : await supabase.from("products").insert(payload);
    if (error) throw error;
    refreshAll();
    return { ok: true };
  } catch (err) {
    return fail(err, "تعذر حفظ المنتج");
  }
}

export async function deleteProductAction(id: string): Promise<CrudResult> {
  const denied = await guard();
  if (denied) return denied;
  try {
    const supabase = await getSupabaseServerClient();
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) throw error;
    refreshAll();
    return { ok: true };
  } catch (err) {
    return fail(err, "تعذر حذف المنتج");
  }
}

export async function toggleProductFlagAction(
  id: string,
  field: "is_active" | "featured" | "is_offer",
  value: boolean
): Promise<CrudResult> {
  const denied = await guard();
  if (denied) return denied;
  try {
    const supabase = await getSupabaseServerClient();
    const { error } = await supabase
      .from("products")
      .update({ [field]: value })
      .eq("id", id);
    if (error) throw error;
    refreshAll();
    return { ok: true };
  } catch (err) {
    return fail(err, "تعذر تحديث المنتج");
  }
}

// ------------------------------------------------------------
// التصنيفات
// ------------------------------------------------------------

export async function saveCategoryAction(
  values: CategoryAdminValues,
  id?: string
): Promise<CrudResult> {
  const denied = await guard();
  if (denied) return denied;

  const parsed = categoryAdminSchema.safeParse(values);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "بيانات غير صالحة" };
  }

  try {
    const supabase = await getSupabaseServerClient();
    const { error } = id
      ? await supabase.from("categories").update(parsed.data).eq("id", id)
      : await supabase.from("categories").insert(parsed.data);
    if (error) throw error;
    refreshAll();
    return { ok: true };
  } catch (err) {
    return fail(err, "تعذر حفظ التصنيف");
  }
}

export async function deleteCategoryAction(id: string): Promise<CrudResult> {
  const denied = await guard();
  if (denied) return denied;
  try {
    const supabase = await getSupabaseServerClient();
    const { error } = await supabase.from("categories").delete().eq("id", id);
    if (error) throw error;
    refreshAll();
    return { ok: true };
  } catch (err) {
    return fail(err, "تعذر حذف التصنيف");
  }
}

// ------------------------------------------------------------
// معرض الأعمال
// ------------------------------------------------------------

export async function saveGalleryAction(
  values: GalleryAdminValues,
  id?: string
): Promise<CrudResult> {
  const denied = await guard();
  if (denied) return denied;

  const parsed = galleryAdminSchema.safeParse(values);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "بيانات غير صالحة" };
  }

  try {
    const supabase = await getSupabaseServerClient();
    const { error } = id
      ? await supabase.from("gallery_items").update(parsed.data).eq("id", id)
      : await supabase.from("gallery_items").insert(parsed.data);
    if (error) throw error;
    refreshAll();
    return { ok: true };
  } catch (err) {
    return fail(err, "تعذر حفظ الصورة");
  }
}

export async function deleteGalleryAction(id: string): Promise<CrudResult> {
  const denied = await guard();
  if (denied) return denied;
  try {
    const supabase = await getSupabaseServerClient();
    const { error } = await supabase.from("gallery_items").delete().eq("id", id);
    if (error) throw error;
    refreshAll();
    return { ok: true };
  } catch (err) {
    return fail(err, "تعذر حذف الصورة");
  }
}

// ------------------------------------------------------------
// آراء العملاء
// ------------------------------------------------------------

export async function saveTestimonialAction(
  values: TestimonialAdminValues,
  id?: string
): Promise<CrudResult> {
  const denied = await guard();
  if (denied) return denied;

  const parsed = testimonialAdminSchema.safeParse(values);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "بيانات غير صالحة" };
  }

  try {
    const supabase = await getSupabaseServerClient();
    const { error } = id
      ? await supabase.from("testimonials").update(parsed.data).eq("id", id)
      : await supabase.from("testimonials").insert(parsed.data);
    if (error) throw error;
    refreshAll();
    return { ok: true };
  } catch (err) {
    return fail(err, "تعذر حفظ الرأي");
  }
}

export async function deleteTestimonialAction(id: string): Promise<CrudResult> {
  const denied = await guard();
  if (denied) return denied;
  try {
    const supabase = await getSupabaseServerClient();
    const { error } = await supabase.from("testimonials").delete().eq("id", id);
    if (error) throw error;
    refreshAll();
    return { ok: true };
  } catch (err) {
    return fail(err, "تعذر حذف الرأي");
  }
}

export async function toggleTestimonialPublishAction(
  id: string,
  value: boolean
): Promise<CrudResult> {
  const denied = await guard();
  if (denied) return denied;
  try {
    const supabase = await getSupabaseServerClient();
    const { error } = await supabase
      .from("testimonials")
      .update({ is_published: value })
      .eq("id", id);
    if (error) throw error;
    refreshAll();
    return { ok: true };
  } catch (err) {
    return fail(err, "تعذر تحديث حالة النشر");
  }
}

// ------------------------------------------------------------
// الأسئلة الشائعة
// ------------------------------------------------------------

export async function saveFaqAction(values: FaqAdminValues, id?: string): Promise<CrudResult> {
  const denied = await guard();
  if (denied) return denied;

  const parsed = faqAdminSchema.safeParse(values);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "بيانات غير صالحة" };
  }

  try {
    const supabase = await getSupabaseServerClient();
    const { error } = id
      ? await supabase.from("faqs").update(parsed.data).eq("id", id)
      : await supabase.from("faqs").insert(parsed.data);
    if (error) throw error;
    refreshAll();
    return { ok: true };
  } catch (err) {
    return fail(err, "تعذر حفظ السؤال");
  }
}

export async function deleteFaqAction(id: string): Promise<CrudResult> {
  const denied = await guard();
  if (denied) return denied;
  try {
    const supabase = await getSupabaseServerClient();
    const { error } = await supabase.from("faqs").delete().eq("id", id);
    if (error) throw error;
    refreshAll();
    return { ok: true };
  } catch (err) {
    return fail(err, "تعذر حذف السؤال");
  }
}
