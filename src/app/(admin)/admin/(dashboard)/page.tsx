import Link from "next/link";
import {
  Package,
  Images,
  Mail,
  ClipboardList,
  Eye,
  MessageSquareQuote,
  ArrowLeft,
  Inbox,
} from "lucide-react";
import { getAdminStats } from "@/lib/data/site-data";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

const ORDER_STATUS_LABELS: Record<string, string> = {
  new: "جديد",
  contacted: "تم التواصل",
  confirmed: "مؤكد",
  delivered: "تم التسليم",
  cancelled: "ملغي",
};

function StatCard({
  href,
  label,
  value,
  sub,
  Icon,
  accent = false,
}: {
  href: string;
  label: string;
  value: string | number;
  sub?: string;
  Icon: typeof Package;
  accent?: boolean;
}) {
  return (
    <Link
      href={href}
      className={`card-luxe group flex items-center gap-4 p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-(--shadow-lift) ${accent ? "border-bronze/40 bg-sand/50" : ""}`}
    >
      <span
        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${accent ? "bg-bronze text-white" : "bg-sand text-bronze"}`}
      >
        <Icon className="h-6 w-6" aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <span className="block text-xs font-bold text-ink/50">{label}</span>
        <span className="text-2xl font-black text-espresso">{value}</span>
        {sub && <span className="block text-[11px] text-ink/45">{sub}</span>}
      </div>
      <ArrowLeft className="h-4 w-4 text-ink/25 transition-all group-hover:-translate-x-1 group-hover:text-bronze" aria-hidden />
    </Link>
  );
}

export default async function AdminDashboardPage() {
  const stats = await getAdminStats();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold text-espresso">نظرة عامة</h1>
        <p className="mt-1 text-sm text-ink/55">ملخص آخر نشاط الموقع وطلبات العملاء.</p>
      </div>

      {/* بطاقات الإحصائيات */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          href="/admin/messages"
          label="رسائل غير مقروءة"
          value={stats.unreadMessages}
          Icon={Mail}
          accent={stats.unreadMessages > 0}
        />
        <StatCard
          href="/admin/orders"
          label="طلبات جديدة"
          value={stats.newOrders}
          sub={`إجمالي الطلبات: ${stats.totalOrders}`}
          Icon={ClipboardList}
          accent={stats.newOrders > 0}
        />
        <StatCard href="/admin/products" label="المنتجات والعروض" value={stats.productsCount} Icon={Package} />
        <StatCard href="/admin/gallery" label="صور المعرض" value={stats.galleryCount} Icon={Images} />
        <StatCard
          href="/admin/testimonials"
          label="آراء بانتظار المراجعة"
          value={stats.pendingTestimonials}
          Icon={MessageSquareQuote}
          accent={stats.pendingTestimonials > 0}
        />
        <StatCard href="/admin" label="زيارات آخر 7 أيام" value={stats.views7d} Icon={Eye} />
        <StatCard href="/admin" label="زيارات آخر 30 يوماً" value={stats.views30d} Icon={Eye} />
        <StatCard href="/admin/settings" label="إعدادات الموقع" value="إدارة" Icon={Package} />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        {/* أحدث الطلبات */}
        <section className="card-luxe overflow-hidden">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <h2 className="font-display text-lg font-bold text-espresso">أحدث الطلبات</h2>
            <Link href="/admin/orders" className="text-xs font-bold text-bronze hover:text-bronze-dark">
              عرض الكل
            </Link>
          </div>
          {stats.recentOrders.length === 0 ? (
            <p className="flex items-center gap-2 p-6 text-sm text-ink/45">
              <Inbox className="h-4 w-4" aria-hidden />
              لا توجد طلبات بعد — ستظهر هنا مباشرة عند وصولها.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="table-luxe">
                <thead>
                  <tr>
                    <th>العميل</th>
                    <th>المطلوب</th>
                    <th>الحالة</th>
                    <th>التاريخ</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.recentOrders.map((order) => (
                    <tr key={order.id}>
                      <td>
                        <span className="block font-bold text-espresso">{order.customer_name}</span>
                        <span dir="ltr" className="block text-[11px] text-ink/50">
                          {order.phone}
                        </span>
                      </td>
                      <td className="max-w-40 truncate text-xs">{order.product_name_snapshot ?? "طلب عام"}</td>
                      <td>
                        <span className="badge-soft">{ORDER_STATUS_LABELS[order.status] ?? order.status}</span>
                      </td>
                      <td className="whitespace-nowrap text-[11px] text-ink/50">
                        {formatDate(order.created_at, "ar")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* أحدث الرسائل */}
        <section className="card-luxe overflow-hidden">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <h2 className="font-display text-lg font-bold text-espresso">أحدث الرسائل</h2>
            <Link href="/admin/messages" className="text-xs font-bold text-bronze hover:text-bronze-dark">
              عرض الكل
            </Link>
          </div>
          {stats.recentMessages.length === 0 ? (
            <p className="flex items-center gap-2 p-6 text-sm text-ink/45">
              <Inbox className="h-4 w-4" aria-hidden />
              لا توجد رسائل بعد.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="table-luxe">
                <thead>
                  <tr>
                    <th>المرسل</th>
                    <th>الموضوع</th>
                    <th>التاريخ</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {stats.recentMessages.map((msg) => (
                    <tr key={msg.id} className={msg.is_read ? "opacity-60" : ""}>
                      <td>
                        <span className="block font-bold text-espresso">{msg.name}</span>
                        <span dir="ltr" className="block text-[11px] text-ink/50">
                          {msg.phone}
                        </span>
                      </td>
                      <td className="max-w-40 truncate text-xs">{msg.body}</td>
                      <td className="whitespace-nowrap text-[11px] text-ink/50">
                        {formatDate(msg.created_at, "ar")}
                      </td>
                      <td>
                        {!msg.is_read && (
                          <span className="inline-block h-2 w-2 rounded-full bg-bronze" aria-label="غير مقروءة" />
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
