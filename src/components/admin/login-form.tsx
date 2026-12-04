"use client";

import { useActionState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { LockKeyhole, LogIn } from "lucide-react";
import { adminSignInAction } from "@/actions/auth";
import { adminLoginSchema, idleState, type ActionState, type AdminLoginValues } from "@/lib/validations";
import { TextField } from "@/components/ui/fields";
import { ErrorAlert, InfoAlert, Spinner } from "@/components/ui/alerts";

/** نموذج تسجيل دخول الإدارة */
export function LoginForm({ configured }: { configured: boolean }) {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(
    adminSignInAction,
    idleState
  );

  const form = useForm<AdminLoginValues>({
    resolver: zodResolver(adminLoginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = form.handleSubmit((data) => {
    const fd = new FormData();
    fd.set("email", data.email);
    fd.set("password", data.password);
    formAction(fd);
  });

  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate>
      {!configured && (
        <InfoAlert message="Supabase غير مربوط بعد — لن يعمل تسجيل الدخول حتى إكمال الإعداد (راجع docs/SUPABASE_SETUP.md)." />
      )}
      {state.status === "error" && <ErrorAlert message={state.message} />}

      <TextField
        label="البريد الإلكتروني"
        type="email"
        dir="ltr"
        placeholder="admin@example.com"
        autoComplete="username"
        error={form.formState.errors.email?.message}
        {...form.register("email")}
      />
      <TextField
        label="كلمة المرور"
        type="password"
        dir="ltr"
        autoComplete="current-password"
        error={form.formState.errors.password?.message}
        {...form.register("password")}
      />

      <button type="submit" disabled={pending} className="btn-bronze w-full py-3.5">
        {pending ? <Spinner /> : <LogIn className="h-4 w-4 rtl:rotate-180" aria-hidden />}
        {pending ? "جارٍ التحقق..." : "تسجيل الدخول"}
      </button>

      <p className="flex items-center justify-center gap-1.5 text-center text-[11px] leading-5 text-ink/45">
        <LockKeyhole className="h-3 w-3" aria-hidden />
        الجلسة محمية، والصلاحيات مفروضة على مستوى قاعدة البيانات (RLS)
      </p>
    </form>
  );
}
