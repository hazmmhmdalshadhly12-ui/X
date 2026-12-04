import { getSiteSettings } from "@/lib/data/site-data";
import { SettingsManager } from "@/components/admin/settings-manager";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const settings = await getSiteSettings();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-espresso">إعدادات الموقع</h1>
        <p className="mt-1 text-sm text-ink/55">
          بيانات النشاط ومحتوى الصفحة الرئيسية — تُطبق فوراً على كل صفحات الموقع.
        </p>
      </div>
      <SettingsManager settings={settings} />
    </div>
  );
}
