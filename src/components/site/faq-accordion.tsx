"use client";

import { useState } from "react";
import { useLocale } from "next-intl";
import { ChevronDown, HelpCircle } from "lucide-react";
import type { Faq } from "@/lib/types";
import { cn } from "@/lib/utils";

/** أكورديون الأسئلة الشائعة */
export function FaqAccordion({ faqs }: { faqs: Faq[] }) {
  const locale = useLocale();
  const [open, setOpen] = useState<number | null>(0);

  if (faqs.length === 0) return null;

  return (
    <div className="mx-auto max-w-3xl space-y-3">
      {faqs.map((faq, i) => {
        const isOpen = open === i;
        const question = locale === "ar" ? faq.question_ar : faq.question_en;
        const answer = locale === "ar" ? faq.answer_ar : faq.answer_en;
        return (
          <div
            key={faq.id}
            className={cn(
              "card-luxe overflow-hidden transition-shadow duration-300",
              isOpen && "shadow-(--shadow-lift)"
            )}
          >
            <button
              type="button"
              onClick={() => setOpen(isOpen ? null : i)}
              className="flex w-full items-center gap-3 px-5 py-4 text-start"
              aria-expanded={isOpen}
            >
              <span
                className={cn(
                  "flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors",
                  isOpen ? "bg-bronze text-white" : "bg-sand text-bronze"
                )}
              >
                <HelpCircle className="h-4 w-4" aria-hidden />
              </span>
              <span className="flex-1 text-sm font-bold text-espresso sm:text-base">
                {question}
              </span>
              <ChevronDown
                className={cn(
                  "h-5 w-5 shrink-0 text-bronze transition-transform duration-300",
                  isOpen && "rotate-180"
                )}
                aria-hidden
              />
            </button>
            <div
              className={cn(
                "grid transition-all duration-300 ease-(--ease-luxe)",
                isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
              )}
            >
              <div className="overflow-hidden">
                <p className="px-5 pb-5 ps-16 text-sm leading-7 text-ink/70">{answer}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
