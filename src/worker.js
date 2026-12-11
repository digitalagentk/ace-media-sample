/* Cloudflare Worker entry: serves the website from public/ and routes /api/* to the handlers in functions/. */
import STATIC from "./static.generated.js";
import * as chat from "../functions/api/chat.js";
import * as voice from "../functions/api/voice.js";
import * as leads from "../functions/api/leads.js";
import * as adminGuard from "../functions/api/admin/_middleware.js";
import * as login from "../functions/api/admin/login.js";
import * as logout from "../functions/api/admin/logout.js";
import * as me from "../functions/api/admin/me.js";
import * as exportCsv from "../functions/api/admin/export.js";
import * as leadList from "../functions/api/admin/leads/index.js";
import * as leadOne from "../functions/api/admin/leads/[id].js";

const ROUTES = [
  [/^\/api\/chat$/, chat],
  [/^\/api\/voice$/, voice],
  [/^\/api\/leads$/, leads],
  [/^\/api\/admin\/login$/, login, true],
  [/^\/api\/admin\/logout$/, logout, true],
  [/^\/api\/admin\/me$/, me, true],
  [/^\/api\/admin\/export$/, exportCsv, true],
  [/^\/api\/admin\/leads$/, leadList, true],
  [/^\/api\/admin\/leads\/(?<id>[^/]+)$/, leadOne, true]
];

const SECURITY = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-Frame-Options": "DENY",
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
  "Permissions-Policy": "microphone=(self), camera=(), geolocation=(), payment=()",
  "Content-Security-Policy": "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data:; media-src 'self' blob:; connect-src 'self'; frame-src https://www.youtube-nocookie.com https://player.vimeo.com; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; object-src 'none'"
};

const decoded = new Map();
function file(path) {
  const f = STATIC[path];
  if (!f) return null;
  if (!decoded.has(path)) decoded.set(path, Uint8Array.from(atob(f.b64), c => c.charCodeAt(0)));
  return { type: f.type, body: decoded.get(path) };
}

function serveStatic(request, url) {
  if (request.method !== "GET" && request.method !== "HEAD") return new Response("Method not allowed", { status: 405 });
  let path = decodeURIComponent(url.pathname);
  if (path === "/admin") return Response.redirect(url.origin + "/admin/", 301);
  if (path.endsWith("/")) path += "index.html";
  const f = file(path);
  const headers = new Headers(SECURITY);
  if (!f) {
    headers.set("Content-Type", "text/plain; charset=utf-8");
    return new Response("Not found", { status: 404, headers });
  }
  headers.set("Content-Type", f.type);
  if (path.startsWith("/admin/")) { headers.set("Cache-Control", "no-store"); headers.set("X-Robots-Tag", "noindex, nofollow"); }
  else if (path.startsWith("/assets/")) headers.set("Cache-Control", "public, max-age=86400");
  else headers.set("Cache-Control", "public, max-age=0, must-revalidate");
  return new Response(request.method === "HEAD" ? null : f.body, { headers });
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith("/api/")) return serveStatic(request, url);

    for (const [re, mod, admin] of ROUTES) {
      const m = url.pathname.match(re);
      if (!m) continue;
      const method = request.method.charAt(0) + request.method.slice(1).toLowerCase();
      const handler = mod[`onRequest${method}`] || mod.onRequest;
      const context = { request, env, params: m.groups || {}, waitUntil: p => ctx.waitUntil(p) };
      const run = () => (handler ? handler(context) : new Response("Method not allowed", { status: 405 }));
      try {
        return admin ? await adminGuard.onRequest({ ...context, next: run }) : await run();
      } catch (err) {
        console.error("API error", url.pathname, err);
        return new Response(JSON.stringify({ error: "Server error" }), { status: 500, headers: { "Content-Type": "application/json" } });
      }
    }
    return new Response(JSON.stringify({ error: "Not found" }), { status: 404, headers: { "Content-Type": "application/json" } });
  }
};
