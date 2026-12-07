// بيانات كل مستخدم: وصفات، أيام، أهداف، أطعمة مضافة. كل مستخدم يشوف صفوفه بس.
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { "content-type": "application/json; charset=utf-8" } });
const okKey = (k) => typeof k === "string" && /^[\w.:-]{1,100}$/.test(k);

export async function onRequestGet({ env, data }) {
  const { results } = await env.DB.prepare("SELECT key, data FROM kv WHERE user = ?").bind(data.user).all();
  return json(results.map((r) => ({ key: r.key, data: JSON.parse(r.data) })));
}

export async function onRequestPut({ request, env, data }) {
  let body;
  try { body = await request.json(); } catch { return json({ error: "طلب غير صالح" }, 400); }
  if (!okKey(body.key) || typeof body.data !== "object" || body.data === null) return json({ error: "طلب غير صالح" }, 400);
  const text = JSON.stringify(body.data);
  if (text.length > 900000) return json({ error: "البيانات كبيرة" }, 413);
  await env.DB.prepare(
    "INSERT INTO kv (user, key, data, updated_at) VALUES (?, ?, ?, ?) ON CONFLICT(user, key) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at"
  ).bind(data.user, body.key, text, Date.now()).run();
  return json({ ok: true });
}

export async function onRequestDelete({ request, env, data }) {
  const key = new URL(request.url).searchParams.get("key");
  if (!okKey(key)) return json({ error: "طلب غير صالح" }, 400);
  await env.DB.prepare("DELETE FROM kv WHERE user = ? AND key = ?").bind(data.user, key).run();
  return json({ ok: true });
}
