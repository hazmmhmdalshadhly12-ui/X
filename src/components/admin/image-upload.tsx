"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ImagePlus, Link2, Loader2, Trash2, Upload } from "lucide-react";
import { uploadImageAction } from "@/actions/uploads";
import { ErrorAlert } from "@/components/ui/alerts";
import { cn } from "@/lib/utils";

/**
 * حقل رفع صورة إلى Supabase Storage
 * يدعم الرفع من الجهاز أو إدخال رابط جاهز
 */
export function ImageUploadField({
  value,
  onChange,
  folder,
  label = "الصورة",
  hint,
}: {
  value: string;
  onChange: (url: string) => void;
  folder: string;
  label?: string;
  hint?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [manualOpen, setManualOpen] = useState(false);

  async function handleFile(file: File) {
    setBusy(true);
    setError("");
    const fd = new FormData();
    fd.set("file", file);
    fd.set("folder", folder);
    const result = await uploadImageAction(fd);
    if (result.ok) {
      onChange(result.url);
    } else {
      setError(result.error);
    }
    setBusy(false);
  }

  return (
    <div>
      <span className="label-luxe">{label}</span>
      <div
        className={cn(
          "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-line bg-sand/40 p-5 text-center transition-colors hover:border-bronze",
          busy && "opacity-60"
        )}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          const file = e.dataTransfer.files?.[0];
          if (file) void handleFile(file);
        }}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === "Enter" && inputRef.current?.click()}
      >
        {value ? (
          <div className="relative aspect-16/9 w-full max-w-xs overflow-hidden rounded-lg">
            <Image src={value} alt={label} fill sizes="320px" className="object-cover" unoptimized />
          </div>
        ) : (
          <ImagePlus className="h-8 w-8 text-bronze" aria-hidden />
        )}
        <span className="flex items-center gap-1.5 text-xs font-bold text-espresso/70">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Upload className="h-4 w-4" aria-hidden />}
          {busy ? "جارٍ الرفع..." : "اسحب صورة هنا أو اضغط للاختيار (بحد أقصى 5MB)"}
        </span>
        {hint && <span className="text-[11px] text-ink/45">{hint}</span>}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void handleFile(file);
          e.target.value = "";
        }}
      />

      <div className="mt-2 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setManualOpen((v) => !v)}
          className="inline-flex items-center gap-1 text-xs font-bold text-bronze hover:text-bronze-dark"
        >
          <Link2 className="h-3.5 w-3.5" aria-hidden />
          استخدام رابط صورة جاهز
        </button>
        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            className="inline-flex items-center gap-1 text-xs font-bold text-red-600 hover:text-red-700"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden />
            إزالة الصورة
          </button>
        )}
      </div>

      {manualOpen && (
        <input
          type="url"
          dir="ltr"
          placeholder="https://..."
          defaultValue={value}
          className="input-luxe mt-2"
          onBlur={(e) => onChange(e.target.value.trim())}
        />
      )}

      {error && <ErrorAlert message={error} className="mt-2 p-2.5 text-xs" />}
    </div>
  );
}
