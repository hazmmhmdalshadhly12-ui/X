import { useLocale } from "next-intl";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { Category } from "@/lib/types";

/** كرت تصنيف بصورة وعنوان */
export function CategoryCard({ category }: { category: Category }) {
  const locale = useLocale();
  const isAr = locale === "ar";
  const Arrow = isAr ? ArrowLeft : ArrowRight;
  const name = isAr ? category.name_ar : category.name_en;
  const description = isAr ? category.description_ar : category.description_en;

  return (
    <Link
      href={{ pathname: "/products", query: { category: category.slug } }}
      className="group relative block aspect-4/5 overflow-hidden rounded-2xl shadow-(--shadow-card) transition-all duration-300 ease-(--ease-luxe) hover:-translate-y-1.5 hover:shadow-(--shadow-lift)"
    >
      {category.image_url && (
        <Image
          src={category.image_url}
          alt={name}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="object-cover transition-transform duration-700 ease-(--ease-luxe) group-hover:scale-108"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-espresso/85 via-espresso/25 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-5">
        <h3 className="font-display text-lg font-bold text-white drop-shadow">{name}</h3>
        {description && (
          <p className="mt-1 line-clamp-2 text-xs leading-5 text-cream/80">{description}</p>
        )}
        <span className="mt-2.5 inline-flex items-center gap-1 text-xs font-bold text-gold">
          <Arrow className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" aria-hidden />
          {name}
        </span>
      </div>
    </Link>
  );
}
