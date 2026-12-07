// نقطة الدخول: يخدم صفحة التطبيق وملفاته، ويوجّه /api/* بعد التحقق من تسجيل الدخول
import html from "../public/index.html";
import manifest from "../public/manifest.json.txt";
import icon180 from "../public/icon-180.png";
import icon192 from "../public/icon-192.png";
import icon512 from "../public/icon-512.png";
import { onRequest as auth } from "./_middleware.js";
import * as kv from "./kv.js";
import * as me from "./me.js";
import * as ai from "./ai.js";

const ROUTES = { "/api/kv": kv, "/api/me": me, "/api/ai": ai };
const STATIC = {
  "/": [html, "text/html; charset=utf-8"],
  "/index.html": [html, "text/html; charset=utf-8"],
  "/manifest.json": [manifest, "application/manifest+json"],
  "/icon-180.png": [icon180, "image/png"],
  "/icon-192.png": [icon192, "image/png"],
  "/icon-512.png": [icon512, "image/png"],
};

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    const route = ROUTES[pathname];
    if (route) {
      const m = request.method.toUpperCase();
      const handler = route["onRequest" + m[0] + m.slice(1).toLowerCase()];
      if (!handler) return new Response("Method Not Allowed", { status: 405 });
      const ctx = { request, env, data: {}, next: () => handler({ request, env, data: ctx.data }) };
      return auth(ctx);
    }
    const file = STATIC[pathname];
    if (!file) return new Response("Not Found", { status: 404 });
    return new Response(file[0], {
      headers: { "content-type": file[1], "cache-control": pathname.endsWith(".png") ? "public, max-age=86400" : "no-cache",
                 "x-content-type-options": "nosniff", "referrer-policy": "same-origin" },
    });
  },
};
