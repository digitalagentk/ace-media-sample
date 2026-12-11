/* Dashboard login: one team password (ADMIN_PASSWORD secret) and a signed, expiring session cookie. */

export const COOKIE = "ace_admin";
const SESSION_SEC = 12 * 60 * 60;
const enc = new TextEncoder();

async function hmac(secret, data) {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(data));
  return btoa(String.fromCharCode(...new Uint8Array(sig))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function safeEqual(a, b) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

export function configured(env) {
  return Boolean(env.ADMIN_PASSWORD && env.SESSION_SECRET && env.SESSION_SECRET.length >= 32);
}

export async function checkPassword(env, password) {
  if (!configured(env) || typeof password !== "string") return false;
  // Compare HMACs so the comparison time does not depend on the password.
  const [a, b] = await Promise.all([hmac(env.SESSION_SECRET, "pw:" + password), hmac(env.SESSION_SECRET, "pw:" + env.ADMIN_PASSWORD)]);
  return safeEqual(a, b);
}

export async function sessionCookie(env, request) {
  const exp = Math.floor(Date.now() / 1000) + SESSION_SEC;
  const value = `${exp}.${await hmac(env.SESSION_SECRET, "session:" + exp)}`;
  const secure = new URL(request.url).protocol === "https:" ? "; Secure" : "";
  return `${COOKIE}=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${SESSION_SEC}${secure}`;
}

export const clearCookie = `${COOKIE}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0`;

export async function isLoggedIn(env, request) {
  if (!configured(env)) return false;
  const m = (request.headers.get("Cookie") || "").match(new RegExp(`(?:^|;\\s*)${COOKIE}=(\\d+)\\.([\\w-]+)`));
  if (!m) return false;
  const exp = Number(m[1]);
  if (!(exp > Date.now() / 1000)) return false;
  return safeEqual(m[2], await hmac(env.SESSION_SECRET, "session:" + exp));
}
