"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil, Plus, Save } from "lucide-react";
import type { Faq } from "@/lib/types";
import { deleteFaqAction, saveFaqAction } from "@/actions/admin/content";
import { faqAdminSchema, type FaqAdminInput, type FaqAdminValues } from "@/lib/validations";
import { TextField, TextAreaField } from "@/components/ui/fields";
import { ErrorAlert, Spinner } from "@/components/ui/alerts";
import { AdminModal } from "./modal";
import { ConfirmDeleteButton } from "./confirm-delete";

/** إدارة الأسئلة الشائعة */
export function FaqManager({ faqs }: { faqs: Faq[] }) {
  const router = useRouter();
  const [editing, setEditing] = useState<Faq | null>(null);
  const [creating, setCreating] = useState(false);
  const [, startTransition] = useTransition();

  return (
    <>
      <div className="flex justify-end">
        <button type="button" onClick={() => setCreating(true)} className="btn-bronze text-sm">
          <Plus className="h-4 w-4" aria-hidden />
          سؤال جديد
        </button>
      </div>

      <div className="space-y-3">
        {faqs.length === 0 && (
          <div className="card-luxe p-10 text-center text-sm text-ink/50">لا توجد أسئلة بعد.</div>
        )}
        {faqs.map((faq) => (
          <div key={faq.id} className="card-luxe flex items-start gap-4 p-5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sand text-xs font-black text-bronze">
              {faq.sort_order}
            </span>
            <div className="min-w-0 flex-1">
              <span className="block text-sm font-bold text-espresso">{faq.question_ar}</span>
              <p className="mt-1 line-clamp-2 text-xs leading-6 text-ink/55">{faq.answer_ar}</p>
            </div>
            <div className="flex shrink-0 flex-col items-end gap-2">
              <span
                className={`badge-soft ${faq.is_active ? "!bg-green-100 !text-green-800" : "!bg-red-100 !text-red-700"}`}
              >
                {faq.is_active ? "مفعّل" : "مخفي"}
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setEditing(faq)}
                  className="rounded-lg px-2 py-1.5 text-xs font-bold text-espresso hover:bg-sand"
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden />
                </button>
                <ConfirmDeleteButton
                  small
                  onConfirm={async () => {
                    await deleteFaqAction(faq.id);
                    startTransition(() => router.refresh());
                  }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      <FaqModal
        open={creating || !!editing}
        faq={editing}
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

function FaqModal({
  open,
  faq,
  onClose,
  onSaved,
}: {
  open: boolean;
  faq: Faq | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const form = useForm<FaqAdminInput, unknown, FaqAdminValues>({
    resolver: zodResolver(faqAdminSchema),
    defaultValues: {
      question_ar: faq?.question_ar ?? "",
      question_en: faq?.question_en ?? "",
      answer_ar: faq?.answer_ar ?? "",
      answer_en: faq?.answer_en ?? "",
      sort_order: faq?.sort_order ?? 100,
      is_active: faq?.is_active ?? true,
    },
  });

  const onSubmit = form.handleSubmit(async (values: FaqAdminValues) => {
    setSaving(true);
    setError("");
    const result = await saveFaqAction(values, faq?.id);
    setSaving(false);
    if (result.ok) onSaved();
    else setError(result.error);
  });

  return (
    <AdminModal open={open} onClose={onClose} title={faq ? "تعديل السؤال" : "سؤال جديد"} wide>
      <form onSubmit={onSubmit} className="space-y-4">
        {error && <ErrorAlert message={error} />}
        <TextField label="السؤال (عربي) *" {...form.register("question_ar")} />
        <TextField label="Question (English) *" dir="ltr" {...form.register("question_en")} />
        <TextAreaField label="الإجابة (عربي) *" rows={4} {...form.register("answer_ar")} />
        <TextAreaField label="Answer (English) *" dir="ltr" rows={4} {...form.register("answer_en")} />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="الترتيب" inputMode="numeric" dir="ltr" {...form.register("sort_order")} />
          <label className="flex items-end cursor-pointer gap-2 pb-3 text-sm font-bold text-espresso">
            <input type="checkbox" className="h-4 w-4 accent-bronze" {...form.register("is_active")} />
            مفعّل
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
