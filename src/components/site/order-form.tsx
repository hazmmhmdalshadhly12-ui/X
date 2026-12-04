"use client";

import { useActionState, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLocale, useTranslations } from "next-intl";
import { ClipboardCheck } from "lucide-react";
import { submitOrderAction } from "@/actions/public";
import {
  idleState,
  orderFormSchema,
  type ActionState,
  type OrderFormInput,
  type OrderFormValues,
} from "@/lib/validations";
import { SelectField, TextAreaField, TextField } from "@/components/ui/fields";
import { ErrorAlert, InfoAlert, Spinner, SuccessAlert } from "@/components/ui/alerts";
import { TurnstileWidget } from "./turnstile";

/** نموذج طلب عرض سعر — يمكن تمرير منتج محدد مسبقاً */
export function OrderForm({
  products,
  preselectedSlug = "",
}: {
  products: Array<{ slug: string; name: string }>;
  preselectedSlug?: string;
}) {
  const t = useTranslations("order.form");
  const tc = useTranslations("common");
  const locale = useLocale();
  const [state, formAction, pending] = useActionState<ActionState, FormData>(
    submitOrderAction,
    idleState
  );

  // وقت فتح النموذج — يستخدمه السيرفر لكشف ملء النماذج الآلي الفوري
  const [loadedAt] = useState(() => String(Date.now()));
  const [turnstileToken, setTurnstileToken] = useState("");

  const form = useForm<OrderFormInput, unknown, OrderFormValues>({
    resolver: zodResolver(orderFormSchema),
    defaultValues: {
      name: "",
      phone: "",
      city: "",
      address: "",
      productSlug: preselectedSlug,
      notes: "",
    },
  });

  useEffect(() => {
    if (state.status === "error" && state.fieldErrors) {
      for (const [field, message] of Object.entries(state.fieldErrors)) {
        form.setError(field as keyof OrderFormInput, { message });
      }
    }
  }, [state, form]);

  const onSubmit = form.handleSubmit((data: OrderFormValues) => {
    const fd = new FormData();
    fd.set("name", data.name);
    fd.set("phone", data.phone);
    fd.set("city", data.city);
    fd.set("address", data.address ?? "");
    fd.set("productSlug", data.productSlug ?? "");
    fd.set("notes", data.notes ?? "");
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
          label={t("city")}
          error={form.formState.errors.city?.message}
          {...form.register("city")}
        />
        <SelectField
          label={t("product")}
          error={form.formState.errors.productSlug?.message}
          {...form.register("productSlug")}
        >
          <option value="">{t("noProduct")}</option>
          {products.map((p) => (
            <option key={p.slug} value={p.slug}>
              {p.name}
            </option>
          ))}
        </SelectField>
      </div>

      <TextField
        label={t("address")}
        error={form.formState.errors.address?.message}
        {...form.register("address")}
      />

      <TextAreaField
        label={t("notes")}
        rows={4}
        error={form.formState.errors.notes?.message}
        {...form.register("notes")}
      />

      <TurnstileWidget onToken={setTurnstileToken} />

      <button type="submit" disabled={pending} className="btn-bronze w-full sm:w-auto">
        {pending ? <Spinner /> : <ClipboardCheck className="h-4 w-4" aria-hidden />}
        {pending ? tc("sending") : t("submit")}
      </button>
    </form>
  );
}
