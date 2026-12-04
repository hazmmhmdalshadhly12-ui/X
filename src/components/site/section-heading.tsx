import { useTranslations } from "next-intl";
import { Reveal } from "./reveal";

/** عنوان قسم موحد: سطر تمهيدي + عنوان + وصف + فاصل مزخرف */
export function SectionHeading({
  tKicker,
  tTitle,
  tSubtitle,
  align = "center",
}: {
  tKicker: string;
  tTitle: string;
  tSubtitle?: string;
  align?: "center" | "start";
}) {
  const t = useTranslations();
  return (
    <Reveal className={align === "center" ? "text-center" : "text-start"}>
      <span className={`kicker ${align === "start" ? "" : "justify-center"}`}>
        {t(tKicker)}
      </span>
      <h2 className="mt-3 text-3xl font-bold text-espresso sm:text-4xl">{t(tTitle)}</h2>
      {tSubtitle && (
        <p className="mx-auto mt-3 max-w-2xl text-base leading-8 text-ink/60">
          {t(tSubtitle)}
        </p>
      )}
      <div className="ornament mt-5" aria-hidden>
        <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
          <path d="M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4L12 2z" />
        </svg>
      </div>
    </Reveal>
  );
}
