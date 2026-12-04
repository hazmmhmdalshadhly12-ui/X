import { getFaqs } from "@/lib/data/site-data";
import { FaqManager } from "@/components/admin/faq-manager";

export const dynamic = "force-dynamic";

export default async function AdminFaqPage() {
  const faqs = await getFaqs(false);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-espresso">الأسئلة الشائعة</h1>
        <p className="mt-1 text-sm text-ink/55">إدارة الأسئلة والأجوبة ({faqs.length}).</p>
      </div>
      <FaqManager faqs={faqs} />
    </div>
  );
}
