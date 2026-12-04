"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Pencil, Star } from "lucide-react";
import type { Category, Product } from "@/lib/types";
import { deleteProductAction, toggleProductFlagAction } from "@/actions/admin/content";
import { ConfirmDeleteButton } from "./confirm-delete";
import { cn, formatPrice } from "@/lib/utils";

/** جدول المنتجات مع مفاتيح تبديل سريعة وحذف */
export function ProductsTable({
  products,
  categories,
}: {
  products: Product[];
  categories: Category[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [filter, setFilter] = useState<string>("all");

  const catName = (id: string | null) => {
    const c = categories.find((c) => c.id === id);
    return c ? c.name_ar : "—";
  };

  const refresh = () => startTransition(() => router.refresh());

  const toggle = async (id: string, field: "is_active" | "featured" | "is_offer", value: boolean) => {
    await toggleProductFlagAction(id, field, value);
    refresh();
  };

  const visible =
    filter === "all"
      ? products
      : products.filter((p) =>
          filter === "offers" ? p.is_offer : filter === "active" ? p.is_active : !p.is_active
        );

  if (products.length === 0) {
    return (
      <div className="card-luxe p-10 text-center text-sm text-ink/50">
        لا توجد منتجات بعد — ابدأ بإضافة أول منتج.
      </div>
    );
  }

  return (
    <div className="card-luxe overflow-hidden">
      {/* فلاتر */}
      <div className="flex flex-wrap gap-2 border-b border-line p-4">
        {[
          { key: "all", label: `الكل (${products.length})` },
          { key: "offers", label: `العروض (${products.filter((p) => p.is_offer).length})` },
          { key: "active", label: "المنشورة" },
          { key: "inactive", label: "المخفية" },
        ].map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => setFilter(f.key)}
            className={cn(
              "rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors",
              filter === f.key ? "bg-espresso text-cream" : "bg-sand text-espresso hover:bg-linen"
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="overflow-x-auto">
        <table className="table-luxe">
          <thead>
            <tr>
              <th>المنتج</th>
              <th>التصنيف</th>
              <th>السعر</th>
              <th>عرض؟</th>
              <th>مميز؟</th>
              <th>منشور؟</th>
              <th>إجراءات</th>
            </tr>
          </thead>
          <tbody className={cn(pending && "opacity-60")}>
            {visible.map((p) => (
              <tr key={p.id}>
                <td>
                  <div className="flex items-center gap-3">
                    <span className="relative h-11 w-14 shrink-0 overflow-hidden rounded-lg bg-sand">
                      {p.images?.[0] && (
                        <Image src={p.images[0].url} alt={p.name_ar} fill sizes="56px" className="object-cover" unoptimized />
                      )}
                    </span>
                    <div className="min-w-0">
                      <span className="block max-w-52 truncate text-sm font-bold text-espresso">
                        {p.name_ar}
                      </span>
                      <span dir="ltr" className="block max-w-52 truncate text-[11px] text-ink/45">
                        /{p.slug}
                      </span>
                    </div>
                  </div>
                </td>
                <td className="whitespace-nowrap text-xs">{catName(p.category_id)}</td>
                <td className="whitespace-nowrap text-xs font-bold">
                  {p.price !== null ? formatPrice(p.price, "ar") : "—"}
                </td>
                <td>
                  <Toggle checked={p.is_offer} onChange={(v) => void toggle(p.id, "is_offer", v)} label="عرض" />
                </td>
                <td>
                  <Toggle checked={p.featured} onChange={(v) => void toggle(p.id, "featured", v)} label="مميز" star />
                </td>
                <td>
                  <Toggle checked={p.is_active} onChange={(v) => void toggle(p.id, "is_active", v)} label="منشور" />
                </td>
                <td>
                  <div className="flex items-center gap-1">
                    <Link
                      href={`/admin/products/${p.id}`}
                      className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold text-espresso transition-colors hover:bg-sand"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden />
                      تعديل
                    </Link>
                    <ConfirmDeleteButton
                      small
                      onConfirm={async () => {
                        await deleteProductAction(p.id);
                        refresh();
                      }}
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Toggle({
  checked,
  onChange,
  label,
  star = false,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  star?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative h-6 w-11 rounded-full transition-colors",
        checked ? "bg-green-600" : "bg-line"
      )}
    >
      <span
        className={cn(
          "absolute top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-white shadow transition-all",
          checked ? "start-[1.375rem]" : "start-0.5"
        )}
      >
        {star && checked && <Star className="h-3 w-3 text-bronze" aria-hidden />}
      </span>
    </button>
  );
}
