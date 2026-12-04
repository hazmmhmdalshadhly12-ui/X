import { redirect } from "next/navigation";
import { Sofa, ShieldCheck } from "lucide-react";
import { LoginForm } from "@/components/admin/login-form";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getCurrentUser } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export const metadata = { title: "تسجيل الدخول" };

export default async function AdminLoginPage() {
  // مسجل بالفعل؟ إلى الرئيسية
  if (isSupabaseConfigured()) {
    const user = await getCurrentUser();
    if (user) redirect("/admin");
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden p-4">
      {/* خلفية */}
      <div
        className="absolute inset-0 bg-espresso"
        style={{
          backgroundImage:
            "radial-gradient(circle at 15% 25%, rgba(217,188,125,.14) 0, transparent 45%), radial-gradient(circle at 85% 75%, rgba(176,141,87,.16) 0, transparent 45%)",
        }}
        aria-hidden
      />

      <div className="relative w-full max-w-md">
        <div className="mb-6 text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-cream/10 text-gold">
            <Sofa className="h-8 w-8" aria-hidden />
          </span>
          <h1 className="mt-4 font-display text-2xl font-bold text-cream">لوحة تحكم معرض الشاذلي</h1>
          <p className="mt-2 flex items-center justify-center gap-1.5 text-xs font-bold text-gold">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden />
            دخول المشرفين فقط — محمي بصلاحيات قاعدة البيانات
          </p>
        </div>

        <div className="card-luxe p-6 sm:p-8">
          <LoginForm configured={isSupabaseConfigured()} />
        </div>
      </div>
    </div>
  );
}
