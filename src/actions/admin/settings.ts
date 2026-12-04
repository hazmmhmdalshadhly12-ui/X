"use server";

// ============================================================
// إعدادات الموقع — للمشرفين فقط
// تُحفظ في جدول site_settings (key/value jsonb)
// ============================================================

import { revalidatePath } from "next/cache";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth-guard";
import {
  aboutSettingsSchema,
  businessSettingsSchema,
  heroSettingsSchema,
} from "@/lib/validations";
import type { SiteSettings } from "@/lib/types";

export type CrudResult = { ok: true } | { ok: false; error: string };

async function guard(): Promise<CrudResult | null> {
  try {
    await requireAdmin();
    return null;
  } catch {
    return { ok: false, error: "غير مصرح — سجّل الدخول كمشرف" };
  }
}

async function upsertSetting(key: string, value: unknown): Promise<void> {
  const supabase = await getSupabaseServerClient();
  const { error } = await supabase
    .from("site_settings")
    .upsert({ key, value, updated_at: new Date().toISOString() }, { onConflict: "key" });
  if (error) throw error;
}

export async function saveBusinessSettingsAction(
  values: SiteSettings["business"]
): Promise<CrudResult> {
  const denied = await guard();
  if (denied) return denied;

  const parsed = businessSettingsSchema.safeParse(values);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "بيانات غير صالحة" };
  }
  try {
    await upsertSetting("business", parsed.data);
    revalidatePath("/", "layout");
    return { ok: true };
  } catch {
    return { ok: false, error: "تعذر حفظ بيانات النشاط" };
  }
}

export async function saveHeroSettingsAction(
  values: SiteSettings["hero"]
): Promise<CrudResult> {
  const denied = await guard();
  if (denied) return denied;

  const parsed = heroSettingsSchema.safeParse(values);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "بيانات غير صالحة" };
  }
  try {
    await upsertSetting("hero", parsed.data);
    revalidatePath("/", "layout");
    return { ok: true };
  } catch {
    return { ok: false, error: "تعذر حفظ قسم الواجهة" };
  }
}

export async function saveAboutSettingsAction(
  values: SiteSettings["about"]
): Promise<CrudResult> {
  const denied = await guard();
  if (denied) return denied;

  const parsed = aboutSettingsSchema.safeParse(values);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "بيانات غير صالحة" };
  }
  try {
    await upsertSetting("about", parsed.data);
    revalidatePath("/", "layout");
    return { ok: true };
  } catch {
    return { ok: false, error: "تعذر حفظ قسم من نحن" };
  }
}
