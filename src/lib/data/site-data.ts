// ============================================================
// طبقة الوصول للبيانات (Data Access Layer)
// - إذا كان Supabase مربوطاً: قراءة حقيقية من قاعدة البيانات
// - إذا لم يكن مربوطاً: استخدام المحتوى الافتراضي المطابق لـ seed.sql
// ============================================================

import { getSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import {
  demoCategories,
  demoFaqs,
  demoGallery,
  demoProducts,
  demoSettings,
  demoTestimonials,
} from "@/lib/demo-data";
import type {
  Category,
  DashboardStats,
  Faq,
  GalleryItem,
  Message,
  Order,
  OrderItem,
  Product,
  SiteSettings,
  Testimonial,
} from "@/lib/types";

const DEFAULT_SETTINGS: SiteSettings = demoSettings;

async function getSettingsMap(): Promise<Record<string, unknown>> {
  if (!isSupabaseConfigured()) return {};
  try {
    const supabase = await getSupabaseServerClient();
    const { data } = await supabase.from("site_settings").select("key, value");
    if (!data) return {};
    return Object.fromEntries(data.map((row) => [row.key, row.value]));
  } catch {
    return {};
  }
}

function mergeSettings(map: Record<string, unknown>): SiteSettings {
  return {
    business: {
      ...DEFAULT_SETTINGS.business,
      ...((map.business as Partial<SiteSettings["business"]>) ?? {}),
    },
    hero: { ...DEFAULT_SETTINGS.hero, ...((map.hero as Partial<SiteSettings["hero"]>) ?? {}) },
    about: {
      ...DEFAULT_SETTINGS.about,
      ...((map.about as Partial<SiteSettings["about"]>) ?? {}),
    },
  };
}

export async function getSiteSettings(): Promise<SiteSettings> {
  const map = await getSettingsMap();
  return mergeSettings(map);
}

export async function getCategories(onlyActive = true): Promise<Category[]> {
  if (!isSupabaseConfigured()) {
    return onlyActive ? demoCategories.filter((c) => c.is_active) : demoCategories;
  }
  try {
    const supabase = await getSupabaseServerClient();
    let query = supabase.from("categories").select("*").order("sort_order");
    if (onlyActive) query = query.eq("is_active", true);
    const { data } = await query;
    return (data as Category[]) ?? [];
  } catch {
    return onlyActive ? demoCategories.filter((c) => c.is_active) : demoCategories;
  }
}

export async function getProducts(options?: {
  categorySlug?: string;
  offersOnly?: boolean;
  featuredOnly?: boolean;
  limit?: number;
}): Promise<Product[]> {
  if (!isSupabaseConfigured()) {
    let list = demoProducts.filter((p) => p.is_active);
    if (options?.categorySlug) list = list.filter((p) => p.category_slug === options.categorySlug);
    if (options?.offersOnly) list = list.filter((p) => p.is_offer);
    if (options?.featuredOnly) list = list.filter((p) => p.featured);
    list.sort((a, b) => a.sort_order - b.sort_order);
    return options?.limit ? list.slice(0, options.limit) : list;
  }
  try {
    const supabase = await getSupabaseServerClient();
    let query = supabase
      .from("products")
      .select(
        `
        *,
        categories:category_id (slug, name_ar, name_en)
      `
      )
      .eq("is_active", true)
      .order("sort_order");
    if (options?.offersOnly) query = query.eq("is_offer", true);
    if (options?.featuredOnly) query = query.eq("featured", true);
    if (options?.limit) query = query.limit(options.limit);
    const { data } = await query;
    let list: Product[] = (data ?? []).map((row) => ({
      ...(row as Omit<Product, "category_slug" | "category_name_ar" | "category_name_en">),
      category_slug: row.categories?.slug ?? null,
      category_name_ar: row.categories?.name_ar ?? null,
      category_name_en: row.categories?.name_en ?? null,
    }));
    if (options?.categorySlug) {
      list = list.filter((p) => p.category_slug === options.categorySlug);
    }
    return list;
  } catch {
    return demoProducts;
  }
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  if (!isSupabaseConfigured()) {
    return demoProducts.find((p) => p.slug === slug && p.is_active) ?? null;
  }
  try {
    const supabase = await getSupabaseServerClient();
    const { data } = await supabase
      .from("products")
      .select("*, categories:category_id (slug, name_ar, name_en)")
      .eq("slug", slug)
      .eq("is_active", true)
      .maybeSingle();
    if (!data) return null;
    return {
      ...(data as Omit<Product, "category_slug" | "category_name_ar" | "category_name_en">),
      category_slug: data.categories?.slug ?? null,
      category_name_ar: data.categories?.name_ar ?? null,
      category_name_en: data.categories?.name_en ?? null,
    };
  } catch {
    return demoProducts.find((p) => p.slug === slug) ?? null;
  }
}

export async function getAllProductSlugs(): Promise<string[]> {
  if (!isSupabaseConfigured()) return demoProducts.filter((p) => p.is_active).map((p) => p.slug);
  try {
    const supabase = await getSupabaseServerClient();
    const { data } = await supabase
      .from("products")
      .select("slug")
      .eq("is_active", true);
    return (data ?? []).map((r) => r.slug);
  } catch {
    return demoProducts.map((p) => p.slug);
  }
}

export async function getGallery(onlyActive = true): Promise<GalleryItem[]> {
  if (!isSupabaseConfigured()) {
    return onlyActive ? demoGallery.filter((g) => g.is_active) : demoGallery;
  }
  try {
    const supabase = await getSupabaseServerClient();
    let query = supabase.from("gallery_items").select("*").order("sort_order");
    if (onlyActive) query = query.eq("is_active", true);
    const { data } = await query;
    return (data as GalleryItem[]) ?? [];
  } catch {
    return demoGallery;
  }
}

export async function getTestimonials(onlyPublished = true): Promise<Testimonial[]> {
  if (!isSupabaseConfigured()) {
    return onlyPublished ? demoTestimonials.filter((t) => t.is_published) : demoTestimonials;
  }
  try {
    const supabase = await getSupabaseServerClient();
    let query = supabase.from("testimonials").select("*").order("sort_order");
    if (onlyPublished) query = query.eq("is_published", true);
    const { data } = await query;
    return (data as Testimonial[]) ?? [];
  } catch {
    return demoTestimonials;
  }
}

export async function getFaqs(onlyActive = true): Promise<Faq[]> {
  if (!isSupabaseConfigured()) {
    return onlyActive ? demoFaqs.filter((f) => f.is_active) : demoFaqs;
  }
  try {
    const supabase = await getSupabaseServerClient();
    let query = supabase.from("faqs").select("*").order("sort_order");
    if (onlyActive) query = query.eq("is_active", true);
    const { data } = await query;
    return (data as Faq[]) ?? [];
  } catch {
    return demoFaqs;
  }
}

// ============================================================
// دوال خاصة بلوحة التحكم (تتطلب جلسة مشرف — تحميها RLS)
// ============================================================

export async function getAdminStats(): Promise<DashboardStats> {
  const empty: DashboardStats = {
    unreadMessages: 0,
    newOrders: 0,
    totalOrders: 0,
    productsCount: 0,
    galleryCount: 0,
    pendingTestimonials: 0,
    views7d: 0,
    views30d: 0,
    recentOrders: [],
    recentMessages: [],
  };
  if (!isSupabaseConfigured()) return empty;
  try {
    const supabase = await getSupabaseServerClient();
    const since7 = new Date(Date.now() - 7 * 864e5).toISOString();
    const since30 = new Date(Date.now() - 30 * 864e5).toISOString();

    const [
      unreadMsg,
      newOrd,
      totalOrd,
      products,
      gallery,
      testimonials,
      views7,
      views30,
      recentOrders,
      recentMessages,
    ] = await Promise.all([
      supabase.from("messages").select("id", { count: "exact", head: true }).eq("is_read", false),
      supabase.from("orders").select("id", { count: "exact", head: true }).eq("status", "new"),
      supabase.from("orders").select("id", { count: "exact", head: true }),
      supabase.from("products").select("id", { count: "exact", head: true }),
      supabase.from("gallery_items").select("id", { count: "exact", head: true }),
      supabase.from("testimonials").select("id", { count: "exact", head: true }).eq("is_published", false),
      supabase.from("page_views").select("id", { count: "exact", head: true }).gte("created_at", since7),
      supabase.from("page_views").select("id", { count: "exact", head: true }).gte("created_at", since30),
      supabase.from("orders").select("*").order("created_at", { ascending: false }).limit(6),
      supabase.from("messages").select("*").order("created_at", { ascending: false }).limit(6),
    ]);

    return {
      unreadMessages: unreadMsg.count ?? 0,
      newOrders: newOrd.count ?? 0,
      totalOrders: totalOrd.count ?? 0,
      productsCount: products.count ?? 0,
      galleryCount: gallery.count ?? 0,
      pendingTestimonials: testimonials.count ?? 0,
      views7d: views7.count ?? 0,
      views30d: views30.count ?? 0,
      recentOrders: (recentOrders.data as Order[]) ?? [],
      recentMessages: (recentMessages.data as Message[]) ?? [],
    };
  } catch {
    return empty;
  }
}

export async function getAdminProducts(): Promise<Product[]> {
  if (!isSupabaseConfigured()) return demoProducts;
  try {
    const supabase = await getSupabaseServerClient();
    const { data } = await supabase
      .from("products")
      .select("*, categories:category_id (slug, name_ar, name_en)")
      .order("sort_order");
    return (data ?? []).map((row) => ({
      ...(row as Omit<Product, "category_slug" | "category_name_ar" | "category_name_en">),
      category_slug: row.categories?.slug ?? null,
      category_name_ar: row.categories?.name_ar ?? null,
      category_name_en: row.categories?.name_en ?? null,
    }));
  } catch {
    return demoProducts;
  }
}

export async function getAdminMessages(): Promise<Message[]> {
  if (!isSupabaseConfigured()) return [];
  try {
    const supabase = await getSupabaseServerClient();
    const { data } = await supabase
      .from("messages")
      .select("*")
      .order("created_at", { ascending: false });
    return (data as Message[]) ?? [];
  } catch {
    return [];
  }
}

export async function getAdminOrders(): Promise<Order[]> {
  if (!isSupabaseConfigured()) return [];
  try {
    const supabase = await getSupabaseServerClient();
    const { data: orders } = await supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false });
    if (!orders || orders.length === 0) return [];

    // جلب أصناف المتجر المرتبطة (إن وُجد جدول order_items بعد هجرة 00003)
    const grouped = new Map<string, OrderItem[]>();
    try {
      const { data: items, error: itemsError } = await supabase
        .from("order_items")
        .select("*")
        .in("order_id", orders.map((o: Order) => o.id));
      if (!itemsError && items) {
        for (const item of items as OrderItem[]) {
          const list = grouped.get(item.order_id) ?? [];
          list.push(item);
          grouped.set(item.order_id, list);
        }
      }
    } catch {
      // الجدول غير موجود بعد — طلبات بلا أصناف
    }

    return (orders as Order[]).map((o) => ({
      ...o,
      items: grouped.get(o.id) ?? [],
    }));
  } catch {
    return [];
  }
}
