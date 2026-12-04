import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { PhoneCall, MessageCircle, ClipboardList } from "lucide-react";
import { telLink, whatsappLink } from "@/lib/utils";

/** بانر دعوة لاتخاذ إجراء أسفل الصفحة الرئيسية */
export async function CtaBanner({ phone, whatsapp }: { phone: string; whatsapp: string }) {
  const t = await getTranslations("home");
  const tc = await getTranslations("common");

  return (
    <section className="relative overflow-hidden bg-espresso py-16 sm:py-20">
      <div
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            "radial-gradient(circle at 20% 30%, rgba(217,188,125,.35) 0, transparent 40%), radial-gradient(circle at 80% 70%, rgba(176,141,87,.3) 0, transparent 40%)",
        }}
        aria-hidden
      />
      <div className="container-luxe relative text-center">
        <span className="kicker justify-center text-gold">{t("ctaTitle")}</span>
        <h2 className="mx-auto mt-3 max-w-2xl font-display text-3xl font-bold text-cream sm:text-4xl">
          {t("ctaSubtitle")}
        </h2>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link href="/order" className="btn-bronze px-7 py-3.5">
            <ClipboardList className="h-4 w-4" aria-hidden />
            {t("ctaButton")}
          </Link>
          {whatsapp && (
            <a
              href={whatsappLink(whatsapp)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-whatsapp px-7 py-3.5"
            >
              <MessageCircle className="h-4 w-4" aria-hidden />
              {tc("whatsappUs")}
            </a>
          )}
          {phone && (
            <a href={telLink(phone)} className="btn-ghost-light px-7 py-3.5" dir="ltr">
              <PhoneCall className="h-4 w-4" aria-hidden />
              {phone}
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
