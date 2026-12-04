"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Phone } from "lucide-react";
import type { Order, OrderStatus } from "@/lib/types";
import { deleteOrderAction, updateOrderStatusAction } from "@/actions/admin/inbox";
import { ConfirmDeleteButton } from "./confirm-delete";
import { cn, formatDate, telLink } from "@/lib/utils";

const STATUS: Array<{ value: OrderStatus; label: string; className: string }> = [
  { value: "new", label: "جديد", className: "bg-bronze text-white" },
  { value: "contacted", label: "تم التواصل", className: "bg-blue-100 text-blue-800" },
  { value: "confirmed", label: "مؤكد", className: "bg-green-100 text-green-800" },
  { value: "delivered", label: "تم التسليم", className: "bg-green-600 text-white" },
  { value: "cancelled", label: "ملغي", className: "bg-red-100 text-red-700" },
];

/** إدارة الطلبات مع تحديث الحالة */
export function OrdersManager({ orders }: { orders: Order[] }) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [filter, setFilter] = useState<OrderStatus | "all">("all");

  const refresh = () => startTransition(() => router.refresh());
  const visible = filter === "all" ? orders : orders.filter((o) => o.status === filter);

  if (orders.length === 0) {
    return (
      <div className="card-luxe p-10 text-center text-sm text-ink/50">
        لا توجد طلبات بعد — ستظهر هنا فور وصول أي طلب من الموقع.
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
          الكل ({orders.length})
        </button>
        {STATUS.map((s) => {
          const count = orders.filter((o) => o.status === s.value).length;
          return (
            <button
              key={s.value}
              type="button"
              onClick={() => setFilter(s.value)}
              className={cn(
                "rounded-full px-4 py-1.5 text-xs font-bold transition-colors",
                filter === s.value ? "bg-espresso text-cream" : "bg-sand text-espresso hover:bg-linen"
              )}
            >
              {s.label} ({count})
            </button>
          );
        })}
      </div>

      <div className="card-luxe overflow-x-auto">
        <table className="table-luxe">
          <thead>
            <tr>
              <th>العميل</th>
              <th>المدينة</th>
              <th>المطلوب</th>
              <th>ملاحظات</th>
              <th>التاريخ</th>
              <th>الحالة</th>
              <th>إجراءات</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((order) => (
              <tr key={order.id} className={order.status === "new" ? "bg-sand/30" : ""}>
                <td>
                  <span className="block text-sm font-bold text-espresso">{order.customer_name}</span>
                  <a
                    href={telLink(order.phone)}
                    dir="ltr"
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-bronze hover:text-bronze-dark"
                  >
                    <Phone className="h-3 w-3" aria-hidden />
                    {order.phone}
                  </a>
                </td>
                <td className="text-xs">{order.city ?? "—"}</td>
                <td className="max-w-44">
                  <span className="block truncate text-xs font-bold text-espresso">
                    {order.product_name_snapshot ?? "طلب عام"}
                  </span>
                  {order.address && (
                    <span className="block truncate text-[11px] text-ink/45">{order.address}</span>
                  )}
                </td>
                <td className="max-w-44">
                  <span className="block truncate text-xs text-ink/60">{order.notes ?? "—"}</span>
                </td>
                <td className="whitespace-nowrap text-[11px] text-ink/50">
                  {formatDate(order.created_at, "ar")}
                </td>
                <td>
                  <select
                    value={order.status}
                    onChange={async (e) => {
                      await updateOrderStatusAction(order.id, e.target.value);
                      refresh();
                    }}
                    className={cn(
                      "cursor-pointer rounded-full border-0 px-3 py-1.5 text-xs font-bold outline-none",
                      STATUS.find((s) => s.value === order.status)?.className
                    )}
                    aria-label="حالة الطلب"
                  >
                    {STATUS.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </td>
                <td>
                  <ConfirmDeleteButton
                    small
                    onConfirm={async () => {
                      await deleteOrderAction(order.id);
                      refresh();
                    }}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
