import { getGallery } from "@/lib/data/site-data";
import { GalleryManager } from "@/components/admin/gallery-manager";

export const dynamic = "force-dynamic";

export default async function AdminGalleryPage() {
  const items = await getGallery(false);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-espresso">معرض الأعمال</h1>
        <p className="mt-1 text-sm text-ink/55">إدارة صور المعرض ({items.length} صورة).</p>
      </div>
      <GalleryManager items={items} />
    </div>
  );
}
