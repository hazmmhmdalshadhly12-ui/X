import createMiddleware from "next-intl/middleware";
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { routing } from "@/i18n/routing";
import { SUPABASE_URL, SUPABASE_ANON_KEY, isSupabaseConfigured } from "@/lib/supabase/config";

const handleI18nRouting = createMiddleware(routing);

const ADMIN_PATH = /^\/admin(\/|$)/;
const ADMIN_LOGIN_PATH = "/admin/login";

/**
 * Middleware مركّب:
 * 1) مسارات /admin → تحديث جلسة Supabase + حماية الصفحات (يُعاد التحقق داخل الصفحات أيضاً)
 * 2) بقية المسارات → توجيه اللغات (next-intl)
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (ADMIN_PATH.test(pathname)) {
    let response = NextResponse.next({ request });

    if (isSupabaseConfigured()) {
      const supabase = createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
        cookies: {
          getAll() {
            return request.cookies.getAll();
          },
          setAll(cookiesToSet) {
            for (const { name, value } of cookiesToSet) {
              request.cookies.set(name, value);
            }
            response = NextResponse.next({ request });
            for (const { name, value, options } of cookiesToSet) {
              response.cookies.set(name, value, options);
            }
          },
        },
      });

      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!user && pathname !== ADMIN_LOGIN_PATH) {
          const redirectUrl = request.nextUrl.clone();
          redirectUrl.pathname = ADMIN_LOGIN_PATH;
          redirectUrl.search = "";
          redirectUrl.searchParams.set("next", pathname);
          return NextResponse.redirect(redirectUrl);
        }

        if (user && pathname === ADMIN_LOGIN_PATH) {
          const redirectUrl = request.nextUrl.clone();
          redirectUrl.pathname = "/admin";
          redirectUrl.search = "";
          return NextResponse.redirect(redirectUrl);
        }
      } catch {
        // في حال فشل التحقق نترك الحماية لطبقة الـ layout
      }
    }

    return response;
  }

  return handleI18nRouting(request);
}

export const config = {
  // كل المسارات ما عدا الملفات الثابتة و api
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
