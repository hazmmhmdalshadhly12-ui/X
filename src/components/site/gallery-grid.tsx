"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import type { GalleryItem } from "@/lib/types";
import { cn } from "@/lib/utils";

/** شبكة معرض الصور مع عارض صور (Lightbox) ولوحة مفاتيح */
export function GalleryGrid({ items }: { items: GalleryItem[] }) {
  const locale = useLocale();
  const t = useTranslations("gallery");
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const close = useCallback(() => setOpenIndex(null), []);
  const showPrev = useCallback(
    () => setOpenIndex((i) => (i === null ? null : (i - 1 + items.length) % items.length)),
    [items.length]
  );
  const showNext = useCallback(
    () => setOpenIndex((i) => (i === null ? null : (i + 1) % items.length)),
    [items.length]
  );

  useEffect(() => {
    if (openIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") showNext(); // في RTL السهم الأيسر = التالي
      if (e.key === "ArrowRight") showPrev();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [openIndex, close, showPrev, showNext]);

  if (items.length === 0) {
    return <p className="text-center text-ink/50">{t("empty")}</p>;
  }

  const current = openIndex !== null ? items[openIndex] : null;

  return (
    <>
      <div className="columns-2 gap-4 md:columns-3 [&>*]:mb-4">
        {items.map((item, i) => {
          const title = locale === "ar" ? item.title_ar : item.title_en;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setOpenIndex(i)}
              className="group relative block w-full overflow-hidden rounded-2xl shadow-(--shadow-card) transition-all duration-300 hover:-translate-y-1 hover:shadow-(--shadow-lift)"
              aria-label={title}
            >
              <div className="relative aspect-4/3">
                <Image
                  src={item.image_url}
                  alt={title}
                  fill
                  sizes="(max-width: 768px) 50vw, 33vw"
                  className="object-cover transition-transform duration-700 ease-(--ease-luxe) group-hover:scale-105"
                />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-espresso/70 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
              <div className="absolute inset-x-0 bottom-0 flex items-center justify-between p-4 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                <span className="text-sm font-bold text-white">{title}</span>
                <Expand className="h-4 w-4 text-gold" aria-hidden />
              </div>
            </button>
          );
        })}
      </div>

      {/* Lightbox */}
      {current && (
        <div
          className="lightbox-backdrop fixed inset-0 z-100 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={locale === "ar" ? current.title_ar : current.title_en}
          onClick={close}
        >
          <button
            type="button"
            onClick={close}
            className="absolute end-5 top-5 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/25"
            aria-label="close"
          >
            <X className="h-6 w-6" aria-hidden />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              showPrev();
            }}
            className="absolute start-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/25 sm:start-6"
            aria-label="previous"
          >
            <ChevronRight className="h-6 w-6 rtl:hidden" aria-hidden />
            <ChevronLeft className="h-6 w-6 ltr:hidden" aria-hidden />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              showNext();
            }}
            className="absolute end-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/25 sm:end-6"
            aria-label="next"
          >
            <ChevronLeft className="h-6 w-6 rtl:hidden" aria-hidden />
            <ChevronRight className="h-6 w-6 ltr:hidden" aria-hidden />
          </button>

          <figure
            className={cn("relative max-h-[85vh] w-full max-w-4xl")}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative mx-auto aspect-4/3 max-h-[78vh] w-full">
              <Image
                src={current.image_url}
                alt={locale === "ar" ? current.title_ar : current.title_en}
                fill
                sizes="100vw"
                className="rounded-xl object-contain"
              />
            </div>
            <figcaption className="mt-3 text-center text-sm font-bold text-cream">
              {locale === "ar" ? current.title_ar : current.title_en}
            </figcaption>
          </figure>
        </div>
      )}
    </>
  );
}
