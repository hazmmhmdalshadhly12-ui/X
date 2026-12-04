"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Image from "next/image";
import { Pencil, Plus, Save } from "lucide-react";
import type { GalleryItem } from "@/lib/types";
import { deleteGalleryAction, saveGalleryAction } from "@/actions/admin/content";
import { galleryAdminSchema, type GalleryAdminInput, type GalleryAdminValues } from "@/lib/validations";
import { TextField, SelectField } from "@/components/ui/fields";
import { ErrorAlert, Spinner } from "@/components/ui/alerts";
import { AdminModal } from "./modal";
import { ImageUploadField } from "./image-upload";
import { ConfirmDeleteButton } from "./confirm-delete";

const SECTIONS: Array<{ value: GalleryAdminValues["section"]; label: string }> = [
  { value: "showroom", label: "صالة العرض" },
  { value: "projects", label: "مشاريع وتجهيزات" },
  { value: "details", label: "تفاصيل وتصنيع" },
];

/** إدارة معرض الأعمال: شبكة صور + نموذج منبثق */
export function GalleryManager({ items }: { items: GalleryItem[] }) {
  const router = useRouter();
  const [editing, setEditing] = useState<GalleryItem | null>(null);
  const [creating, setCreating] = useState(false);
  const [, startTransition] = useTransition();

  return (
    <>
      <div className="flex justify-end">
        <button type="button" onClick={() => setCreating(true)} className="btn-bronze text-sm">
          <Plus className="h-4 w-4" aria-hidden />
          إضافة صورة
        </button>
      </div>

      {items.length === 0 ? (
        <div className="card-luxe p-10 text-center text-sm text-ink/50">لا توجد صور بعد.</div>
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
          {items.map((item) => (
            <div key={item.id} className="card-luxe group overflow-hidden">
              <div className="relative aspect-4/3 bg-sand">
                <Image src={item.image_url} alt={item.title_ar} fill sizes="300px" className="object-cover" unoptimized />
                {!item.is_active && (
                  <span className="absolute start-2 top-2 rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold text-red-700">
                    مخفية
                  </span>
                )}
              </div>
              <div className="p-3">
                <span className="block truncate text-sm font-bold text-espresso">{item.title_ar}</span>
                <span className="text-[11px] text-ink/45">
                  {SECTIONS.find((s) => s.value === item.section)?.label ?? item.section}
                </span>
                <div className="mt-2 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setEditing(item)}
                    className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-bold text-espresso hover:bg-sand"
                  >
                    <Pencil className="h-3 w-3" aria-hidden />
                    تعديل
                  </button>
                  <ConfirmDeleteButton
                    small
                    onConfirm={async () => {
                      await deleteGalleryAction(item.id);
                      startTransition(() => router.refresh());
                    }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <GalleryModal
        open={creating || !!editing}
        item={editing}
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

function GalleryModal({
  open,
  item,
  onClose,
  onSaved,
}: {
  open: boolean;
  item: GalleryItem | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const form = useForm<GalleryAdminInput, unknown, GalleryAdminValues>({
    resolver: zodResolver(galleryAdminSchema),
    defaultValues: {
      title_ar: item?.title_ar ?? "",
      title_en: item?.title_en ?? "",
      image_url: item?.image_url ?? "",
      section: (item?.section as GalleryAdminValues["section"]) ?? "projects",
      sort_order: item?.sort_order ?? 100,
      is_active: item?.is_active ?? true,
    },
  });

  const onSubmit = form.handleSubmit(async (values: GalleryAdminValues) => {
    setSaving(true);
    setError("");
    const result = await saveGalleryAction(values, item?.id);
    setSaving(false);
    if (result.ok) onSaved();
    else setError(result.error);
  });

  return (
    <AdminModal open={open} onClose={onClose} title={item ? "تعديل الصورة" : "إضافة صورة"}>
      <form onSubmit={onSubmit} className="space-y-4">
        {error && <ErrorAlert message={error} />}
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="العنوان (عربي) *" error={form.formState.errors.title_ar?.message} {...form.register("title_ar")} />
          <TextField label="Title (English) *" dir="ltr" error={form.formState.errors.title_en?.message} {...form.register("title_en")} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField label="القسم" {...form.register("section")}>
            {SECTIONS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </SelectField>
          <TextField label="الترتيب" inputMode="numeric" dir="ltr" {...form.register("sort_order")} />
        </div>
        <ImageUploadField
          label="الصورة *"
          folder="gallery"
          value={form.watch("image_url") ?? ""}
          onChange={(url) => form.setValue("image_url", url, { shouldValidate: true })}
        />
        {form.formState.errors.image_url && (
          <p className="text-xs font-bold text-red-600">{form.formState.errors.image_url.message}</p>
        )}
        <label className="flex cursor-pointer items-center gap-2 text-sm font-bold text-espresso">
          <input type="checkbox" className="h-4 w-4 accent-bronze" {...form.register("is_active")} />
          ظاهرة في الموقع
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
