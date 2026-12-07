// يتحقق من تسجيل الدخول عبر Cloudflare Access (توقيع JWT) قبل أي طلب على /api
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { "content-type": "application/json; charset=utf-8" } });
const b64u = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(s.length / 4) * 4, "=")), (c) => c.charCodeAt(0));
const dec = (s) => JSON.parse(new TextDecoder().decode(b64u(s)));
let certs = { t: 0, keys: null, team: "" };

async function keysFor(team) {
  if (certs.keys && certs.team === team && Date.now() - certs.t < 3600e3) return certs.keys;
  const r = await fetch(`https://${team}/cdn-cgi/access/certs`);
  const j = await r.json();
  certs = { t: Date.now(), keys: j.keys || [], team };
  return certs.keys;
}

export async function verifyAccess(token, team, aud) {
  const [h, p, sig] = token.split(".");
  if (!h || !p || !sig) throw new Error("bad token");
  const header = dec(h), payload = dec(p);
  const jwk = (await keysFor(team)).find((k) => k.kid === header.kid);
  if (!jwk) throw new Error("unknown key");
  const key = await crypto.subtle.importKey("jwk", jwk, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
  const ok = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, b64u(sig), new TextEncoder().encode(h + "." + p));
  if (!ok) throw new Error("bad signature");
  if (!payload.exp || payload.exp < Date.now() / 1000) throw new Error("expired");
  const auds = Array.isArray(payload.aud) ? payload.aud : [payload.aud];
  if (!auds.includes(aud)) throw new Error("bad audience");
  if (payload.iss !== `https://${team}`) throw new Error("bad issuer");
  if (!payload.email) throw new Error("no email");
  return String(payload.email).toLowerCase();
}

export async function onRequest(ctx) {
  const { request, env } = ctx;
  const team = String(env.ACCESS_TEAM_DOMAIN || "").replace(/^https?:\/\//, "").replace(/\/+$/, "");
  const aud = String(env.ACCESS_AUD || "").trim();
  if (!team || !aud) return json({ error: "السيرفر ما انضبط: أضف ACCESS_TEAM_DOMAIN و ACCESS_AUD" }, 500);
  const cookie = (request.headers.get("cookie") || "").match(/(?:^|;\s*)CF_Authorization=([^;]+)/);
  const token = request.headers.get("cf-access-jwt-assertion") || (cookie && cookie[1]);
  if (!token) return json({ error: "سجّل دخولك" }, 401);
  try {
    ctx.data.user = await verifyAccess(token, team, aud);
  } catch {
    return json({ error: "سجّل دخولك" }, 401);
  }
  if (!env.DB) return json({ error: "قاعدة البيانات ما انربطت (DB)" }, 500);
  return ctx.next();
}
