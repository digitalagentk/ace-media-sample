/* POST /api/admin/login — checks the team password and sets the session cookie. */
import { json, clientIp, rateLimit, tooMany } from "../../_lib/util.js";
import { checkPassword, sessionCookie, configured } from "../../_lib/auth.js";

export async function onRequestPost({ request, env }) {
  if (!configured(env)) return json({ error: "The dashboard is not set up yet: ADMIN_PASSWORD and SESSION_SECRET are missing." }, 503);
  if (!(await rateLimit(env, "login", clientIp(request), 8, 900))) return tooMany();
  let b; try { b = await request.json(); } catch { return json({ error: "Invalid JSON" }, 400); }
  if (!(await checkPassword(env, b.password))) return json({ error: "Wrong password" }, 401);
  return json({ ok: true }, 200, { "Set-Cookie": await sessionCookie(env, request) });
}
