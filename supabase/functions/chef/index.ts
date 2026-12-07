// دالة المساعد الذكي. تشتغل مع Gemini (فيه خطة مجانية) أو Claude.
// المفاتيح تنحفظ كأسرار في Supabase وما توصل للمتصفح أبداً.
// الأسرار: AI_PROVIDER = gemini أو anthropic
//          GEMINI_API_KEY  أو  ANTHROPIC_API_KEY
//          (اختياري) AI_MODEL لتغيير الموديل
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const out = (o: unknown, status = 200) =>
  new Response(JSON.stringify(o), { status, headers: { ...cors, "Content-Type": "application/json" } });

type Msg = { role: "user" | "assistant"; content: string };

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const { messages, images = [] } = (await req.json()) as { messages: Msg[]; images?: string[] };
    if (!Array.isArray(messages) || !messages.length) return out({ error: "طلب فاضي" }, 400);
    const last = messages.length - 1;
    const provider = Deno.env.get("AI_PROVIDER") ?? "gemini";
    let text = "";

    if (provider === "anthropic") {
      const body = {
        model: Deno.env.get("AI_MODEL") ?? "claude-haiku-5-5",
        max_tokens: 4096,
        messages: messages.map((m, i) => ({
          role: m.role,
          content: i === last && images.length
            ? [...images.map((data) => ({ type: "image", source: { type: "base64", media_type: "image/jpeg", data } })),
               { type: "text", text: m.content }]
            : m.content,
        })),
      };
      const r = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "x-api-key": Deno.env.get("ANTHROPIC_API_KEY") ?? "", "anthropic-version": "2023-06-01", "content-type": "application/json" },
        body: JSON.stringify(body),
      });
      const j = await r.json();
      if (!r.ok) return out({ error: "المساعد رد بخطأ: " + (j?.error?.message ?? r.status) });
      text = (j.content ?? []).filter((b: { type: string }) => b.type === "text").map((b: { text: string }) => b.text).join("");
    } else {
      const model = Deno.env.get("AI_MODEL") ?? "gemini-2.5-flash";
      const contents = messages.map((m, i) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [
          ...(i === last ? images.map((data) => ({ inline_data: { mime_type: "image/jpeg", data } })) : []),
          { text: m.content },
        ],
      }));
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: "POST",
        headers: { "x-goog-api-key": Deno.env.get("GEMINI_API_KEY") ?? "", "content-type": "application/json" },
        body: JSON.stringify({ contents }),
      });
      const j = await r.json();
      if (!r.ok) return out({ error: r.status === 429 ? "كثرت الطلبات، انتظر شوي" : "المساعد رد بخطأ: " + (j?.error?.message ?? r.status) });
      text = (j.candidates?.[0]?.content?.parts ?? []).map((p: { text?: string }) => p.text ?? "").join("");
    }
    return out({ text });
  } catch (_e) {
    return out({ error: "صار خطأ في المساعد" }, 500);
  }
});
