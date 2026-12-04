import { getCurrentUser } from "@/lib/supabase/server";
import { getSupabaseServerClient } from "@/lib/supabase/server";

/**
 * تحقق صلاحيات المشرف في الـ Server Actions (طبقة إضافية فوق RLS)
 * ترمي استثناء عند عدم الصلاحية — تُلتقط في الـ action وتعاد كحالة خطأ
 */
export async function requireAdmin() {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error("UNAUTHORIZED");
  }
  const supabase = await getSupabaseServerClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();
  if (error || data?.role !== "admin") {
    throw new Error("FORBIDDEN");
  }
  return user;
}
