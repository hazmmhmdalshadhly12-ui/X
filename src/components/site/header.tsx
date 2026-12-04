"use client";

import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { Menu, X, Phone, Sofa, Globe } from "lucide-react";
import { cn, telLink } from "@/lib/utils";
import { CartButton } from "./cart-button";

const NAV_ITEMS = [
  { href: "/", key: "home" },
  { href: "/products", key: "products" },
  { href: "/gallery", key: "gallery" },
  { href: "/testimonials", key: "testimonials" },
  { href: "/about", key: "about" },
  { href: "/faq", key: "faq" },
  { href: "/contact", key: "contact" },
] as const;

export function SiteHeader({ businessName, phone }: { businessName: string; phone: string }) {
  const t = useTranslations("nav");
  const common = useTranslations("common");
  const locale = useLocale();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // قفل تمرير الصفحة عند فتح قائمة الموبايل
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const otherLocale = locale === "ar" ? "en" : "ar";

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full border-b transition-all duration-300",
        scrolled
          ? "border-line bg-cream/90 shadow-(--shadow-card) backdrop-blur-md"
          : "border-transparent bg-cream"
      )}
    >
      <div className="container-luxe flex h-18 items-center justify-between gap-4">
        {/* الشعار */}
        <Link href="/" className="flex items-center gap-2.5" aria-label={businessName}>
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-espresso text-gold">
            <Sofa className="h-5 w-5" aria-hidden />
          </span>
          <span className="max-w-45 text-start leading-tight">
            <span className="block truncate font-display text-lg font-bold text-espresso">
              {businessName}
            </span>
            <span className="block text-[11px] font-bold tracking-wide text-bronze">
              {locale === "ar" ? "أثاث كلاسيكي راقٍ" : "Classic Luxury Furniture"}
            </span>
          </span>
        </Link>

        {/* روابط سطح المكتب */}
        <nav className="hidden items-center gap-6 lg:flex" aria-label={t("menu")}>
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.key}
              href={item.href}
              className="nav-link"
              data-active={pathname === item.href}
            >
              {t(item.key)}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {/* سلة التسوق */}
          <CartButton />

          {/* تبديل اللغة */}
          <Link
            href={pathname}
            locale={otherLocale}
            className="flex h-10 items-center gap-1.5 rounded-full border border-line bg-white px-3 text-xs font-bold text-espresso transition-colors hover:border-bronze hover:text-bronze"
            aria-label={locale === "ar" ? "English" : "العربية"}
          >
            <Globe className="h-4 w-4" aria-hidden />
            {otherLocale === "ar" ? "ع" : "EN"}
          </Link>

          {phone ? (
            <a
              href={telLink(phone)}
              className="hidden h-10 items-center gap-2 rounded-full bg-espresso px-4 text-xs font-bold text-cream transition-colors hover:bg-bronze-dark sm:flex"
              dir="ltr"
            >
              <Phone className="h-4 w-4" aria-hidden />
              {phone}
            </a>
          ) : (
            <Link
              href="/order"
              className="hidden h-10 items-center rounded-full bg-bronze px-5 text-xs font-bold text-white transition-colors hover:bg-bronze-dark sm:flex"
            >
              {common("orderNow")}
            </Link>
          )}

          {/* زر القائمة للهاتف */}
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-line bg-white text-espresso lg:hidden"
            aria-expanded={open}
            aria-label={open ? t("close") : t("menu")}
          >
            {open ? <X className="h-5 w-5" aria-hidden /> : <Menu className="h-5 w-5" aria-hidden />}
          </button>
        </div>
      </div>

      {/* قائمة الهاتف */}
      <div
        className={cn(
          "fixed inset-x-0 top-18 z-40 origin-top border-b border-line bg-cream shadow-(--shadow-lift) transition-all duration-300 lg:hidden",
          open ? "visible opacity-100" : "invisible -translate-y-3 opacity-0"
        )}
      >
        <nav className="container-luxe flex flex-col py-4" aria-label={t("menu")}>
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.key}
              href={item.href}
              onClick={() => setOpen(false)}
              className="border-b border-line/60 py-3.5 text-base font-bold text-espresso last:border-0 hover:text-bronze"
              data-active={pathname === item.href}
            >
              {t(item.key)}
            </Link>
          ))}
          <Link
            href="/cart"
            onClick={() => setOpen(false)}
            className="btn-bronze mt-3 w-full"
          >
            {t("cart")}
          </Link>
          <Link
            href="/order"
            onClick={() => setOpen(false)}
            className="btn-outline w-full"
          >
            {common("orderNow")}
          </Link>
        </nav>
      </div>
    </header>
  );
}
