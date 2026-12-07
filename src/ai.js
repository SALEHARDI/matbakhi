// المساعد الذكي عبر Cloudflare Workers AI (فيه حصة مجانية يومية، بدون مفتاح خارجي)
// تقدر تغيّر الموديل بمتغير AI_MODEL
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { "content-type": "application/json; charset=utf-8" } });
const MODEL = "@cf/meta/llama-4-scout-17b-16e-instruct";
const SYS = "أنت شيف وأخصائي تغذية صحية. أجب دائماً بالعربية الواضحة.";

export async function onRequestPost({ request, env }) {
  if (!env.AI) return json({ error: "الذكاء غير مفعّل" }, 400);
  let body;
  try { body = await request.json(); } catch { return json({ error: "طلب غير صالح" }, 400); }
  const { messages, images = [] } = body;
  if (!Array.isArray(messages) || !messages.length) return json({ error: "طلب فاضي" }, 400);
  if (!Array.isArray(images) || images.length > 2 || images.some((i) => typeof i !== "string" || i.length > 4e6))
    return json({ error: "الصورة كبيرة" }, 413);
  const recent = messages.slice(-20);
  const msgs = [{ role: "system", content: SYS }, ...recent.map((m, i) => {
    const role = m.role === "assistant" ? "assistant" : "user";
    const text = String(m.content || "").slice(0, 20000);
    if (i === recent.length - 1 && images.length)
      return { role, content: [{ type: "text", text }, ...images.map((d) => ({ type: "image_url", image_url: { url: "data:image/jpeg;base64," + d } }))] };
    return { role, content: text };
  })];
  try {
    const r = await env.AI.run(env.AI_MODEL || MODEL, { messages: msgs, max_tokens: 2048 });
    const t = typeof r.response === "string" ? r.response : JSON.stringify(r.response ?? "");
    return json({ text: t });
  } catch (e) {
    const m = String((e && e.message) || e);
    return json({ error: /limit|quota|neuron|4006/i.test(m) ? "خلصت الحصة المجانية لليوم، جرّب بكرة" : "المساعد رد بخطأ" }, 502);
  }
}
