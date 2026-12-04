import { useTranslations } from "next-intl";
import { Compass } from "lucide-react";
import { Link } from "@/i18n/navigation";

export default function LocaleNotFound() {
  const t = useTranslations("notFound");
  const tc = useTranslations("common");

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center bg-cream px-4 text-center">
      <span className="flex h-20 w-20 items-center justify-center rounded-full bg-sand text-bronze">
        <Compass className="h-10 w-10" aria-hidden />
      </span>
      <h1 className="mt-6 font-display text-3xl font-bold text-espresso">{t("title")}</h1>
      <p className="mt-3 max-w-md text-sm leading-7 text-ink/60">{t("message")}</p>
      <Link href="/" className="btn-bronze mt-8 px-8 py-3.5">
        {t("backHome")}
      </Link>
    </div>
  );
}
