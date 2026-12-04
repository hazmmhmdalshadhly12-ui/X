"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Save, Store, ImageIcon, BookOpen } from "lucide-react";
import type { SiteSettings } from "@/lib/types";
import {
  saveAboutSettingsAction,
  saveBusinessSettingsAction,
  saveHeroSettingsAction,
} from "@/actions/admin/settings";
import {
  aboutSettingsSchema,
  businessSettingsSchema,
  heroSettingsSchema,
  type AboutSettingsInput,
  type AboutSettingsValues,
  type BusinessSettingsInput,
  type BusinessSettingsValues,
  type HeroSettingsInput,
  type HeroSettingsValues,
} from "@/lib/validations";
import { TextField, TextAreaField } from "@/components/ui/fields";
import { ErrorAlert, Spinner, SuccessAlert } from "@/components/ui/alerts";
import { ImageUploadField } from "./image-upload";
import { cn } from "@/lib/utils";

const TABS = [
  { key: "business", label: "بيانات النشاط", Icon: Store },
  { key: "hero", label: "الواجهة الرئيسية", Icon: ImageIcon },
  { key: "about", label: "قسم من نحن", Icon: BookOpen },
] as const;

/** إعدادات الموقع بثلاث تبويبات */
export function SettingsManager({ settings }: { settings: SiteSettings }) {
  const [tab, setTab] = useState<(typeof TABS)[number]["key"]>("business");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {TABS.map(({ key, label, Icon }) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={cn(
              "inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition-colors",
              tab === key ? "bg-espresso text-cream" : "bg-sand text-espresso hover:bg-linen"
            )}
          >
            <Icon className="h-4 w-4" aria-hidden />
            {label}
          </button>
        ))}
      </div>

      {tab === "business" && <BusinessForm initial={settings.business} />}
      {tab === "hero" && <HeroForm initial={settings.hero} />}
      {tab === "about" && <AboutForm initial={settings.about} />}
    </div>
  );
}

function FormShell({
  title,
  desc,
  saving,
  error,
  saved,
  onSubmit,
  children,
}: {
  title: string;
  desc: string;
  saving: boolean;
  error: string;
  saved: boolean;
  onSubmit: () => void;
  children: React.ReactNode;
}) {
  return (
    <form onSubmit={onSubmit} className="card-luxe space-y-5 p-6">
      <div>
        <h2 className="font-display text-lg font-bold text-espresso">{title}</h2>
        <p className="mt-1 text-xs text-ink/55">{desc}</p>
      </div>
      {error && <ErrorAlert message={error} />}
      {saved && <SuccessAlert message="تم الحفظ بنجاح — التغييرات ظاهرة على الموقع الآن." />}
      {children}
      <button type="submit" disabled={saving} className="btn-bronze px-8">
        {saving ? <Spinner /> : <Save className="h-4 w-4" aria-hidden />}
        {saving ? "جارٍ الحفظ..." : "حفظ"}
      </button>
    </form>
  );
}

function BusinessForm({ initial }: { initial: SiteSettings["business"] }) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  const form = useForm<BusinessSettingsInput, unknown, BusinessSettingsValues>({
    resolver: zodResolver(businessSettingsSchema),
    defaultValues: initial,
  });

  const onSubmit = form.handleSubmit(async (values: BusinessSettingsValues) => {
    setSaving(true);
    setError("");
    setSaved(false);
    const result = await saveBusinessSettingsAction(values);
    setSaving(false);
    if (result.ok) setSaved(true);
    else setError(result.error);
  });

  return (
    <FormShell
      title="بيانات النشاط التجاري"
      desc="الأرقام والعناوين التي تظهر في الهيدر والفوتر وصفحة التواصل وخرائط جوجل."
      saving={saving}
      error={error}
      saved={saved}
      onSubmit={onSubmit}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="اسم النشاط (عربي) *" {...form.register("name_ar")} />
        <TextField label="Business name (English) *" dir="ltr" {...form.register("name_en")} />
        <TextField label="الشعار النصي (عربي)" {...form.register("tagline_ar")} />
        <TextField label="Tagline (English)" dir="ltr" {...form.register("tagline_en")} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label="رقم الهاتف"
          dir="ltr"
          placeholder="01012345678"
          hint="يظهر في الهيدر وصفحة التواصل"
          {...form.register("phone")}
        />
        <TextField
          label="رقم واتساب"
          dir="ltr"
          placeholder="201012345678"
          hint="أرقام فقط مع كود الدولة بدون +"
          error={form.formState.errors.whatsapp?.message}
          {...form.register("whatsapp")}
        />
      </div>
      <TextField label="البريد الإلكتروني" dir="ltr" type="email" {...form.register("email")} />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="العنوان (عربي)" {...form.register("address_ar")} />
        <TextField label="Address (English)" dir="ltr" {...form.register("address_en")} />
        <TextField label="مواعيد العمل (عربي)" {...form.register("working_hours_ar")} />
        <TextField label="Working hours (English)" dir="ltr" {...form.register("working_hours_en")} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label="رابط خريطة جوجل (Embed)"
          dir="ltr"
          placeholder="https://www.google.com/maps/embed?..."
          hint="من خرائط جوجل: مشاركة > تضمين خريطة > انسخ رابط src"
          {...form.register("map_url")}
        />
        <TextField label="رابط صفحة فيسبوك" dir="ltr" {...form.register("facebook_url")} />
        <TextField label="رابط إنستجرام" dir="ltr" {...form.register("instagram_url")} />
        <TextField label="رابط تيك توك" dir="ltr" {...form.register("tiktok_url")} />
      </div>
    </FormShell>
  );
}

function HeroForm({ initial }: { initial: SiteSettings["hero"] }) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  const form = useForm<HeroSettingsInput, unknown, HeroSettingsValues>({
    resolver: zodResolver(heroSettingsSchema),
    defaultValues: initial,
  });

  const onSubmit = form.handleSubmit(async (values: HeroSettingsValues) => {
    setSaving(true);
    setError("");
    setSaved(false);
    const result = await saveHeroSettingsAction(values);
    setSaving(false);
    if (result.ok) setSaved(true);
    else setError(result.error);
  });

  return (
    <FormShell
      title="الواجهة الرئيسية (Hero)"
      desc="العنوان الكبير والوصف والصورة في أعلى الصفحة الرئيسية."
      saving={saving}
      error={error}
      saved={saved}
      onSubmit={onSubmit}
    >
      <TextField label="العنوان الرئيسي (عربي) *" {...form.register("title_ar")} />
      <TextField label="Main title (English) *" dir="ltr" {...form.register("title_en")} />
      <TextAreaField label="الوصف (عربي) *" rows={3} {...form.register("subtitle_ar")} />
      <TextAreaField label="Subtitle (English) *" dir="ltr" rows={3} {...form.register("subtitle_en")} />
      <ImageUploadField
        label="صورة الواجهة"
        folder="settings"
        hint="يفضل صورة عريضة بجودة عالية (مقاس 1440×720 أو أكبر)"
        value={form.watch("image")}
        onChange={(url) => form.setValue("image", url, { shouldValidate: true })}
      />
      {form.formState.errors.image && (
        <p className="text-xs font-bold text-red-600">{form.formState.errors.image.message}</p>
      )}
    </FormShell>
  );
}

function AboutForm({ initial }: { initial: SiteSettings["about"] }) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  const form = useForm<AboutSettingsInput, unknown, AboutSettingsValues>({
    resolver: zodResolver(aboutSettingsSchema),
    defaultValues: initial,
  });

  const onSubmit = form.handleSubmit(async (values: AboutSettingsValues) => {
    setSaving(true);
    setError("");
    setSaved(false);
    const result = await saveAboutSettingsAction(values);
    setSaving(false);
    if (result.ok) setSaved(true);
    else setError(result.error);
  });

  return (
    <FormShell
      title="قسم «من نحن»"
      desc="نبذة النشاط التي تظهر في صفحة من نحن (الفقرة الأولى)."
      saving={saving}
      error={error}
      saved={saved}
      onSubmit={onSubmit}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="عنوان القسم (عربي) *" {...form.register("title_ar")} />
        <TextField label="Section title (English) *" dir="ltr" {...form.register("title_en")} />
      </div>
      <TextAreaField label="النص (عربي) *" rows={5} {...form.register("body_ar")} />
      <TextAreaField label="Body (English) *" dir="ltr" rows={5} {...form.register("body_en")} />
      <ImageUploadField
        label="صورة الورشة / المعرض"
        folder="settings"
        value={form.watch("workshop_image")}
        onChange={(url) => form.setValue("workshop_image", url, { shouldValidate: true })}
      />
    </FormShell>
  );
}
