"use server";

// ============================================================
// رفع الصور إلى Supabase Storage (دلو media) — للمشرفين فقط
// التحقق من النوع والحجم + التحقق من الصلاحية على السيرفر
// وتُفرض السياسات مرة أخرى على مستوى Storage RLS
// ============================================================

import { randomUUID } from "crypto";
import { revalidatePath } from "next/cache";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth-guard";

const MAX_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];

const FOLDER_PATTERN = /^[a-z0-9-]+$/;

export type UploadResult = { ok: true; url: string } | { ok: false; error: string };

export async function uploadImageAction(formData: FormData): Promise<UploadResult> {
  try {
    await requireAdmin();
  } catch {
    return { ok: false, error: "غير مصرح لك برفع الصور" };
  }

  const file = formData.get("file");
  const folder = String(formData.get("folder") ?? "misc");

  if (!(file instanceof File)) {
    return { ok: false, error: "لم يتم اختيار ملف" };
  }
  if (!ALLOWED_TYPES.includes(file.type)) {
    return { ok: false, error: "صيغة الصورة غير مدعومة (JPG / PNG / WebP / AVIF فقط)" };
  }
  if (file.size > MAX_SIZE) {
    return { ok: false, error: "حجم الصورة أكبر من 5 ميجابايت" };
  }
  if (!FOLDER_PATTERN.test(folder)) {
    return { ok: false, error: "مجلد غير صالح" };
  }

  try {
    const supabase = await getSupabaseServerClient();
    const ext = file.type === "image/jpeg" ? "jpg" : file.type.split("/")[1];
    const path = `${folder}/${Date.now()}-${randomUUID().slice(0, 8)}.${ext}`;

    const { error } = await supabase.storage
      .from("media")
      .upload(path, file, { contentType: file.type, upsert: false });
    if (error) throw error;

    const { data } = supabase.storage.from("media").getPublicUrl(path);

    revalidatePath("/", "layout");
    return { ok: true, url: data.publicUrl };
  } catch (err) {
    const message = err instanceof Error ? err.message : "تعذر رفع الصورة";
    return { ok: false, error: message };
  }
}
