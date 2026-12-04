"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sofa, X, Menu } from "lucide-react";
import {
  LayoutDashboard,
  Package,
  Shapes,
  Images,
  MessageSquareQuote,
  CircleHelp,
  Mail,
  ClipboardList,
  Settings,
} from "lucide-react";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/admin", label: "الرئيسية", Icon: LayoutDashboard, exact: true },
  { href: "/admin/products", label: "المنتجات والعروض", Icon: Package },
  { href: "/admin/categories", label: "التصنيفات", Icon: Shapes },
  { href: "/admin/gallery", label: "معرض الأعمال", Icon: Images },
  { href: "/admin/testimonials", label: "آراء العملاء", Icon: MessageSquareQuote },
  { href: "/admin/faq", label: "الأسئلة الشائعة", Icon: CircleHelp },
  { href: "/admin/messages", label: "الرسائل", Icon: Mail },
  { href: "/admin/orders", label: "الطلبات", Icon: ClipboardList },
  { href: "/admin/settings", label: "إعدادات الموقع", Icon: Settings },
];

/** الشريط الجانبي للوحة التحكم (ثابت على الشاشات الكبيرة + قائمة منسدلة على الهاتف) */
export function AdminSidebar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname.startsWith(href);

  const nav = (
    <nav className="flex flex-1 flex-col gap-1 overflow-y-auto p-3" aria-label="قائمة الإدارة">
      {LINKS.map(({ href, label, Icon, exact }) => (
        <Link
          key={href}
          href={href}
          onClick={() => setOpen(false)}
          className={cn(
            "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-bold transition-colors",
            isActive(href, exact)
              ? "bg-bronze text-white shadow-(--shadow-card)"
              : "text-cream/70 hover:bg-cream/10 hover:text-cream"
          )}
          aria-current={isActive(href, exact) ? "page" : undefined}
        >
          <Icon className="h-4.5 w-4.5 shrink-0" aria-hidden />
          {label}
        </Link>
      ))}
    </nav>
  );

  return (
    <>
      {/* الهاتف: زر القائمة */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-5 start-5 z-50 flex h-12 w-12 items-center justify-center rounded-full bg-espresso text-cream shadow-(--shadow-lift) lg:hidden"
        aria-label="فتح القائمة"
      >
        <Menu className="h-5 w-5" aria-hidden />
      </button>

      {/* سطح المكتب */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col bg-espresso lg:flex">
        <div className="flex items-center gap-2.5 px-5 py-5">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-cream/10 text-gold">
            <Sofa className="h-5 w-5" aria-hidden />
          </span>
          <div className="leading-tight">
            <span className="block font-display text-base font-bold text-cream">لوحة التحكم</span>
            <span className="block text-[11px] text-gold">معرض الشاذلي</span>
          </div>
        </div>
        {nav}
      </aside>

      {/* الهاتف: درج جانبي */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
          <div
            className="absolute inset-0 bg-espresso/60 backdrop-blur-sm"
            onClick={() => setOpen(false)}
            aria-hidden
          />
          <aside className="absolute inset-y-0 start-0 flex w-72 flex-col bg-espresso shadow-(--shadow-lift)">
            <div className="flex items-center justify-between px-5 py-5">
              <div className="flex items-center gap-2.5">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-cream/10 text-gold">
                  <Sofa className="h-5 w-5" aria-hidden />
                </span>
                <span className="font-display text-base font-bold text-cream">لوحة التحكم</span>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-cream/10 text-cream"
                aria-label="إغلاق القائمة"
              >
                <X className="h-4 w-4" aria-hidden />
              </button>
            </div>
            {nav}
          </aside>
        </div>
      )}
    </>
  );
}
