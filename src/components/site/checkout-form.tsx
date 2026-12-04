"use client";

// ============================================================
// نموذج إتمام الشراء — سلة + بيانات التوصيل + الدفع عند الاستلام
// ============================================================

import { useActionState, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Banknote, ClipboardCheck, PackageCheck, ShieldCheck, ShoppingBag } from "lucide-react";
import { submitCartOrderAction } from "@/actions/public";
import {
  idleState,
  checkoutFormSchema,
  type ActionState,
  type CheckoutFormInput,
  type CheckoutFormValues,
} from "@/lib/validations";
import { useCart } from "@/lib/cart";
import { formatPrice } from "@/lib/utils";
import { TextAreaField, TextField } from "@/components/ui/fields";
import { ErrorAlert, InfoAlert, Spinner } from "@/components/ui/alerts";
import { TurnstileWidget } from "./turnstile";

export function CheckoutForm() {
  const t = useTranslations("checkout");
  const tc = useTranslations("common");
  const locale = useLocale();
  const { ready, items, subtotal, clearCart } = useCart();

  const [state, formAction, pending] = useActionState<ActionState, FormData>(
    submitCartOrderAction,
    idleState
  );

  const [loadedAt] = useState(() => String(Date.now()));
  const [turnstileToken, setTurnstileToken] = useState("");

  const form = useForm<CheckoutFormInput, unknown, CheckoutFormValues>({
    resolver: zodResolver(checkoutFormSchema),
    defaultValues: {
      name: "",
      phone: "",
      city: "",
      address: "",
      notes: "",
    },
  });

  // تفريغ السلة عند نجاح الطلب (مرة واحدة)
  const succeeded = state.status === "success";
  useEffect(() => {
    if (succeeded) clearCart();
  }, [succeeded, clearCart]);

  useEffect(() => {
    if (state.status === "error" && state.fieldErrors) {
      for (const [field, message] of Object.entries(state.fieldErrors)) {
        form.setError(field as keyof CheckoutFormInput, { message });
      }
    }
  }, [state, form]);

  // شاشة النجاح
  if (succeeded) {
    return (
      <div className="card-luxe mx-auto flex max-w-xl flex-col items-center gap-5 p-10 text-center">
        <span className="flex h-20 w-20 items-center justify-center rounded-full bg-green-100 text-green-700">
          <PackageCheck className="h-10 w-10" aria-hidden />
        </span>
        <h2 className="font-display text-2xl font-bold text-espresso">{t("successTitle")}</h2>
        <p className="text-sm leading-8 text-ink/65">{t("successBody")}</p>
        {state.orderNumber && (
          <div className="rounded-2xl border border-dashed border-bronze/50 bg-sand/50 px-6 py-4">
            <span className="block text-xs font-bold text-ink/50">{t("orderNumber")}</span>
            <span className="mt-1 block font-display text-2xl font-black tracking-wider text-bronze-dark" dir="ltr">
              {state.orderNumber}
            </span>
          </div>
        )}
        <div className="flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn-bronze">
            {t("goHome")}
          </Link>
          <Link href="/products" className="btn-outline">
            {tc("browseProducts")}
          </Link>
        </div>
      </div>
    );
  }

  // تحميل أو سلة فارغة
  if (!ready) {
    return (
      <div className="card-luxe mx-auto max-w-xl space-y-4 p-10" aria-hidden>
        <div className="h-6 w-1/3 animate-pulse rounded bg-sand" />
        <div className="h-11 animate-pulse rounded-xl bg-sand" />
        <div className="h-11 animate-pulse rounded-xl bg-sand" />
        <div className="h-11 animate-pulse rounded-xl bg-sand" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="card-luxe mx-auto flex max-w-xl flex-col items-center gap-5 p-12 text-center">
        <span className="flex h-20 w-20 items-center justify-center rounded-full bg-sand text-bronze">
          <ShoppingBag className="h-9 w-9" aria-hidden />
        </span>
        <h2 className="font-display text-xl font-bold text-espresso">{t("emptyCart")}</h2>
        <Link href="/products" className="btn-bronze">
          {tc("browseProducts")}
        </Link>
      </div>
    );
  }

  const onSubmit = form.handleSubmit((data: CheckoutFormValues) => {
    const fd = new FormData();
    fd.set("name", data.name);
    fd.set("phone", data.phone);
    fd.set("city", data.city);
    fd.set("address", data.address);
    fd.set("notes", data.notes ?? "");
    fd.set("items", JSON.stringify(items.map((i) => ({ slug: i.slug, qty: i.qty }))));
    fd.set("website", "");
    fd.set("formLoadedAt", loadedAt);
    fd.set("locale", locale);
    fd.set("cf-turnstile-response", turnstileToken);
    formAction(fd);
  });

  return (
    <form onSubmit={onSubmit} className="grid gap-8 lg:grid-cols-5" noValidate>
      {/* بيانات التوصيل */}
      <div className="card-luxe space-y-5 p-6 sm:p-8 lg:col-span-3">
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

        <h2 className="font-display text-lg font-bold text-espresso">{t("formTitle")}</h2>

        <div className="grid gap-5 sm:grid-cols-2">
          <TextField
            label={t("form.name")}
            error={form.formState.errors.name?.message}
            {...form.register("name")}
          />
          <TextField
            label={t("form.phone")}
            inputMode="tel"
            dir="ltr"
            placeholder="01012345678"
            error={form.formState.errors.phone?.message}
            {...form.register("phone")}
          />
        </div>

        <TextField
          label={t("form.city")}
          error={form.formState.errors.city?.message}
          {...form.register("city")}
        />
        <TextField
          label={t("form.address")}
          error={form.formState.errors.address?.message}
          {...form.register("address")}
        />
        <TextAreaField
          label={`${t("form.notes")} (${tc("optional")})`}
          rows={3}
          error={form.formState.errors.notes?.message}
          {...form.register("notes")}
        />

        {/* طريقة الدفع */}
        <fieldset className="rounded-2xl border border-line bg-sand/40 p-5">
          <legend className="px-2 text-xs font-black tracking-wide text-espresso">
            {t("payment")}
          </legend>
          <div className="flex items-start gap-3.5">
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 border-bronze">
              <span className="h-2.5 w-2.5 rounded-full bg-bronze" />
            </span>
            <div>
              <span className="flex items-center gap-2 text-sm font-black text-espresso">
                <Banknote className="h-4 w-4 text-bronze" aria-hidden />
                {t("cod")}
              </span>
              <p className="mt-1.5 text-xs leading-6 text-ink/60">{t("codDesc")}</p>
            </div>
          </div>
        </fieldset>

        <TurnstileWidget onToken={setTurnstileToken} />

        <button type="submit" disabled={pending} className="btn-bronze w-full sm:w-auto">
          {pending ? <Spinner /> : <ClipboardCheck className="h-4 w-4" aria-hidden />}
          {pending ? tc("sending") : `${t("form.submit")} — ${formatPrice(subtotal, locale) ?? ""}`}
        </button>
      </div>

      {/* ملخص الطلب */}
      <aside className="lg:col-span-2">
        <div className="card-luxe sticky top-24 space-y-5 p-6">
          <h2 className="font-display text-lg font-bold text-espresso">{t("summary")}</h2>

          <ul className="divide-y divide-line">
            {items.map((item) => {
              const name = locale === "ar" ? item.nameAr : item.nameEn;
              return (
                <li key={item.slug} className="flex items-center justify-between gap-3 py-3">
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-bold text-espresso">{name}</span>
                    <span className="text-xs text-ink/50">
                      {item.qty} × {formatPrice(item.price, locale)}
                    </span>
                  </span>
                  <span className="shrink-0 text-sm font-black text-espresso">
                    {formatPrice(item.price * item.qty, locale)}
                  </span>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center justify-between border-t border-line pt-4">
            <span className="text-sm font-bold text-ink/60">{t("subtotal")}</span>
            <span className="text-xl font-black text-bronze-dark">{formatPrice(subtotal, locale)}</span>
          </div>

          <p className="flex items-start gap-2 rounded-xl bg-sand/60 p-3.5 text-xs leading-6 text-ink/70">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-bronze" aria-hidden />
            {t("confirmNote")}
          </p>
        </div>
      </aside>
    </form>
  );
}
