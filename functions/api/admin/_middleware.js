/* Every /api/admin/* route needs a logged-in session, except login itself. */
import { json, sameOrigin } from "../../_lib/util.js";
import { isLoggedIn } from "../../_lib/auth.js";

export async function onRequest({ request, env, next }) {
  if (request.method !== "GET" && !sameOrigin(request)) return json({ error: "Forbidden" }, 403);
  const path = new URL(request.url).pathname;
  if (path === "/api/admin/login") return next();
  if (!(await isLoggedIn(env, request))) return json({ error: "Not logged in" }, 401);
  return next();
}
