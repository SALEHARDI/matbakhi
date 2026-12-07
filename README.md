# مطبخي الصحي — على Cloudflare

- **الاستضافة:** Cloudflare Pages (يتحدّث تلقائياً كل ما ينرفع شي على GitHub)
- **البيانات:** D1، وكل مستخدم يشوف بياناته بس
- **تسجيل الدخول:** Cloudflare Access (يوصلك كود على إيميلك)
- **الذكاء:** Workers AI، فيه حصة مجانية يومية وبدون مفتاح خارجي

## خطوات الإعداد (مرة وحدة)

### ١) قاعدة البيانات
Cloudflare ← **Storage & Databases ← D1** ← Create ← الاسم `matbakhi`
← افتحها ← **Console** ← الصق محتوى `schema.sql` ← Execute.

### ٢) الموقع
**Workers & Pages ← Create ← Pages ← Connect to Git** ← اختر `matbakhi`
- Framework preset: `None`
- Build command: (فاضي)
- Build output directory: `public`

← Save and Deploy. يطلع لك رابط مثل `matbakhi.pages.dev`.

### ٣) الربط
مشروع Pages ← **Settings ← Bindings ← Add**:
- **D1 database**: الاسم `DB` ← اختر `matbakhi`
- **Workers AI**: الاسم `AI`

### ٤) تسجيل الدخول (Access)
**Zero Trust** (أول مرة تختار اسم فريق والخطة المجانية)
← **Access ← Applications ← Add an application ← Self-hosted**
- Application domain: `matbakhi.pages.dev`
- Session duration: `1 month` (عشان ما يطلب منك كود كل مرة)
- Policy: **Allow** ← Include ← **Emails** ← إيميلك (وإيميل أي أحد تبيه يدخل)

بعد الحفظ انسخ **Application Audience (AUD) Tag** من صفحة التطبيق.

### ٥) المتغيرات
مشروع Pages ← **Settings ← Variables and Secrets**:
- `ACCESS_TEAM_DOMAIN` = `اسم-فريقك.cloudflareaccess.com`
- `ACCESS_AUD` = الـ AUD Tag

### ٦) أعد النشر
**Deployments** ← آخر نشر ← **Retry deployment**.

## على الآيفون
افتح الرابط في سفاري ← سجّل بإيميلك والكود ← زر المشاركة ← **إضافة إلى الشاشة الرئيسية**.

## ملاحظات
- لو تبي موديل ذكاء ثاني: أضف متغير `AI_MODEL` (مثل `@cf/google/gemma-3-12b-it`).
- السيرفر يتحقق من توقيع Access بنفسه، فما أحد يقدر يوصل لبياناتك حتى لو عرف الرابط.
