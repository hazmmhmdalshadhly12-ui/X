import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";
import { Mail, MapPin, MessageCircle, Phone, Clock } from "lucide-react";
import { FacebookIcon, InstagramIcon } from "@/components/site/social-icons";
import { getSiteSettings } from "@/lib/data/site-data";
import { ContactForm } from "@/components/site/contact-form";
import { Reveal } from "@/components/site/reveal";
import { telLink, whatsappLink } from "@/lib/utils";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations("contact");
  return { title: t("title"), description: t("subtitle") };
}

export default async function ContactPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("contact");
  const settings = await getSiteSettings();
  const b = settings.business;
  const isAr = locale === "ar";

  const contactCards = [
    b.phone && { Icon: Phone, label: t("phone"), value: b.phone, href: telLink(b.phone), ltr: true },
    b.whatsapp && {
      Icon: MessageCircle,
      label: t("whatsapp"),
      value: b.whatsapp,
      href: whatsappLink(b.whatsapp),
      ltr: true,
    },
    b.email && {
      Icon: Mail,
      label: t("email"),
      value: b.email,
      href: `mailto:${b.email}`,
      ltr: true,
    },
    (b.address_ar || b.address_en) && {
      Icon: MapPin,
      label: t("address"),
      value: isAr ? b.address_ar : b.address_en,
    },
    (b.working_hours_ar || b.working_hours_en) && {
      Icon: Clock,
      label: t("hours"),
      value: isAr ? b.working_hours_ar : b.working_hours_en,
    },
  ].filter(Boolean) as Array<{
    Icon: typeof Phone;
    label: string;
    value: string;
    href?: string;
    ltr?: boolean;
  }>;

  const socials = [
    { url: b.facebook_url, Icon: FacebookIcon, label: "Facebook" },
    { url: b.instagram_url, Icon: InstagramIcon, label: "Instagram" },
  ].filter((s) => s.url);

  return (
    <div className="bg-cream pb-20">
      <section className="bg-espresso py-14 text-center text-cream">
        <div className="container-luxe">
          <Reveal>
            <span className="kicker justify-center text-gold">{t("title")}</span>
            <h1 className="mt-3 font-display text-3xl font-bold sm:text-4xl">{t("title")}</h1>
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-cream/75">
              {t("subtitle")}
            </p>
          </Reveal>
        </div>
      </section>

      <div className="container-luxe grid gap-10 py-12 lg:grid-cols-5">
        {/* بيانات التواصل */}
        <Reveal className="lg:col-span-2">
          <div className="space-y-4">
            <h2 className="font-display text-xl font-bold text-espresso">{t("infoTitle")}</h2>
            {contactCards.map(({ Icon, label, value, href, ltr }) => (
              <div key={label} className="card-luxe flex items-center gap-4 p-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-sand text-bronze">
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                <div className="min-w-0">
                  <span className="block text-[11px] font-bold text-ink/50">{label}</span>
                  {href ? (
                    <a
                      href={href}
                      dir={ltr ? "ltr" : undefined}
                      className="block truncate text-sm font-bold text-espresso hover:text-bronze"
                    >
                      {value}
                    </a>
                  ) : (
                    <span className="block text-sm font-bold text-espresso">{value}</span>
                  )}
                </div>
              </div>
            ))}

            {socials.length > 0 && (
              <div className="card-luxe flex items-center gap-4 p-4">
                <span className="text-[11px] font-bold text-ink/50">{t("followUs")}:</span>
                {socials.map(({ url, Icon, label }) => (
                  <a
                    key={label}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-sand text-bronze transition-colors hover:bg-bronze hover:text-white"
                  >
                    <Icon className="h-4 w-4" aria-hidden />
                  </a>
                ))}
              </div>
            )}

            {b.map_url && (
              <div className="card-luxe overflow-hidden">
                <iframe
                  src={b.map_url}
                  className="h-64 w-full border-0"
                  loading="lazy"
                  title={t("address")}
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            )}
          </div>
        </Reveal>

        {/* النموذج */}
        <Reveal delay={120} className="lg:col-span-3">
          <div className="card-luxe p-6 sm:p-8">
            <h2 className="font-display text-xl font-bold text-espresso">{t("form.title")}</h2>
            <div className="mt-6">
              <ContactForm />
            </div>
          </div>
        </Reveal>
      </div>
    </div>
  );
}
