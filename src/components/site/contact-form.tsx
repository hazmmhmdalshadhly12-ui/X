"use client";

import { useActionState, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLocale, useTranslations } from "next-intl";
import { Send } from "lucide-react";
import { submitContactAction } from "@/actions/public";
import {
  contactFormSchema,
  idleState,
  type ActionState,
  type ContactFormInput,
  type ContactFormValues,
} from "@/lib/validations";
import { SelectField, TextAreaField, TextField } from "@/components/ui/fields";
import { ErrorAlert, InfoAlert, Spinner, SuccessAlert } from "@/components/ui/alerts";
import { TurnstileWidget } from "./turnstile";

/** نموذج تواصل معنا — محمي بـ honeypot + Turnstile + rate limit على السيرفر */
export function ContactForm() {
  const t = useTranslations("contact.form");
  const tc = useTranslations("common");
  const locale = useLocale();
  const [state, formAction, pending] = useActionState<ActionState, FormData>(
    submitContactAction,
    idleState
  );

  // وقت فتح النموذج — يستخدمه السيرفر لكشف ملء النماذج الآلي الفوري
  const [loadedAt] = useState(() => String(Date.now()));
  const [turnstileToken, setTurnstileToken] = useState("");

  const form = useForm<ContactFormInput, unknown, ContactFormValues>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: {
      name: "",
      phone: "",
      email: "",
      subject: "general",
      message: "",
    },
  });

  // ربط أخطاء التحقق القادمة من السيرفر بحقول النموذج
  useEffect(() => {
    if (state.status === "error" && state.fieldErrors) {
      for (const [field, message] of Object.entries(state.fieldErrors)) {
        form.setError(field as keyof ContactFormInput, { message });
      }
    }
  }, [state, form]);

  const onSubmit = form.handleSubmit((data: ContactFormValues) => {
    const fd = new FormData();
    fd.set("name", data.name);
    fd.set("phone", data.phone);
    fd.set("email", data.email ?? "");
    fd.set("subject", data.subject);
    fd.set("message", data.message);
    fd.set("website", "");
    fd.set("formLoadedAt", loadedAt);
    fd.set("locale", locale);
    fd.set("cf-turnstile-response", turnstileToken);
    formAction(fd);
  });

  if (state.status === "success") {
    return <SuccessAlert message={t("success")} />;
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate>
      {/* حقل العسل — مخفي عن البشر */}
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
          error={form.formState.errors.name?.message}
          {...form.register("name")}
        />
        <TextField
          label={t("phone")}
          inputMode="tel"
          dir="ltr"
          placeholder="01012345678"
          error={form.formState.errors.phone?.message}
          {...form.register("phone")}
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          label={t("email")}
          type="email"
          dir="ltr"
          error={form.formState.errors.email?.message}
          {...form.register("email")}
        />
        <SelectField
          label={t("subject")}
          error={form.formState.errors.subject?.message}
          {...form.register("subject")}
        >
          <option value="general">{t("subjects.general")}</option>
          <option value="offer">{t("subjects.offer")}</option>
          <option value="product">{t("subjects.product")}</option>
          <option value="complaint">{t("subjects.complaint")}</option>
          <option value="other">{t("subjects.other")}</option>
        </SelectField>
      </div>

      <TextAreaField
        label={t("message")}
        rows={5}
        error={form.formState.errors.message?.message}
        {...form.register("message")}
      />

      <TurnstileWidget onToken={setTurnstileToken} />

      <button type="submit" disabled={pending} className="btn-bronze w-full sm:w-auto">
        {pending ? <Spinner /> : <Send className="h-4 w-4" aria-hidden />}
        {pending ? tc("sending") : t("submit")}
      </button>
    </form>
  );
}
