import { redirect } from "next/navigation";
import { Sofa, LogOut, ExternalLink } from "lucide-react";
import { getCurrentUser, getSupabaseServerClient } from "@/lib/supabase/server";
import { adminSignOutAction } from "@/actions/auth";
import { AdminSidebar } from "@/components/admin/sidebar";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const dynamic = "force-dynamic";

/**
 * حماية لوحة التحكم:
 * 1) middleware.ts (تحديث الجلسة + تحويل غير المسجلين)
 * 2) هذا الـ layout (تحقق من المستخدم ودوره على السيرفر)
 * 3) سياسات RLS على كل جدول (الحماية النهائية في قاعدة البيانات)
 */
export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!isSupabaseConfigured()) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <div className="card-luxe max-w-lg p-8 text-center">
          <h1 className="font-display text-xl font-bold text-espresso">
            لوحة التحكم تحتاج ربط Supabase
          </h1>
          <p className="mt-4 text-sm leading-7 text-ink/70">
            لم يتم ضبط متغيرات البيئة الخاصة بقاعدة البيانات بعد. راجع ملف{" "}
            <code dir="ltr" className="rounded bg-sand px-1.5 py-0.5 text-xs">
              .env.example
            </code>{" "}
            ثم اتبع خطوات دليل{" "}
            <code dir="ltr" className="rounded bg-sand px-1.5 py-0.5 text-xs">
              docs/SUPABASE_SETUP.md
            </code>{" "}
            لإنشاء المشروع وتشغيل ملفات الهجرة، ثم أنشئ حساب المشرف الأول وفق{" "}
            <code dir="ltr" className="rounded bg-sand px-1.5 py-0.5 text-xs">
              docs/ADMIN_GUIDE.md
            </code>
            .
          </p>
        </div>
      </div>
    );
  }

  const user = await getCurrentUser();
  if (!user) redirect("/admin/login");

  const supabase = await getSupabaseServerClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select("role, full_name")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "admin") {
    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <div className="card-luxe max-w-md p-8 text-center">
          <h1 className="font-display text-xl font-bold text-espresso">لا توجد صلاحيات إدارة</h1>
          <p className="mt-3 text-sm text-ink/60">
            هذا الحساب مسجل لكنه لا يملك دور «admin». راجع دليل إنشاء أول مشرف.
          </p>
          <form action={adminSignOutAction} className="mt-6">
            <button type="submit" className="btn-outline text-sm">
              تسجيل الخروج
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen">
      <AdminSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-line bg-white/80 px-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-2.5 lg:hidden">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-espresso text-gold">
              <Sofa className="h-4 w-4" aria-hidden />
            </span>
            <span className="font-display text-sm font-bold text-espresso">لوحة التحكم</span>
          </div>
          <div className="hidden items-center gap-2 text-sm font-bold text-espresso lg:flex">
            <span className="h-2 w-2 rounded-full bg-green-500" aria-hidden />
            متصل: {profile.full_name || user.email}
          </div>
          <div className="flex items-center gap-2">
            <a
              href="/ar"
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-9 items-center gap-1.5 rounded-full border border-line bg-white px-3 text-xs font-bold text-espresso transition-colors hover:border-bronze hover:text-bronze"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden />
              عرض الموقع
            </a>
            <form action={adminSignOutAction}>
              <button
                type="submit"
                className="flex h-9 items-center gap-1.5 rounded-full bg-espresso px-3 text-xs font-bold text-cream transition-colors hover:bg-bronze-dark"
              >
                <LogOut className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden />
                خروج
              </button>
            </form>
          </div>
        </header>
        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
