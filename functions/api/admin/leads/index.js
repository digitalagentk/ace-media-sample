/* GET /api/admin/leads?status=&source=&q=&page= — lists leads with per-status counts. */
import { json } from "../../../_lib/util.js";
import { STATUSES } from "../../../_lib/statuses.js";

const PAGE = 50;

export async function onRequestGet({ request, env }) {
  const p = new URL(request.url).searchParams;
  const where = [], args = [];
  const status = p.get("status"), source = p.get("source"), q = (p.get("q") || "").trim().slice(0, 100);
  if (STATUSES.includes(status)) { where.push("status = ?"); args.push(status); }
  if (["contact", "package", "chat", "voice"].includes(source)) { where.push("source = ?"); args.push(source); }
  if (q) {
    where.push("(name LIKE ? ESCAPE '\\' OR email LIKE ? ESCAPE '\\' OR phone LIKE ? ESCAPE '\\' OR message LIKE ? ESCAPE '\\' OR notes LIKE ? ESCAPE '\\')");
    const like = `%${q.replace(/[\\%_]/g, c => "\\" + c)}%`;
    args.push(like, like, like, like, like);
  }
  const w = where.length ? `WHERE ${where.join(" AND ")}` : "";
  const page = Math.max(1, parseInt(p.get("page") || "1", 10) || 1);

  const [rows, total, counts] = await env.DB.batch([
    env.DB.prepare(`SELECT * FROM leads ${w} ORDER BY id DESC LIMIT ${PAGE} OFFSET ${(page - 1) * PAGE}`).bind(...args),
    env.DB.prepare(`SELECT COUNT(*) AS n FROM leads ${w}`).bind(...args),
    env.DB.prepare("SELECT status, COUNT(*) AS n FROM leads GROUP BY status")
  ]);
  return json({
    leads: rows.results,
    total: total.results[0].n,
    page, pageSize: PAGE,
    counts: Object.fromEntries(counts.results.map(r => [r.status, r.n]))
  });
}
