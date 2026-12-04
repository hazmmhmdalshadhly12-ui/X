"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil, Plus, Save } from "lucide-react";
import type { Testimonial } from "@/lib/types";
import {
  deleteTestimonialAction,
  saveTestimonialAction,
  toggleTestimonialPublishAction,
} from "@/actions/admin/content";
import { testimonialAdminSchema, type TestimonialAdminInput, type TestimonialAdminValues } from "@/lib/validations";
import { TextField, TextAreaField } from "@/components/ui/fields";
import { ErrorAlert, Spinner, Stars } from "@/components/ui/alerts";
import { AdminModal } from "./modal";
import { ConfirmDeleteButton } from "./confirm-delete";
import { cn, formatDate } from "@/lib/utils";

/** إدارة آراء العملاء: نشر/إخفاء + تعديل + حذف */
export function TestimonialsManager({ testimonials }: { testimonials: Testimonial[] }) {
  const router = useRouter();
  const [editing, setEditing] = useState<Testimonial | null>(null);
  const [creating, setCreating] = useState(false);
  const [, startTransition] = useTransition();

  const refresh = () => startTransition(() => router.refresh());

  return (
    <>
      <div className="flex justify-end">
        <button type="button" onClick={() => setCreating(true)} className="btn-bronze text-sm">
          <Plus className="h-4 w-4" aria-hidden />
          إضافة رأي
        </button>
      </div>

      {testimonials.length === 0 ? (
        <div className="card-luxe p-10 text-center text-sm text-ink/50">لا توجد آراء بعد.</div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {testimonials.map((item) => (
            <div
              key={item.id}
              className={cn("card-luxe flex flex-col p-5", !item.is_published && "border-bronze/40 bg-sand/40")}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="block text-sm font-black text-espresso">{item.customer_name}</span>
                  <span className="text-[11px] text-ink/45">
                    {item.city ?? "—"} · {formatDate(item.created_at, "ar")}
                  </span>
                </div>
                <Stars value={item.rating} size="h-3.5 w-3.5" />
              </div>
              <p className="mt-3 flex-1 text-sm leading-7 text-ink/75">{item.text_ar}</p>
              <div className="mt-4 flex items-center justify-between border-t border-line pt-3">
                <button
                  type="button"
                  onClick={async () => {
                    await toggleTestimonialPublishAction(item.id, !item.is_published);
                    refresh();
                  }}
                  className={cn(
                    "rounded-full px-3 py-1 text-xs font-bold transition-colors",
                    item.is_published
                      ? "bg-green-100 text-green-800 hover:bg-green-200"
                      : "bg-bronze text-white hover:bg-bronze-dark"
                  )}
                >
                  {item.is_published ? "منشور ✓ — إخفاء" : "نشر الرأي"}
                </button>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setEditing(item)}
                    className="rounded-lg px-2 py-1.5 text-xs font-bold text-espresso hover:bg-sand"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden />
                  </button>
                  <ConfirmDeleteButton
                    small
                    onConfirm={async () => {
                      await deleteTestimonialAction(item.id);
                      refresh();
                    }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <TestimonialModal
        open={creating || !!editing}
        testimonial={editing}
        onClose={() => {
          setCreating(false);
          setEditing(null);
        }}
        onSaved={() => {
          setCreating(false);
          setEditing(null);
          refresh();
        }}
      />
    </>
  );
}

function TestimonialModal({
  open,
  testimonial,
  onClose,
  onSaved,
}: {
  open: boolean;
  testimonial: Testimonial | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const form = useForm<TestimonialAdminInput, unknown, TestimonialAdminValues>({
    resolver: zodResolver(testimonialAdminSchema),
    defaultValues: {
      customer_name: testimonial?.customer_name ?? "",
      city: testimonial?.city ?? "",
      rating: testimonial?.rating ?? 5,
      text_ar: testimonial?.text_ar ?? "",
      text_en: testimonial?.text_en ?? "",
      is_published: testimonial?.is_published ?? false,
      sort_order: testimonial?.sort_order ?? 100,
    },
  });

  const onSubmit = form.handleSubmit(async (values: TestimonialAdminValues) => {
    setSaving(true);
    setError("");
    const result = await saveTestimonialAction(values, testimonial?.id);
    setSaving(false);
    if (result.ok) onSaved();
    else setError(result.error);
  });

  return (
    <AdminModal open={open} onClose={onClose} title={testimonial ? "تعديل الرأي" : "إضافة رأي"}>
      <form onSubmit={onSubmit} className="space-y-4">
        {error && <ErrorAlert message={error} />}
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="اسم العميل *" {...form.register("customer_name")} />
          <TextField label="المدينة" {...form.register("city")} />
        </div>
        <div>
          <span className="label-luxe">التقييم</span>
          <Stars
            value={Number(form.watch("rating"))}
            onChange={(v) => form.setValue("rating", v)}
            size="h-6 w-6"
            label="التقييم"
          />
        </div>
        <TextAreaField label="نص الرأي (عربي) *" rows={4} {...form.register("text_ar")} />
        <TextAreaField label="نص الرأي (إنجليزي — اختياري)" dir="ltr" rows={3} {...form.register("text_en")} />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="الترتيب" inputMode="numeric" dir="ltr" {...form.register("sort_order")} />
          <label className="flex items-end cursor-pointer gap-2 pb-3 text-sm font-bold text-espresso">
            <input type="checkbox" className="h-4 w-4 accent-bronze" {...form.register("is_published")} />
            منشور
          </label>
        </div>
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
