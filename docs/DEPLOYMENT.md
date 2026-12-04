# دليل النشر — من الجهاز إلى الإنترنت

المشروع متوافق مع **Vercel** (الأسهل والموصى به لـ Next.js) ومع **Cloudflare** أيضاً. اختر أحدهما.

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

## الطريقة الثانية: Cloudflare Pages

1. من لوحة Cloudflare: **Workers & Pages → Create → Pages → Connect to Git** واختر المستودع.
2. إعدادات البناء:
   - **Framework preset**: `Next.js`
   - **Build command**: `npx @cloudflare/next-on-pages@1`
   - **Output directory**: `.vercel/output/static`
3. أضف نفس متغيرات البيئة أعلاه في **Settings → Environment variables**.
4. انشر، ثم أضف نطاقك من **Custom domains**.
5. لا تنسَ تحديث Site URL في Supabase كما في الخطوة 5 أعلاه.

> ملاحظة: دعم Next.js على Cloudflare يتم عبر `next-on-pages` وبعض الميزات قد تحتاج ضبطاً إضافياً — إن واجهت مشكلة، Vercel هو الخيار الأكثر سلاسة لهذا المشروع.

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
