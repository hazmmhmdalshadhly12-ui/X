"use client";

// ============================================================
// سلة التسوق — Context + حفظ في localStorage
// آمنة من مشاكل الترطيب (hydration): تُقرأ بعد التحميل فقط
// ============================================================

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type CartItem = {
  slug: string;
  nameAr: string;
  nameEn: string;
  /** سعر الوحدة (للعرض فقط — السعر النهائي يُحسب دائماً من قاعدة البيانات) */
  price: number;
  imageUrl: string | null;
  qty: number;
};

const STORAGE_KEY = "shazly-cart-v1";
const MAX_QTY = 99;
const MAX_ITEMS = 30;

type CartContextValue = {
  /** هل تم تحميل السلة من التخزين المحلي؟ */
  ready: boolean;
  items: CartItem[];
  /** عدد القطع الإجمالي (يحسب الكميات) */
  count: number;
  /** إجمالي السعر التقديري (للعرض فقط) */
  subtotal: number;
  addItem: (item: Omit<CartItem, "qty">, qty?: number) => void;
  setQty: (slug: string, qty: number) => void;
  removeItem: (slug: string) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

function sanitize(raw: unknown): CartItem[] {
  if (!Array.isArray(raw)) return [];
  const out: CartItem[] = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== "object") continue;
    const e = entry as Record<string, unknown>;
    if (typeof e.slug !== "string" || e.slug.length === 0 || e.slug.length > 120) continue;
    if (typeof e.price !== "number" || !Number.isFinite(e.price) || e.price < 0) continue;
    const qty = typeof e.qty === "number" && Number.isFinite(e.qty) ? Math.floor(e.qty) : 1;
    if (qty < 1 || qty > MAX_QTY) continue;
    out.push({
      slug: e.slug,
      nameAr: typeof e.nameAr === "string" ? e.nameAr.slice(0, 160) : "",
      nameEn: typeof e.nameEn === "string" ? e.nameEn.slice(0, 160) : "",
      price: e.price,
      imageUrl: typeof e.imageUrl === "string" ? e.imageUrl.slice(0, 500) : null,
      qty,
    });
    if (out.length >= MAX_ITEMS) break;
  }
  return out;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);

  // تحميل السلة من التخزين المحلي بعد التحميل (لتجنب اختلاف الترطيب)
  // requestAnimationFrame: يُنفَّذ قبل أول رسم — فلا يظهر وميض للسلة الفارغة
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      try {
        const stored = window.localStorage.getItem(STORAGE_KEY);
        if (stored) setItems(sanitize(JSON.parse(stored)));
      } catch {
        // تخزين تالف → نبدأ بسلة فارغة
      }
      setReady(true);
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  // الحفظ عند كل تغيير + مزامنة بين التبويبات
  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // التخزين ممتلئ أو محجوب — لا نعطل التصفح
    }
  }, [items, ready]);

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY) return;
      try {
        setItems(sanitize(event.newValue ? JSON.parse(event.newValue) : []));
      } catch {
        // تجاهل
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const addItem = useCallback((item: Omit<CartItem, "qty">, qty = 1) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.slug === item.slug);
      if (existing) {
        return prev.map((i) =>
          i.slug === item.slug
            ? { ...i, ...item, qty: Math.min(i.qty + qty, MAX_QTY) }
            : i
        );
      }
      if (prev.length >= MAX_ITEMS) return prev;
      return [...prev, { ...item, qty: Math.min(Math.max(1, qty), MAX_QTY) }];
    });
  }, []);

  const setQty = useCallback((slug: string, qty: number) => {
    setItems((prev) =>
      qty < 1
        ? prev.filter((i) => i.slug !== slug)
        : prev.map((i) =>
            i.slug === slug ? { ...i, qty: Math.min(qty, MAX_QTY) } : i
          )
    );
  }, []);

  const removeItem = useCallback((slug: string) => {
    setItems((prev) => prev.filter((i) => i.slug !== slug));
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const value = useMemo<CartContextValue>(() => {
    const count = items.reduce((sum, i) => sum + i.qty, 0);
    const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0);
    return { ready, items, count, subtotal, addItem, setQty, removeItem, clearCart };
  }, [items, ready, addItem, setQty, removeItem, clearCart]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
