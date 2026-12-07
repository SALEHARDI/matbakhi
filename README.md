# مطبخي الصحي — على Cloudflare Workers

- **Worker واحد** يخدم الصفحة (`public/`) والـ API (`src/`)
- **البيانات:** D1 (`matbakhi`)، وكل مستخدم يشوف بياناته بس
- **تسجيل الدخول:** Cloudflare Access (كود على الإيميل)، والسيرفر يتحقق من التوقيع بنفسه
- **الذكاء:** Workers AI (حصة مجانية يومية)، والموديل يتغير بمتغير `AI_MODEL`

## النشر
```
npx wrangler deploy
```
`ACCESS_TEAM_DOMAIN` و `ACCESS_AUD` في `wrangler.jsonc` تتعبى بعد إنشاء تطبيق Access للرابط.

## الجداول
`schema.sql` (منفّذ مسبقاً على قاعدة `matbakhi`).
