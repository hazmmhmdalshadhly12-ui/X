import { getTranslations } from "next-intl/server";
import { MessageCircle } from "lucide-react";
import { whatsappLink } from "@/lib/utils";

/** زر واتساب عائم — يظهر فقط إذا كان الرقم مضبوطاً في الإعدادات */
export async function WhatsAppFloat({ whatsapp }: { whatsapp: string }) {
  if (!whatsapp) return null;
  const t = await getTranslations("common");

  return (
    <a
      href={whatsappLink(whatsapp)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t("whatsappUs")}
      className="fixed bottom-5 end-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#1faa55] text-white shadow-(--shadow-lift) transition-transform duration-300 hover:scale-110 motion-safe:animate-[pulse_2.5s_ease-in-out_infinite]"
    >
      <MessageCircle className="h-7 w-7" aria-hidden />
    </a>
  );
}
