# مطبخي الصحي — خطوات التشغيل (مرة وحدة، حوالي ١٥ دقيقة)

## ١) قاعدة البيانات وتسجيل الدخول (Supabase — مجاني)
1. سوّ حساب في supabase.com ← New project.
2. من القائمة: **SQL Editor** ← الصق محتوى `setup.sql` ← Run.
3. من **Project Settings ← API** انسخ `Project URL` و `anon public key` وحطهم في `config.js`.
4. (للخصوصية) بعد ما تسوي حسابك من التطبيق: **Authentication ← Sign In / Providers** واطفِ **Allow new users to sign up**. كذا محد يقدر يسوي حساب غيرك.
   - لو ما تبي إيميل تأكيد: اطفِ **Confirm email** بنفس الصفحة.

## ٢) الاستضافة (GitHub Pages — مجاني)
1. سوّ حساب في github.com ← New repository (مثلاً `matbakhi`).
2. Add file ← Upload files ← ارفع كل الملفات (ما عدا مجلد supabase مو ضروري).
3. **Settings ← Pages** ← Source: `Deploy from a branch` ← `main` ← Save.
4. بعد دقيقة يطلع لك الرابط: `https://اسمك.github.io/matbakhi/`

## ٣) على الآيفون
افتح الرابط في سفاري ← زر المشاركة ← **إضافة إلى الشاشة الرئيسية**. يفتح كتطبيق بدون شريط سفاري.

## ٤) الذكاء (اختياري، لاحقاً)
البديل المجاني: **Google Gemini** — خذ مفتاح مجاني من aistudio.google.com (الخطة المجانية لها حد يومي).
1. ثبّت Supabase CLI وبعدها:
   ```
   supabase login
   supabase link --project-ref <رقم مشروعك>
   supabase secrets set AI_PROVIDER=gemini GEMINI_API_KEY=<مفتاحك>
   supabase functions deploy chef
   ```
   (لو تبي Claude بدال: `AI_PROVIDER=anthropic ANTHROPIC_API_KEY=<مفتاحك>`)
2. في `config.js` خلّ `AI_ENABLED: true` وارفعه من جديد.

تطلع لك أزرار الذكاء، وتبويب الشيف، وتصوير الثلاجة تلقائياً. المفتاح يبقى في Supabase وما يوصل للمتصفح.
