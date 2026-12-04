"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Image from "next/image";
import { Pencil, Plus, Save } from "lucide-react";
import type { Category } from "@/lib/types";
import { deleteCategoryAction, saveCategoryAction } from "@/actions/admin/content";
import { categoryAdminSchema, type CategoryAdminInput, type CategoryAdminValues } from "@/lib/validations";
import { TextField, TextAreaField } from "@/components/ui/fields";
import { ErrorAlert, Spinner } from "@/components/ui/alerts";
import { AdminModal } from "./modal";
import { ImageUploadField } from "./image-upload";
import { ConfirmDeleteButton } from "./confirm-delete";

/** إدارة التصنيفات: جدول + نموذج إضافة/تعديل منبثق */
export function CategoriesManager({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const [editing, setEditing] = useState<Category | null>(null);
  const [creating, setCreating] = useState(false);
  const [, startTransition] = useTransition();

  return (
    <>
      <div className="flex justify-end">
        <button type="button" onClick={() => setCreating(true)} className="btn-bronze text-sm">
          <Plus className="h-4 w-4" aria-hidden />
          تصنيف جديد
        </button>
      </div>

      <div className="card-luxe overflow-x-auto">
        <table className="table-luxe">
          <thead>
            <tr>
              <th>التصنيف</th>
              <th>المعرف</th>
              <th>الترتيب</th>
              <th>الحالة</th>
              <th>إجراءات</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((c) => (
              <tr key={c.id}>
                <td>
                  <div className="flex items-center gap-3">
                    <span className="relative h-11 w-14 shrink-0 overflow-hidden rounded-lg bg-sand">
                      {c.image_url && (
                        <Image src={c.image_url} alt={c.name_ar} fill sizes="56px" className="object-cover" unoptimized />
                      )}
                    </span>
                    <div>
                      <span className="block text-sm font-bold text-espresso">{c.name_ar}</span>
                      <span dir="ltr" className="block text-[11px] text-ink/45">{c.name_en}</span>
                    </div>
                  </div>
                </td>
                <td dir="ltr" className="text-xs">{c.slug}</td>
                <td className="text-xs">{c.sort_order}</td>
                <td>
                  <span className={`badge-soft ${c.is_active ? "!bg-green-100 !text-green-800" : "!bg-red-100 !text-red-700"}`}>
                    {c.is_active ? "مفعّل" : "مخفي"}
                  </span>
                </td>
                <td>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setEditing(c)}
                      className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold text-espresso hover:bg-sand"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden />
                      تعديل
                    </button>
                    <ConfirmDeleteButton
                      small
                      confirmText="حذف التصنيف؟ المنتجات المرتبطة ستبقى بدون تصنيف."
                      onConfirm={async () => {
                        await deleteCategoryAction(c.id);
                        startTransition(() => router.refresh());
                      }}
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <CategoryModal
        open={creating || !!editing}
        category={editing}
        onClose={() => {
          setCreating(false);
          setEditing(null);
        }}
        onSaved={() => {
          setCreating(false);
          setEditing(null);
          startTransition(() => router.refresh());
        }}
      />
    </>
  );
}

function CategoryModal({
  open,
  category,
  onClose,
  onSaved,
}: {
  open: boolean;
  category: Category | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const form = useForm<CategoryAdminInput, unknown, CategoryAdminValues>({
    resolver: zodResolver(categoryAdminSchema),
    defaultValues: {
      slug: category?.slug ?? "",
      name_ar: category?.name_ar ?? "",
      name_en: category?.name_en ?? "",
      description_ar: category?.description_ar ?? "",
      description_en: category?.description_en ?? "",
      image_url: category?.image_url ?? "",
      sort_order: category?.sort_order ?? 100,
      is_active: category?.is_active ?? true,
    },
  });

  const onSubmit = form.handleSubmit(async (values: CategoryAdminValues) => {
    setSaving(true);
    setError("");
    const result = await saveCategoryAction(values, category?.id);
    setSaving(false);
    if (result.ok) onSaved();
    else setError(result.error);
  });

  return (
    <AdminModal open={open} onClose={onClose} title={category ? "تعديل التصنيف" : "تصنيف جديد"}>
      <form onSubmit={onSubmit} className="space-y-4">
        {error && <ErrorAlert message={error} />}
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="الاسم (عربي) *" error={form.formState.errors.name_ar?.message} {...form.register("name_ar")} />
          <TextField label="Name (English) *" dir="ltr" error={form.formState.errors.name_en?.message} {...form.register("name_en")} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="المعرف slug *" dir="ltr" hint="حروف إنجليزية صغيرة وأرقام وشرطات" error={form.formState.errors.slug?.message} {...form.register("slug")} />
          <TextField label="ترتيب العرض" inputMode="numeric" dir="ltr" {...form.register("sort_order")} />
        </div>
        <TextAreaField label="وصف قصير (عربي)" rows={2} {...form.register("description_ar")} />
        <TextAreaField label="Short description (English)" dir="ltr" rows={2} {...form.register("description_en")} />
        <ImageUploadField
          label="صورة التصنيف"
          folder="categories"
          value={form.watch("image_url") ?? ""}
          onChange={(url) => form.setValue("image_url", url, { shouldValidate: true })}
        />
        <label className="flex cursor-pointer items-center gap-2 text-sm font-bold text-espresso">
          <input type="checkbox" className="h-4 w-4 accent-bronze" {...form.register("is_active")} />
          مفعّل ويظهر في الموقع
        </label>
        <div className="flex items-center gap-3 pt-2">
          <button type="submit" disabled={saving} className="btn-bronze px-6">
            {saving ? <Spinner /> : <Save className="h-4 w-4" aria-hidden />}
            حفظ
          </button>
          <button type="button" onClick={onClose} className="btn-outline px-6">
            إلغاء
          </button>
        </div>
      </form>
    </AdminModal>
  );
}
