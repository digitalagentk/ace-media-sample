/* GET /api/admin/me — 200 when logged in (the middleware answers 401 otherwise). */
import { json } from "../../_lib/util.js";
export const onRequestGet = () => json({ ok: true });
