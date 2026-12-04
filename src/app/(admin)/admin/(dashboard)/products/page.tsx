import Link from "next/link";
import { Plus } from "lucide-react";
import { getAdminProducts, getCategories } from "@/lib/data/site-data";
import { ProductsTable } from "@/components/admin/products-table";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const [products, categories] = await Promise.all([
    getAdminProducts(),
    getCategories(false),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-espresso">المنتجات والعروض</h1>
          <p className="mt-1 text-sm text-ink/55">
            إضافة وتعديل المنتجات والعروض المعروضة على الموقع ({products.length} عنصر).
          </p>
        </div>
        <Link href="/admin/products/new" className="btn-bronze text-sm">
          <Plus className="h-4 w-4" aria-hidden />
          منتج جديد
        </Link>
      </div>

      <ProductsTable products={products} categories={categories} />
    </div>
  );
}
