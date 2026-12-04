// ============================================================
// Supabase — إعداد العملاء (Browser / Server)
// لا يوجد أي مفتاح سري هنا: anon key فقط + محمية بـ RLS
// ============================================================

export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

/** هل تم ربط Supabase عبر متغيرات البيئة؟ */
export function isSupabaseConfigured(): boolean {
  return (
    SUPABASE_URL.startsWith("http") &&
    SUPABASE_ANON_KEY.length > 20 &&
    /supabase\.(co|in|net)/.test(SUPABASE_URL)
  );
}
