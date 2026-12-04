"use client";

import { useActionState, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLocale, useTranslations } from "next-intl";
import { PenLine } from "lucide-react";
import { submitTestimonialAction } from "@/actions/public";
import {
  idleState,
  testimonialFormSchema,
  type ActionState,
  type TestimonialFormInput,
  type TestimonialFormValues,
} from "@/lib/validations";
import { TextField, TextAreaField } from "@/components/ui/fields";
import { ErrorAlert, InfoAlert, Spinner, Stars, SuccessAlert } from "@/components/ui/alerts";
import { TurnstileWidget } from "./turnstile";

/** نموذج مشاركة رأي — يُنشر بعد موافقة الإدارة */
export function TestimonialForm() {
  const t = useTranslations("testimonials.form");
  const tSection = useTranslations("testimonials");
  const tc = useTranslations("common");
  const locale = useLocale();
  const [state, formAction, pending] = useActionState<ActionState, FormData>(
    submitTestimonialAction,
    idleState
  );

  const [loadedAt] = useState(() => String(Date.now()));
  const [turnstileToken, setTurnstileToken] = useState("");

  const form = useForm<TestimonialFormInput, unknown, TestimonialFormValues>({
    resolver: zodResolver(testimonialFormSchema),
    defaultValues: { customer_name: "", city: "", rating: 5, text: "" },
  });
  const rating = Number(form.watch("rating"));

  useEffect(() => {
    if (state.status === "error" && state.fieldErrors) {
      for (const [field, message] of Object.entries(state.fieldErrors)) {
        form.setError(field as keyof TestimonialFormInput, { message });
      }
    }
  }, [state, form]);

  const onSubmit = form.handleSubmit((data: TestimonialFormValues) => {
    const fd = new FormData();
    fd.set("customer_name", data.customer_name);
    fd.set("city", data.city ?? "");
    fd.set("rating", String(data.rating));
    fd.set("text", data.text);
    fd.set("website", "");
    fd.set("formLoadedAt", loadedAt);
    fd.set("locale", locale);
    fd.set("cf-turnstile-response", turnstileToken);
    formAction(fd);
  });

  if (state.status === "success") {
    return <SuccessAlert message={tSection("success")} />;
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate>
      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
        {...form.register("website")}
      />

      {state.status === "error" && state.code === "NOT_CONFIGURED" && (
        <InfoAlert message={`${tc("notConfiguredTitle")} — ${tc("notConfiguredBody")}`} />
      )}
      {state.status === "error" && state.code !== "NOT_CONFIGURED" && state.code !== "VALIDATION" && (
        <ErrorAlert message={state.message} />
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          label={t("name")}
          error={form.formState.errors.customer_name?.message}
          {...form.register("customer_name")}
        />
        <TextField
          label={t("city")}
          error={form.formState.errors.city?.message}
          {...form.register("city")}
        />
      </div>

      <div>
        <span className="label-luxe">{t("rating")}</span>
        <Stars
          value={rating}
          onChange={(v) => form.setValue("rating", v)}
          size="h-7 w-7"
          label={t("rating")}
        />
        {form.formState.errors.rating && (
          <p className="mt-1 text-xs font-bold text-red-600">
            {form.formState.errors.rating.message}
          </p>
        )}
      </div>

      <TextAreaField
        label={t("text")}
        rows={4}
        error={form.formState.errors.text?.message}
        {...form.register("text")}
      />

      <TurnstileWidget onToken={setTurnstileToken} />

      <button type="submit" disabled={pending} className="btn-bronze w-full sm:w-auto">
        {pending ? <Spinner /> : <PenLine className="h-4 w-4" aria-hidden />}
        {pending ? tc("sending") : t("submit")}
      </button>
    </form>
  );
}
