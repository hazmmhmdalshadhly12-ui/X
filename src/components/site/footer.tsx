import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Phone, Mail, MapPin, Clock, Sofa, MessageCircle } from "lucide-react";
import { FacebookIcon, InstagramIcon } from "@/components/site/social-icons";
import type { BusinessSettings, Category } from "@/lib/types";
import { telLink, whatsappLink } from "@/lib/utils";

export function SiteFooter({
  business,
  categories,
}: {
  business: BusinessSettings;
  categories: Category[];
}) {
  const t = useTranslations("footer");
  const nav = useTranslations("nav");
  const locale = useLocale();

  const year = new Date().getFullYear();
  const name = locale === "ar" ? business.name_ar : business.name_en;

  const socials = [
    { url: business.facebook_url, Icon: FacebookIcon, label: "Facebook" },
    { url: business.instagram_url, Icon: InstagramIcon, label: "Instagram" },
    { url: business.whatsapp, Icon: MessageCircle, label: "WhatsApp" },
  ].filter((s) => s.url);

  return (
    <footer className="bg-espresso text-cream/80">
      <div className="container-luxe grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-4">
        {/* نبذة */}
        <div>
          <div className="mb-4 flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-cream/10 text-gold">
              <Sofa className="h-5 w-5" aria-hidden />
            </span>
            <span className="font-display text-lg font-bold text-cream">{name}</span>
          </div>
          <p className="text-sm leading-7">{t("about")}</p>
          {socials.length > 0 && (
            <div className="mt-5 flex items-center gap-2">
              {socials.map(({ url, Icon, label }) => (
                <a
                  key={label}
                  href={label === "WhatsApp" ? whatsappLink(url!) : url!}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-cream/10 text-cream/80 transition-colors hover:bg-bronze hover:text-white"
                >
                  <Icon className="h-4 w-4" aria-hidden />
                </a>
              ))}
            </div>
          )}
        </div>

        {/* روابط سريعة */}
        <nav aria-label={t("quickLinks")}>
          <h3 className="mb-4 font-display text-base font-bold text-gold">{t("quickLinks")}</h3>
          <ul className="space-y-2.5 text-sm">
            {[
              { href: "/", label: nav("home") },
              { href: "/products", label: nav("products") },
              { href: "/gallery", label: nav("gallery") },
              { href: "/testimonials", label: nav("testimonials") },
              { href: "/about", label: nav("about") },
              { href: "/faq", label: nav("faq") },
              { href: "/contact", label: nav("contact") },
              { href: "/order", label: nav("order") },
            ].map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="transition-colors hover:text-gold">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* التصنيفات */}
        <nav aria-label={t("ourCategories")}>
          <h3 className="mb-4 font-display text-base font-bold text-gold">{t("ourCategories")}</h3>
          <ul className="space-y-2.5 text-sm">
            {categories.slice(0, 6).map((c) => (
              <li key={c.id}>
                <Link
                  href={{ pathname: "/products", query: { category: c.slug } }}
                  className="transition-colors hover:text-gold"
                >
                  {locale === "ar" ? c.name_ar : c.name_en}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* التواصل */}
        <div>
          <h3 className="mb-4 font-display text-base font-bold text-gold">{t("contactUs")}</h3>
          <ul className="space-y-3 text-sm">
            {business.phone && (
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-gold" aria-hidden />
                <a href={telLink(business.phone)} dir="ltr" className="hover:text-gold">
                  {business.phone}
                </a>
              </li>
            )}
            {business.email && (
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-gold" aria-hidden />
                <a href={`mailto:${business.email}`} className="hover:text-gold">
                  {business.email}
                </a>
              </li>
            )}
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden />
              <span>{locale === "ar" ? business.address_ar : business.address_en}</span>
            </li>
            <li className="flex items-start gap-2.5">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden />
              <span>{locale === "ar" ? business.working_hours_ar : business.working_hours_en}</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-cream/10">
        <div className="container-luxe flex flex-col items-center justify-between gap-3 py-5 text-xs sm:flex-row">
          <p>
            © {year} {name} — {t("rights")}
          </p>
          <div className="flex items-center gap-4">
            <Link href="/privacy" className="hover:text-gold">
              {t("privacy")}
            </Link>
            <Link href="/terms" className="hover:text-gold">
              {t("terms")}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
