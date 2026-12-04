import { getCategories } from "@/lib/data/site-data";
import { CategoriesManager } from "@/components/admin/categories-manager";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  const categories = await getCategories(false);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-espresso">التصنيفات</h1>
        <p className="mt-1 text-sm text-ink/55">
          تصنيفات الأثاث التي تظهر في الصفحة الرئيسية وصفحة المنتجات ({categories.length}).
        </p>
      </div>
      <CategoriesManager categories={categories} />
    </div>
  );
}
