import { getCategories } from "@/lib/data/site-data";
import { ProductForm } from "@/components/admin/product-form";

export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  const categories = await getCategories(false);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-espresso">إضافة منتج جديد</h1>
        <p className="mt-1 text-sm text-ink/55">املأ البيانات ثم اضغط حفظ — يظهر المنتج فوراً على الموقع.</p>
      </div>
      <ProductForm categories={categories} />
    </div>
  );
}
