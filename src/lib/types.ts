// ============================================================
// أنواع البيانات — متطابقة مع مخطط قاعدة بيانات Supabase
// ============================================================

export type ProductImage = {
  url: string;
  alt: string;
};

export type ProductFeature = {
  ar: string;
  en: string;
};

export type Category = {
  id: string;
  slug: string;
  name_ar: string;
  name_en: string;
  description_ar: string | null;
  description_en: string | null;
  image_url: string | null;
  sort_order: number;
  is_active: boolean;
};

export type Product = {
  id: string;
  slug: string;
  category_id: string | null;
  category_slug?: string | null;
  category_name_ar?: string | null;
  category_name_en?: string | null;
  name_ar: string;
  name_en: string;
  description_ar: string | null;
  description_en: string | null;
  price: number | null;
  is_offer: boolean;
  offer_tag_ar: string | null;
  offer_tag_en: string | null;
  features: ProductFeature[];
  images: ProductImage[];
  featured: boolean;
  is_active: boolean;
  sort_order: number;
  created_at: string;
};

export type GalleryItem = {
  id: string;
  title_ar: string;
  title_en: string;
  image_url: string;
  section: string;
  sort_order: number;
  is_active: boolean;
};

export type Testimonial = {
  id: string;
  customer_name: string;
  city: string | null;
  rating: number;
  text_ar: string;
  text_en: string | null;
  is_published: boolean;
  sort_order: number;
  created_at: string;
};

export type Faq = {
  id: string;
  question_ar: string;
  question_en: string;
  answer_ar: string;
  answer_en: string;
  sort_order: number;
  is_active: boolean;
};

export type Message = {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  subject: string | null;
  body: string;
  locale: string;
  is_read: boolean;
  created_at: string;
};

export type OrderStatus = "new" | "contacted" | "confirmed" | "delivered" | "cancelled";

/** صنف داخل طلب متجر */
export type OrderItem = {
  id: string;
  order_id: string;
  product_id: string | null;
  product_name_snapshot: string;
  unit_price: number;
  quantity: number;
  line_total: number;
  created_at: string;
};

export type Order = {
  id: string;
  customer_name: string;
  phone: string;
  city: string | null;
  address: string | null;
  product_id: string | null;
  product_name_snapshot: string | null;
  notes: string | null;
  locale: string;
  status: OrderStatus;
  created_at: string;
  updated_at: string;
  /** حقول المتجر (هجرة 00003) — قد تكون غائبة في طلبات عروض الأسعار القديمة */
  order_number?: string | null;
  total_amount?: number | null;
  payment_method?: "quote" | "cod" | null;
  source?: "quote" | "store" | null;
  items?: OrderItem[];
};

// ---------- إعدادات الموقع (site_settings.value jsonb) ----------

export type BusinessSettings = {
  name_ar: string;
  name_en: string;
  tagline_ar: string;
  tagline_en: string;
  phone: string;
  whatsapp: string;
  email: string;
  address_ar: string;
  address_en: string;
  working_hours_ar: string;
  working_hours_en: string;
  map_url: string;
  facebook_url: string;
  instagram_url: string;
  tiktok_url: string;
};

export type HeroSettings = {
  title_ar: string;
  title_en: string;
  subtitle_ar: string;
  subtitle_en: string;
  image: string;
};

export type AboutSettings = {
  title_ar: string;
  title_en: string;
  body_ar: string;
  body_en: string;
  workshop_image: string;
};

export type SiteSettings = {
  business: BusinessSettings;
  hero: HeroSettings;
  about: AboutSettings;
};

// ---------- إحصائيات لوحة التحكم ----------

export type DashboardStats = {
  unreadMessages: number;
  newOrders: number;
  totalOrders: number;
  productsCount: number;
  galleryCount: number;
  pendingTestimonials: number;
  views7d: number;
  views30d: number;
  recentOrders: Order[];
  recentMessages: Message[];
};
