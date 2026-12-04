"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Image from "next/image";
import { GripVertical, Plus, Save, Trash2 } from "lucide-react";
import type { Category, Product } from "@/lib/types";
import { saveProductAction } from "@/actions/admin/content";
import {
  productAdminSchema,
  type ProductAdminInput,
  type ProductAdminValues,
} from "@/lib/validations";
import { TextField, TextAreaField, SelectField } from "@/components/ui/fields";
import { ErrorAlert, Spinner, SuccessAlert } from "@/components/ui/alerts";
import { ImageUploadField } from "./image-upload";

/** نموذج إضافة/تعديل منتج — مع محرر مكونات ومكتبة صور */
export function ProductForm({
  categories,
  product,
}: {
  categories: Category[];
  product?: Product;
}) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  const defaultValues: ProductAdminInput = {
    slug: product?.slug ?? "",
    category_id: product?.category_id ?? categories[0]?.id ?? "",
    name_ar: product?.name_ar ?? "",
    name_en: product?.name_en ?? "",
    description_ar: product?.description_ar ?? "",
    description_en: product?.description_en ?? "",
    price: product?.price ?? "",
    is_offer: product?.is_offer ?? false,
    offer_tag_ar: product?.offer_tag_ar ?? "",
    offer_tag_en: product?.offer_tag_en ?? "",
    features: product?.features ?? [],
    images: product?.images ?? [],
    featured: product?.featured ?? false,
    is_active: product?.is_active ?? true,
    sort_order: product?.sort_order ?? 100,
  };

  const form = useForm<ProductAdminInput, unknown, ProductAdminValues>({
    resolver: zodResolver(productAdminSchema),
    defaultValues,
  });

  const images = form.watch("images");
  const features = form.watch("features");

  const addImage = (url: string) => {
    if (!url) return;
    form.setValue("images", [...(form.watch("images") || []), { url, alt: "" }], {
      shouldValidate: true,
    });
  };

  const removeImage = (i: number) => {
    const list = [...(form.watch("images") || [])];
    list.splice(i, 1);
    form.setValue("images", list, { shouldValidate: true });
  };

  const setMainImage = (i: number) => {
    const list = [...(form.watch("images") || [])];
    const [item] = list.splice(i, 1);
    list.unshift(item);
    form.setValue("images", list);
  };

  const addFeature = () => {
    form.setValue("features", [...(form.watch("features") || []), { ar: "", en: "" }], {
      shouldValidate: true,
    });
  };

  const onSubmit = form.handleSubmit(async (values: ProductAdminValues) => {
    setSaving(true);
    setError("");
    setSaved(false);
    // تنظيف المكونات الفارغة
    values.features = (values.features || []).filter((f) => f.ar.trim() || f.en.trim());
    const result = await saveProductAction(values, product?.id);
    setSaving(false);
    if (result.ok) {
      setSaved(true);
      router.refresh();
      if (!product) {
        router.push("/admin/products");
      }
    } else {
      setError(result.error);
    }
  });

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      {error && <ErrorAlert message={error} />}
      {saved && <SuccessAlert message="تم حفظ المنتج بنجاح." />}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* المحتوى العربي */}
        <section className="card-luxe space-y-4 p-6">
          <h2 className="font-display text-base font-bold text-espresso">المحتوى بالعربية</h2>
          <TextField
            label="اسم المنتج (عربي) *"
            placeholder="مثال: عرض تجهيز شقة كاملة — الباقة الأولى"
            error={form.formState.errors.name_ar?.message}
            {...form.register("name_ar")}
          />
          <TextAreaField
            label="الوصف (عربي)"
            rows={4}
            error={form.formState.errors.description_ar?.message}
            {...form.register("description_ar")}
          />
        </section>

        {/* المحتوى الإنجليزي */}
        <section className="card-luxe space-y-4 p-6">
          <h2 className="font-display text-base font-bold text-espresso">المحتوى بالإنجليزية</h2>
          <TextField
            label="Product name (English) *"
            dir="ltr"
            error={form.formState.errors.name_en?.message}
            {...form.register("name_en")}
          />
          <TextAreaField
            label="Description (English)"
            dir="ltr"
            rows={4}
            error={form.formState.errors.description_en?.message}
            {...form.register("description_en")}
          />
        </section>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* بيانات أساسية */}
        <section className="card-luxe space-y-4 p-6">
          <h2 className="font-display text-base font-bold text-espresso">البيانات الأساسية</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              label="المعرف slug (إنجليزي، فريد) *"
              dir="ltr"
              placeholder="offer-taghiz-86"
              hint="يُستخدم في رابط الصفحة"
              error={form.formState.errors.slug?.message}
              {...form.register("slug")}
            />
            <SelectField
              label="التصنيف *"
              error={form.formState.errors.category_id?.message}
              {...form.register("category_id")}
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name_ar}
                </option>
              ))}
            </SelectField>
            <TextField
              label="السعر (ج.م) — اتركه فارغاً لإظهار «اطلب السعر»"
              inputMode="numeric"
              dir="ltr"
              placeholder="86000"
              error={form.formState.errors.price?.message as string | undefined}
              {...form.register("price")}
            />
            <TextField
              label="ترتيب العرض"
              inputMode="numeric"
              dir="ltr"
              error={form.formState.errors.sort_order?.message}
              {...form.register("sort_order")}
            />
          </div>

          <div className="flex flex-wrap gap-5 pt-1">
            <label className="flex cursor-pointer items-center gap-2 text-sm font-bold text-espresso">
              <input type="checkbox" className="h-4 w-4 accent-bronze" {...form.register("is_offer")} />
              ضمن العروض الحالية
            </label>
            <label className="flex cursor-pointer items-center gap-2 text-sm font-bold text-espresso">
              <input type="checkbox" className="h-4 w-4 accent-bronze" {...form.register("featured")} />
              منتج مميز
            </label>
            <label className="flex cursor-pointer items-center gap-2 text-sm font-bold text-espresso">
              <input type="checkbox" className="h-4 w-4 accent-bronze" {...form.register("is_active")} />
              منشور
            </label>
          </div>

          {Boolean(form.watch("is_offer")) && (
            <div className="grid gap-4 border-t border-line pt-4 sm:grid-cols-2">
              <TextField
                label="شارة العرض (عربي)"
                placeholder="الأكثر طلباً"
                {...form.register("offer_tag_ar")}
              />
              <TextField
                label="Offer badge (English)"
                dir="ltr"
                placeholder="Most requested"
                {...form.register("offer_tag_en")}
              />
            </div>
          )}
        </section>

        {/* الصور */}
        <section className="card-luxe space-y-4 p-6">
          <h2 className="font-display text-base font-bold text-espresso">صور المنتج</h2>
          <ImageUploadField
            value=""
            onChange={addImage}
            folder="products"
            label="إضافة صورة (الأولى هي الرئيسية)"
          />
          {form.formState.errors.images && (
            <p className="text-xs font-bold text-red-600">أضف صورة واحدة على الأقل</p>
          )}
          <ul className="space-y-2">
            {(images || []).map((image, i) => (
              <li
                key={`${image.url}-${i}`}
                className="flex items-center gap-3 rounded-xl border border-line bg-sand/40 p-2.5"
              >
                <GripVertical className="h-4 w-4 shrink-0 text-ink/30" aria-hidden />
                <span className="relative h-12 w-16 shrink-0 overflow-hidden rounded-lg bg-white">
                  <Image src={image.url} alt={image.alt} fill sizes="64px" className="object-cover" unoptimized />
                </span>
                <input
                  className="input-luxe flex-1 !py-2 text-xs"
                  placeholder="وصف الصورة (اختياري)"
                  value={image.alt}
                  onChange={(e) => {
                    const list = [...(form.watch("images") || [])];
                    list[i] = { ...list[i], alt: e.target.value };
                    form.setValue("images", list);
                  }}
                />
                {i > 0 && (
                  <button
                    type="button"
                    onClick={() => setMainImage(i)}
                    className="rounded-lg px-2 py-1 text-[11px] font-bold text-bronze hover:bg-sand"
                  >
                    اجعلها رئيسية
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => removeImage(i)}
                  className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                  aria-label="حذف الصورة"
                >
                  <Trash2 className="h-4 w-4" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* المكونات */}
      <section className="card-luxe space-y-4 p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-base font-bold text-espresso">
            مكونات المنتج / العرض (تظهر كقائمة أمام العميل)
          </h2>
          <button type="button" onClick={addFeature} className="btn-outline px-4 py-2 text-xs">
            <Plus className="h-3.5 w-3.5" aria-hidden />
            إضافة سطر
          </button>
        </div>
        {(features || []).length === 0 && (
          <p className="text-sm text-ink/45">لا توجد مكونات مضافة — مثال: «غرفة نوم كاملة».</p>
        )}
        <ul className="space-y-2.5">
          {(features || []).map((_, i) => (
            <li key={i} className="flex items-center gap-2">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sand text-xs font-black text-bronze">
                {i + 1}
              </span>
              <input
                className="input-luxe flex-1"
                placeholder="بالعربية — مثال: ركنة سفرة 6 متر"
                {...form.register(`features.${i}.ar` as const)}
              />
              <input
                className="input-luxe flex-1"
                dir="ltr"
                placeholder="In English"
                {...form.register(`features.${i}.en` as const)}
              />
              <button
                type="button"
                onClick={() => {
                  const list = [...(form.watch("features") || [])];
                  list.splice(i, 1);
                  form.setValue("features", list, { shouldValidate: true });
                }}
                className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                aria-label="حذف السطر"
              >
                <Trash2 className="h-4 w-4" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      </section>

      <div className="flex items-center gap-3">
        <button type="submit" disabled={saving} className="btn-bronze px-8">
          {saving ? <Spinner /> : <Save className="h-4 w-4" aria-hidden />}
          {saving ? "جارٍ الحفظ..." : "حفظ المنتج"}
        </button>
        <button
          type="button"
          onClick={() => router.push("/admin/products")}
          className="btn-outline px-6"
        >
          رجوع
        </button>
      </div>
    </form>
  );
}
