"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { MailOpen, Mail, Phone, ChevronDown } from "lucide-react";
import type { Message } from "@/lib/types";
import { deleteMessageAction, setMessageReadAction } from "@/actions/admin/inbox";
import { ConfirmDeleteButton } from "./confirm-delete";
import { cn, formatDate, telLink } from "@/lib/utils";

const SUBJECT_LABELS: Record<string, string> = {
  general: "استفسار عام",
  offer: "استفسار عن عرض",
  product: "استفسار عن منتج",
  complaint: "شكوى",
  other: "أخرى",
};

/** صندوق الرسائل الواردة */
export function MessagesManager({ messages }: { messages: Message[] }) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const [expanded, setExpanded] = useState<string | null>(null);

  const refresh = () => startTransition(() => router.refresh());
  const visible = filter === "all" ? messages : messages.filter((m) => !m.is_read);

  if (messages.length === 0) {
    return (
      <div className="card-luxe p-10 text-center text-sm text-ink/50">
        لا توجد رسائل بعد — ستظهر هنا فور وصول أي رسالة من الموقع.
      </div>
    );
  }

  return (
    <>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setFilter("all")}
          className={cn(
            "rounded-full px-4 py-1.5 text-xs font-bold transition-colors",
            filter === "all" ? "bg-espresso text-cream" : "bg-sand text-espresso hover:bg-linen"
          )}
        >
          الكل ({messages.length})
        </button>
        <button
          type="button"
          onClick={() => setFilter("unread")}
          className={cn(
            "rounded-full px-4 py-1.5 text-xs font-bold transition-colors",
            filter === "unread" ? "bg-espresso text-cream" : "bg-sand text-espresso hover:bg-linen"
          )}
        >
          غير مقروءة ({messages.filter((m) => !m.is_read).length})
        </button>
      </div>

      <div className="space-y-3">
        {visible.map((msg) => {
          const isOpen = expanded === msg.id;
          return (
            <div
              key={msg.id}
              className={cn("card-luxe overflow-hidden", !msg.is_read && "border-bronze/40")}
            >
              <button
                type="button"
                className="flex w-full items-center gap-3 p-4 text-start"
                onClick={() => {
                  setExpanded(isOpen ? null : msg.id);
                  if (!msg.is_read) {
                    void setMessageReadAction(msg.id, true).then(refresh);
                  }
                }}
                aria-expanded={isOpen}
              >
                <span
                  className={cn(
                    "flex h-10 w-10 shrink-0 items-center justify-center rounded-full",
                    msg.is_read ? "bg-sand text-ink/40" : "bg-bronze text-white"
                  )}
                >
                  {msg.is_read ? <MailOpen className="h-4 w-4" aria-hidden /> : <Mail className="h-4 w-4" aria-hidden />}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold text-espresso">{msg.name}</span>
                    <span className="badge-soft !py-0.5 !text-[10px]">
                      {SUBJECT_LABELS[msg.subject ?? ""] ?? msg.subject}
                    </span>
                    {!msg.is_read && (
                      <span className="rounded-full bg-bronze px-2 py-0.5 text-[10px] font-bold text-white">
                        جديدة
                      </span>
                    )}
                  </div>
                  <span className="mt-0.5 block truncate text-xs text-ink/55">{msg.body}</span>
                </div>
                <span className="shrink-0 text-[10px] text-ink/40">
                  {formatDate(msg.created_at, "ar")}
                </span>
                <ChevronDown
                  className={cn("h-4 w-4 shrink-0 text-ink/40 transition-transform", isOpen && "rotate-180")}
                  aria-hidden
                />
              </button>

              {isOpen && (
                <div className="border-t border-line bg-sand/30 p-4">
                  <p className="text-sm leading-8 text-ink/80">{msg.body}</p>
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <a
                      href={telLink(msg.phone)}
                      dir="ltr"
                      className="inline-flex items-center gap-1.5 rounded-full bg-espresso px-4 py-2 text-xs font-bold text-cream hover:bg-bronze-dark"
                    >
                      <Phone className="h-3.5 w-3.5" aria-hidden />
                      {msg.phone}
                    </a>
                    <a
                      href={`https://wa.me/${msg.phone.replace(/[^0-9]/g, "").replace(/^0/, "20")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#1faa55] px-4 py-2 text-xs font-bold text-white hover:bg-[#178a43]"
                    >
                      واتساب
                    </a>
                    {msg.email && (
                      <a
                        href={`mailto:${msg.email}`}
                        dir="ltr"
                        className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-4 py-2 text-xs font-bold text-espresso hover:border-bronze"
                      >
                        {msg.email}
                      </a>
                    )}
                    <span className="flex-1" />
                    <ConfirmDeleteButton
                      small
                      onConfirm={async () => {
                        await deleteMessageAction(msg.id);
                        refresh();
                      }}
                    />
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </>
  );
}
