import { getAdminOrders } from "@/lib/data/site-data";
import { OrdersManager } from "@/components/admin/orders-manager";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  const orders = await getAdminOrders();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-espresso">طلبات العملاء</h1>
        <p className="mt-1 text-sm text-ink/55">
          طلبات المتجر المباشرة وطلبات عروض الأسعار الواردة من الموقع ({orders.length}).
        </p>
      </div>
      <OrdersManager orders={orders} />
    </div>
  );
}
