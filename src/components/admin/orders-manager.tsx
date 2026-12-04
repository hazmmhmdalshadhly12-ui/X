"use client";

import { Fragment, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, Phone, ShoppingBag, FileText } from "lucide-react";
import type { Order, OrderItem, OrderStatus } from "@/lib/types";
import { deleteOrderAction, updateOrderStatusAction } from "@/actions/admin/inbox";
import { ConfirmDeleteButton } from "./confirm-delete";
import { cn, formatDate, formatPrice, telLink } from "@/lib/utils";

const STATUS: Array<{ value: OrderStatus; label: string; className: string }> = [
  { value: "new", label: "جديد", className: "bg-bronze text-white" },
  { value: "contacted", label: "تم التواصل", className: "bg-blue-100 text-blue-800" },
  { value: "confirmed", label: "مؤكد", className: "bg-green-100 text-green-800" },
  { value: "delivered", label: "تم التسليم", className: "bg-green-600 text-white" },
  { value: "cancelled", label: "ملغي", className: "bg-red-100 text-red-700" },
];

/** شارة نوع الطلب: متجر مباشر أو طلب عرض سعر */
function SourceBadge({ order }: { order: Order }) {
  if (order.source === "store") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-bronze/10 px-2 py-0.5 text-[10px] font-black text-bronze-dark">
        <ShoppingBag className="h-3 w-3" aria-hidden />
        طلب متجر
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-sand px-2 py-0.5 text-[10px] font-black text-espresso/60">
      <FileText className="h-3 w-3" aria-hidden />
      عرض سعر
    </span>
  );
}

/** جدول أصناف طلب المتجر */
function ItemsTable({ items }: { items: OrderItem[] }) {
  return (
    <table className="w-full text-xs">
      <thead>
        <tr className="text-espresso/50">
          <th className="px-3 py-2 text-start font-bold">الصنف</th>
          <th className="px-3 py-2 text-start font-bold">سعر الوحدة</th>
          <th className="px-3 py-2 text-start font-bold">الكمية</th>
          <th className="px-3 py-2 text-start font-bold">الإجمالي</th>
        </tr>
      </thead>
      <tbody>
        {items.map((item) => (
          <tr key={item.id} className="border-t border-line/60">
            <td className="px-3 py-2.5 font-bold text-espresso">{item.product_name_snapshot}</td>
            <td className="px-3 py-2.5 text-ink/70">{formatPrice(item.unit_price, "ar")}</td>
            <td className="px-3 py-2.5 text-ink/70">{item.quantity}</td>
            <td className="px-3 py-2.5 font-black text-bronze-dark">
              {formatPrice(item.line_total, "ar")}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** إدارة الطلبات مع تحديث الحالة وعرض أصناف طلبات المتجر */
export function OrdersManager({ orders }: { orders: Order[] }) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [filter, setFilter] = useState<OrderStatus | "all">("all");
  const [expanded, setExpanded] = useState<string | null>(null);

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
              <th>الطلب</th>
              <th>الإجمالي</th>
              <th>ملاحظات</th>
              <th>التاريخ</th>
              <th>الحالة</th>
              <th>إجراءات</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((order) => {
              const hasItems = (order.items?.length ?? 0) > 0;
              const isOpen = expanded === order.id;
              return (
                <Fragment key={order.id}>
                  <tr className={order.status === "new" ? "bg-sand/30" : ""}>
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
                    <td className="max-w-52">
                      <div className="flex flex-col gap-1">
                        <SourceBadge order={order} />
                        {order.order_number ? (
                          <span className="font-mono text-[11px] font-black text-espresso" dir="ltr">
                            {order.order_number}
                          </span>
                        ) : (
                          <span className="truncate text-xs font-bold text-espresso">
                            {order.product_name_snapshot ?? "طلب عام"}
                          </span>
                        )}
                        {order.address && (
                          <span className="block truncate text-[11px] text-ink/45">{order.address}</span>
                        )}
                        {hasItems && (
                          <button
                            type="button"
                            onClick={() => setExpanded(isOpen ? null : order.id)}
                            className="inline-flex w-fit items-center gap-1 text-[11px] font-bold text-bronze hover:text-bronze-dark"
                            aria-expanded={isOpen}
                          >
                            <ChevronDown
                              className={cn("h-3.5 w-3.5 transition-transform", isOpen && "rotate-180")}
                              aria-hidden
                            />
                            الأصناف ({order.items!.length})
                          </button>
                        )}
                      </div>
                    </td>
                    <td className="whitespace-nowrap text-sm font-black text-bronze-dark">
                      {order.total_amount != null ? formatPrice(order.total_amount, "ar") : "—"}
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
                  {isOpen && hasItems && (
                    <tr className="bg-linen/40">
                      <td colSpan={8}>
                        <ItemsTable items={order.items!} />
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
