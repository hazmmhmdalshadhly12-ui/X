"use server";

import { redirect } from "next/navigation";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { adminLoginSchema, type ActionState } from "@/lib/validations";

// ============================================================
// مصادقة لوحة التحكم
// ============================================================

export async function adminSignInAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  if (!isSupabaseConfigured()) {
    return {
      status: "error",
      code: "NOT_CONFIGURED",
      message: "Supabase غير مربوط — راجع دليل الإعداد",
    };
  }

  const parsed = adminLoginSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    return {
      status: "error",
      code: "VALIDATION",
      message: "تحقق من البريد وكلمة المرور",
      fieldErrors: Object.fromEntries(
        parsed.error.issues.map((i) => [String(i.path[0]), i.message])
      ),
    };
  }

  try {
    const supabase = await getSupabaseServerClient();
    const { error } = await supabase.auth.signInWithPassword({
      email: parsed.data.email,
      password: parsed.data.password,
    });
    if (error) {
      return { status: "error", message: "بيانات الدخول غير صحيحة" };
    }

    // التأكد أن الحساب مشرف (طبقة تحقق إضافية فوق RLS)
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return { status: "error", message: "تعذر تأكيد الجلسة" };
    }
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (profile?.role !== "admin") {
      await supabase.auth.signOut();
      return { status: "error", message: "هذا الحساب ليس لديه صلاحيات إدارة" };
    }
  } catch {
    return { status: "error", message: "خطأ غير متوقع أثناء تسجيل الدخول" };
  }

  // نجاح — redirect يجب أن يكون خارج try/catch
  redirect("/admin");
}

export async function adminSignOutAction(): Promise<void> {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await getSupabaseServerClient();
      await supabase.auth.signOut();
    } catch {
      // تجاهل
    }
  }
  redirect("/admin/login");
}
