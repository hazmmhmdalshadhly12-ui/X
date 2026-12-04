import { getTestimonials } from "@/lib/data/site-data";
import { TestimonialsManager } from "@/components/admin/testimonials-manager";

export const dynamic = "force-dynamic";

export default async function AdminTestimonialsPage() {
  const testimonials = await getTestimonials(false);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-espresso">آراء العملاء</h1>
        <p className="mt-1 text-sm text-ink/55">
          مراجعة الآراء الواردة من نموذج الموقع ونشرها ({testimonials.length}).
        </p>
      </div>
      <TestimonialsManager testimonials={testimonials} />
    </div>
  );
}
