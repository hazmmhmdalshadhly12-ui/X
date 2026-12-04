"use client";

import { useState } from "react";
import { Trash2, AlertTriangle } from "lucide-react";

/** زر حذف مع تأكيد — يستقبل دالة الحذف المنفذة */
export function ConfirmDeleteButton({
  onConfirm,
  confirmText = "هل أنت متأكد من الحذف؟ لا يمكن التراجع.",
  label = "حذف",
  small = false,
}: {
  onConfirm: () => void | Promise<void>;
  confirmText?: string;
  label?: string;
  small?: boolean;
}) {
  const [confirming, setConfirming] = useState(false);

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className={`inline-flex items-center gap-1 rounded-lg font-bold text-red-600 transition-colors hover:bg-red-50 ${small ? "px-2 py-1 text-xs" : "px-3 py-1.5 text-sm"}`}
      >
        <Trash2 className="h-3.5 w-3.5" aria-hidden />
        {label}
      </button>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-lg bg-red-50 p-1" role="alert">
      <AlertTriangle className="ms-1 h-3.5 w-3.5 text-red-600" aria-hidden />
      <span className="text-[11px] font-bold text-red-700">{confirmText}</span>
      <button
        type="button"
        onClick={() => void onConfirm()}
        className="rounded-md bg-red-600 px-2 py-1 text-[11px] font-bold text-white hover:bg-red-700"
      >
        تأكيد
      </button>
      <button
        type="button"
        onClick={() => setConfirming(false)}
        className="rounded-md bg-white px-2 py-1 text-[11px] font-bold text-espresso hover:bg-sand"
      >
        إلغاء
      </button>
    </span>
  );
}
