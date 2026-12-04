# دليل النشر — من الجهاز إلى الإنترنت

المشروع متوافق مع **Vercel** (الأسهل) ومع **Cloudflare Workers** أيضاً — والمستودع مهيّأ مسبقاً لـ Cloudflare بملفات جاهزة ومُختبرة (`wrangler.jsonc` + `open-next.config.ts` + سكربتات البناء). اختر أحدهما.

---

## قبل النشر — قائمة تحقق

- [ ] نفذت ملفات `supabase/migrations/*.sql` على مشروع Supabase السحابي (وربما `seed.sql`).
- [ ] أنشأت حساب المشرف الأول (راجع `docs/ADMIN_GUIDE.md`).
- [ ] عبّأت بيانات النشاط (هاتف/واتساب/عنوان) من لوحة التحكم.
- [ ] `npm run build` يعمل بدون أخطاء محلياً.

> **مهم**: ملف `.env.local` (و أي `.env`) مستثنى من Git تلقائياً — لن يُرفع أبداً. على منصة النشر ستُدخل القيم نفسها من لوحة التحكم الخاصة بها.

---

## الطريقة الأولى: Vercel (موصى بها)

### 1) ارفع الكود إلى GitHub

```bash
git init
git add .
git commit -m "معرض الشاذلي — الإصدار الأول"
git branch -M main
git remote add origin https://github.com/USERNAME/REPO.git
git push -u origin main
```

### 2) أنشئ المشروع على Vercel

1. سجّل في [vercel.com](https://vercel.com) بحساب GitHub.
2. **Add New → Project** واختر المستودع.
3. سيكتشف Vercel إعدادات Next.js تلقائياً — لا تغيّر شيئاً في Build Settings.

### 3) أضف متغيرات البيئة

من **Settings → Environment Variables** أضف:

| المتغير | القيمة |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | رابط مشروع Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | المفتاح العام anon |
| `NEXT_PUBLIC_SITE_URL` | رابط موقعك النهائي (مثال: `https://alshadhly.com`) |
| `TURNSTILE_SECRET_KEY` | (اختياري) لحماية النماذج بـ Turnstile |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | (اختياري) |

### 4) انشر واربط النطاق

1. اضغط **Deploy** وانتظر دقيقتين.
2. ستحصل على رابط مثل `alshadhly-furniture.vercel.app`.
3. لربط نطاقك الخاص: **Settings → Domains → Add** ثم اتبع تعليمات DNS (سجل A أو CNAME عند مزود النطاق).

### 5) حدّث Supabase بقائمة النطاقات المسموحة

من Supabase: **Authentication → URL Configuration**:
- **Site URL**: رابط موقعك النهائي.
- **Redirect URLs**: أضف `https://your-domain.com/**` و `https://your-project.vercel.app/**`.

> هذا ضروري ليعمل تسجيل دخول لوحة التحكم من النطاق النهائي.

---

## الطريقة الثانية: Cloudflare Workers (مُهيّأ ومُختبر ✅)

المستودع يحتوي مسبقاً على كل ملفات الإعداد اللازمة — لا تحتاج تعديل أي كود:

| الملف | وظيفته |
| --- | --- |
| `wrangler.jsonc` | إعداد الـ Worker (الاسم `x` — نفس اسم المشروع في لوحة Cloudflare، Node.js compat، الملفات الثابتة) |
| `open-next.config.ts` | مُحوّل OpenNext لتشغيل Next.js 16 على Workers |
| `public/_headers` | تخزين دائم للملفات الثابتة في متصفح الزائر |
| `package.json` | سكربتات: `build:worker` / `preview:worker` / `deploy:worker` |

> تم اختبار هذا الإعداد فعلياً على بيئة تشغيل Cloudflare (workerd): كل الصفحات والسلة وإتمام الطلب والمسارات العربية/الإنجليزية والصور تعمل.

### 1) ارفع الكود إلى GitHub

نفس خطوات Vercel أعلاه (git push إلى المستودع).

### 2) أنشئ Worker واربطه بالمستودع

1. من لوحة Cloudflare: **Workers & Pages → Create → Worker → Connect to Git** (أو Create application → GitHub).
2. اسمّح لتطبيق **Cloudflare Workers & Pages** بالوصول إلى المستودع.
3. اختر المستودع، وسمِّ المشروع **`x`** بالضبط (يجب أن يطابق `name` داخل `wrangler.jsonc` وإلا ظهر تعارض أثناء النشر). إن كان اسمه مختلفاً فغيّر `name` في `wrangler.jsonc` ليطابقه.

### 3) إعدادات البناء (Build settings)

| الإعداد | القيمة |
| --- | --- |
| **Build command** | `npm run build` (الافتراضي — يعمل الآن بناء Cloudflare مباشرة) |
| **Deploy command** | `npx wrangler deploy` (الافتراضي — اتركه) |
| **Root directory** | `/` (اتركه فارغاً) |

> سكربت `build` في `package.json` ينفّذ بناء OpenNext لكلود فلير (يشمل `next build` داخلياً ثم التحويل لصيغة Workers). أي من `npm run build` أو `npm run build:worker` يعطي النتيجة نفسها.

> هذان الأمران هما «إعداد البناء» المطلوب في كلود فلير — لا شيء آخر.

### 4) متغيرات البيئة — في مكانين مهمّين!

**أ) متغيرات البناء** (Settings → Build → **Build variables and secrets**):
هذه ضرورية لأن متغيرات `NEXT_PUBLIC_*` تُدمج داخل ملفات الموقع أثناء البناء نفسه:

| المتغير | القيمة |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | رابط مشروع Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | المفتاح العام anon |
| `NEXT_PUBLIC_SITE_URL` | رابط موقعك النهائي (مثال: `https://x.YOUR-NAME.workers.dev`) |

**ب) متغيرات التشغيل** (Settings → **Variables and Secrets** للـ Worker نفسه):
نفس الثلاثة أعلاه + الاختيارية:

| المتغير | النوع | ملاحظة |
| --- | --- | --- |
| `TURNSTILE_SECRET_KEY` | Secret | (اختياري) حماية النماذج |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Variable | (اختياري) |

### 5) انشر واحصل على الرابط

1. اضغط **Save and Deploy** وانتظر 3-5 دقائق.
2. رابطك: `https://x.YOUR-SUBDOMAIN.workers.dev`
3. أي push جديد إلى `main` يعيد البناء والنشر تلقائياً.

### 6) ربط نطاقك الخاص (اختياري)

1. أضف نطاقك إلى حساب Cloudflare (DNS) إن لم يكن مضافاً.
2. من صفحة الـ Worker: **Settings → Domains & Routes → Add → Custom domain**.
3. حدّث `NEXT_PUBLIC_SITE_URL` في متغيرات البناء والتشغيل إلى النطاق النهائي ثم أعد النشر (Retry build من Builds).

### 7) حدّث Supabase

من **Authentication → URL Configuration**:
- **Site URL**: رابطك النهائي.
- **Redirect URLs**: أضف `https://x.YOUR-SUBDOMAIN.workers.dev/**` ورابط نطاقك `https://your-domain.com/**`.

### ملاحظات تقنية لكلود فلير

- **الصور**: تُقدَّم الصور كما هي (بدون تحويل تلقائي). إن أردت ضغطاً وتحويلات احترافية لاحقاً يمكن إضافة ربط Cloudflare Images (مدفوع) في `wrangler.jsonc` — غير مطلوب للتشغيل.
- **اختبار محلي قبل النشر**: `npm run preview:worker` يشغّل نسخة Workers الحقيقية على جهازك.
- **النشر من الجهاز مباشرة**: `npm run deploy:worker` (يتطلب `npx wrangler login` مرة واحدة).
- أصدرت Cloudflare أيضاً أداة أحدث اسمها **vinext** (بديل رسمي تجريبي لـ Next.js على Vite) — فحص التوافق أعطى 95%، لكن هذا المستودع مضبوط على مسار **OpenNext** الأنضج والمُختبر، وهو ما نوصي به.

---

## بعد النشر — فحص سريع (5 دقائق)

1. افتح `/ar` — الصفحة الرئيسية تعمل والعروض ظاهرة.
2. بدّل اللغة إلى الإنجليزية من الهيدر — الاتجاه ينعكس LTR.
3. أرسل رسالة تجريبية من «تواصل معنا» ثم تحقق من وصولها في `/admin/messages`.
4. جرّب تسجيل الدخول للوحة من المتصفح العادي.
5. افتح `/sitemap.xml` و `/robots.txt` — يعملان.
6. شارك رابط المنتج على واتساب — يجب أن تظهر بطاقة OG بصورة العرض.

## تحديث الموقع لاحقاً

```bash
git add .
git commit -m "وصف التعديل"
git push
```

منصة النشر ستبني النسخة الجديدة تلقائياً (أو اضغط Redeploy في Vercel).

## النسخ الاحتياطي

- **الكود**: مستودع GitHub هو نسختك الاحتياطية.
- **البيانات**: من Supabase — Database → Backups (نسخ يومية 7 أيام في الخطة المجانية). يمكن أيضاً تصدير الجداول يدوياً من Table Editor.
