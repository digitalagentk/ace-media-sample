/* PATCH /api/admin/leads/:id {status?, notes?}  ·  DELETE /api/admin/leads/:id */
import { json, clean } from "../../../_lib/util.js";
import { STATUSES } from "../../../_lib/statuses.js";

const idOf = params => (/^\d+$/.test(params.id) ? Number(params.id) : null);

export async function onRequestPatch({ request, env, params }) {
  const id = idOf(params); if (!id) return json({ error: "Bad id" }, 400);
  let b; try { b = await request.json(); } catch { return json({ error: "Invalid JSON" }, 400); }
  const sets = [], args = [];
  if (b.status !== undefined) { if (!STATUSES.includes(b.status)) return json({ error: "Bad status" }, 400); sets.push("status = ?"); args.push(b.status); }
  if (b.notes !== undefined) { sets.push("notes = ?"); args.push(clean(b.notes, 10000)); }
  if (!sets.length) return json({ error: "Nothing to update" }, 400);
  sets.push("updated_at = ?"); args.push(new Date().toISOString());
  const row = await env.DB.prepare(`UPDATE leads SET ${sets.join(", ")} WHERE id = ? RETURNING *`).bind(...args, id).first();
  return row ? json({ lead: row }) : json({ error: "Not found" }, 404);
}

export async function onRequestDelete({ env, params }) {
  const id = idOf(params); if (!id) return json({ error: "Bad id" }, 400);
  const r = await env.DB.prepare("DELETE FROM leads WHERE id = ?").bind(id).run();
  return r.meta.changes ? json({ ok: true }) : json({ error: "Not found" }, 404);
}
