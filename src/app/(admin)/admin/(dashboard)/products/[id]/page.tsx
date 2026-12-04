import { notFound } from "next/navigation";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getCategories } from "@/lib/data/site-data";
import { demoProducts } from "@/lib/demo-data";
import { ProductForm } from "@/components/admin/product-form";
import type { Product } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const categories = await getCategories(false);

  let product: Product | undefined;

  if (isSupabaseConfigured()) {
    const supabase = await getSupabaseServerClient();
    const { data } = await supabase.from("products").select("*").eq("id", id).maybeSingle();
    product = (data as Product) ?? undefined;
  } else {
    product = demoProducts.find((p) => p.id === id);
  }

  if (!product) notFound();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-espresso">تعديل المنتج</h1>
        <p className="mt-1 text-sm text-ink/55">{product.name_ar}</p>
      </div>
      <ProductForm categories={categories} product={product} />
    </div>
  );
}
