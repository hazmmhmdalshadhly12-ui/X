"use client";

import { useRef } from "react";
import { useLocale } from "next-intl";
import { ChevronLeft, ChevronRight, Quote } from "lucide-react";
import type { Testimonial } from "@/lib/types";
import { Stars } from "@/components/ui/alerts";

/** شريط آراء العملاء — تمرير أفقي بسلاسة مع أزرار تحكم */
export function TestimonialsCarousel({ testimonials }: { testimonials: Testimonial[] }) {
  const locale = useLocale();
  const trackRef = useRef<HTMLDivElement>(null);

  if (testimonials.length === 0) return null;

  const scrollBy = (dir: 1 | -1) => {
    const el = trackRef.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>("[data-card]");
    const step = card ? card.offsetWidth + 24 : 360;
    el.scrollBy({ left: dir * step, behavior: "smooth" });
  };

  return (
    <div className="relative">
      <div
        ref={trackRef}
        className="flex snap-x snap-mandatory gap-6 overflow-x-auto pb-4 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {testimonials.map((item) => (
          <figure
            key={item.id}
            data-card
            className="card-luxe flex min-w-85 max-w-96 shrink-0 snap-start flex-col p-6"
          >
            <Quote className="h-8 w-8 text-bronze/30" aria-hidden />
            <blockquote className="mt-3 flex-1 text-sm leading-7 text-ink/80">
              {locale === "ar" ? item.text_ar : item.text_en || item.text_ar}
            </blockquote>
            <figcaption className="mt-5 flex items-center justify-between gap-3 border-t border-line pt-4">
              <div>
                <span className="block text-sm font-black text-espresso">
                  {item.customer_name}
                </span>
                {item.city && <span className="text-xs text-ink/50">{item.city}</span>}
              </div>
              <Stars value={item.rating} size="h-4 w-4" />
            </figcaption>
          </figure>
        ))}
      </div>

      <div className="mt-4 flex items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => scrollBy(-1)}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-line bg-white text-espresso transition-colors hover:border-bronze hover:text-bronze"
          aria-label="previous"
        >
          <ChevronRight className="h-5 w-5 rtl:hidden" aria-hidden />
          <ChevronLeft className="h-5 w-5 ltr:hidden" aria-hidden />
        </button>
        <button
          type="button"
          onClick={() => scrollBy(1)}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-line bg-white text-espresso transition-colors hover:border-bronze hover:text-bronze"
          aria-label="next"
        >
          <ChevronLeft className="h-5 w-5 rtl:hidden" aria-hidden />
          <ChevronRight className="h-5 w-5 ltr:hidden" aria-hidden />
        </button>
      </div>
    </div>
  );
}
