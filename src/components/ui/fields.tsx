"use client";

import { forwardRef } from "react";
import { cn } from "@/lib/utils";

type FieldProps = React.InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string;
  hint?: string;
};

/** حقل إدخال موحد مع عنوان ورسالة خطأ */
export const TextField = forwardRef<HTMLInputElement, FieldProps>(function TextField(
  { label, error, hint, className, id, ...rest },
  ref
) {
  const inputId = id ?? rest.name;
  return (
    <div className={className}>
      <label htmlFor={inputId} className="label-luxe">
        {label}
      </label>
      <input
        ref={ref}
        id={inputId}
        className={cn("input-luxe", error && "border-red-400 focus:border-red-400 focus:ring-red-200")}
        aria-invalid={error ? true : undefined}
        {...rest}
      />
      {hint && !error && <p className="mt-1 text-xs text-ink/50">{hint}</p>}
      {error && <p className="mt-1 text-xs font-bold text-red-600">{error}</p>}
    </div>
  );
});

type TextAreaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string;
  error?: string;
};

export const TextAreaField = forwardRef<HTMLTextAreaElement, TextAreaProps>(
  function TextAreaField({ label, error, className, id, ...rest }, ref) {
    const inputId = id ?? rest.name;
    return (
      <div className={className}>
        <label htmlFor={inputId} className="label-luxe">
          {label}
        </label>
        <textarea
          ref={ref}
          id={inputId}
          className={cn(
            "input-luxe min-h-28 resize-y",
            error && "border-red-400 focus:border-red-400 focus:ring-red-200"
          )}
          aria-invalid={error ? true : undefined}
          {...rest}
        />
        {error && <p className="mt-1 text-xs font-bold text-red-600">{error}</p>}
      </div>
    );
  }
);

type SelectProps = React.SelectHTMLAttributes<HTMLSelectElement> & {
  label: string;
  error?: string;
  children: React.ReactNode;
};

export const SelectField = forwardRef<HTMLSelectElement, SelectProps>(function SelectField(
  { label, error, className, id, children, ...rest },
  ref
) {
  const inputId = id ?? rest.name;
  return (
    <div className={className}>
      <label htmlFor={inputId} className="label-luxe">
        {label}
      </label>
      <select
        ref={ref}
        id={inputId}
        className={cn(
          "input-luxe cursor-pointer",
          error && "border-red-400 focus:border-red-400 focus:ring-red-200"
        )}
        {...rest}
      >
        {children}
      </select>
      {error && <p className="mt-1 text-xs font-bold text-red-600">{error}</p>}
    </div>
  );
});
