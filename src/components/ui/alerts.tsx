import { cn } from "@/lib/utils";
import { CheckCircle2, AlertCircle, Loader2 } from "lucide-react";

export function SuccessAlert({ message, className }: { message: string; className?: string }) {
  return (
    <div
      role="status"
      className={cn(
        "flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-bold text-green-800",
        className
      )}
    >
      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-green-600" aria-hidden />
      <span>{message}</span>
    </div>
  );
}

export function ErrorAlert({ message, className }: { message: string; className?: string }) {
  return (
    <div
      role="alert"
      className={cn(
        "flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-bold text-red-800",
        className
      )}
    >
      <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" aria-hidden />
      <span>{message}</span>
    </div>
  );
}

export function InfoAlert({ message, className }: { message: string; className?: string }) {
  return (
    <div
      className={cn(
        "flex items-start gap-3 rounded-xl border border-bronze/30 bg-sand/60 p-4 text-sm font-bold text-espresso",
        className
      )}
    >
      <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-bronze" aria-hidden />
      <span>{message}</span>
    </div>
  );
}

export function Spinner({ className }: { className?: string }) {
  return <Loader2 className={cn("h-5 w-5 animate-spin", className)} aria-hidden />;
}

/** نجوم التقييم (عرض أو تفاعلية) */
export function Stars({
  value,
  onChange,
  size = "h-5 w-5",
  label,
}: {
  value: number;
  onChange?: (v: number) => void;
  size?: string;
  label?: string;
}) {
  return (
    <div className="flex items-center gap-1" role={onChange ? "radiogroup" : undefined} aria-label={label}>
      {[1, 2, 3, 4, 5].map((star) =>
        onChange ? (
          <button
            key={star}
            type="button"
            onClick={() => onChange(star)}
            aria-label={`${star}`}
            className={cn(
              "transition-transform hover:scale-110",
              star <= value ? "text-bronze" : "text-line"
            )}
          >
            <svg viewBox="0 0 24 24" fill="currentColor" className={size} aria-hidden>
              <path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7-6.2-3.7-6.2 3.7 1.6-7L2 9.2l7.1-.6L12 2z" />
            </svg>
          </button>
        ) : (
          <svg
            key={star}
            viewBox="0 0 24 24"
            fill="currentColor"
            className={cn(size, star <= value ? "text-bronze" : "text-line")}
            aria-hidden
          >
            <path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7-6.2-3.7-6.2 3.7 1.6-7L2 9.2l7.1-.6L12 2z" />
          </svg>
        )
      )}
    </div>
  );
}
