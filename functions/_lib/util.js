/* Shared helpers for the Pages Functions. */

export const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...headers }
  });

export const clientIp = request => request.headers.get("CF-Connecting-IP") || "local";

/* Rejects requests sent from another website (simple CSRF / abuse guard). */
export function sameOrigin(request) {
  const origin = request.headers.get("Origin");
  if (!origin) return true; // same-origin GETs and non-browser clients send none; POSTs from browsers always do
  try { return new URL(origin).host === new URL(request.url).host; } catch { return false; }
}

/* Fixed-window rate limit kept in D1. Returns true when the request is allowed. */
export async function rateLimit(env, bucket, id, limit, windowSec) {
  const now = Math.floor(Date.now() / 1000);
  const win = now - (now % windowSec);
  const key = `${bucket}:${id}:${win}`;
  const row = await env.DB.prepare(
    "INSERT INTO rate_limits (key, count, expires_at) VALUES (?1, 1, ?2) ON CONFLICT(key) DO UPDATE SET count = count + 1 RETURNING count"
  ).bind(key, win + windowSec).first();
  if (Math.random() < 0.02) await env.DB.prepare("DELETE FROM rate_limits WHERE expires_at < ?1").bind(now).run();
  return row.count <= limit;
}

export const tooMany = () => json({ error: "Too many requests. Please try again later." }, 429, { "Retry-After": "600" });

export const clean = (v, max) => (typeof v === "string" ? v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim().slice(0, max) : "");
