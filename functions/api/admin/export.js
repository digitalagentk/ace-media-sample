/* GET /api/admin/export — every lead as a CSV file (opens in Excel / Google Sheets). */
const COLS = ["id", "created_at", "source", "status", "name", "email", "phone", "country", "service", "package", "message", "notes", "lang", "updated_at"];

const cell = v => {
  let s = v == null ? "" : String(v);
  // Stop spreadsheet formula injection, but leave phone numbers like +961 70 123 456 alone.
  if (/^[=+\-@\t\r]/.test(s) && !/^\+?[\d\s()\-]+$/.test(s)) s = "'" + s;
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export async function onRequestGet({ env }) {
  const { results } = await env.DB.prepare(`SELECT ${COLS.join(", ")} FROM leads ORDER BY id DESC`).all();
  const csv = "﻿" + [COLS.join(","), ...results.map(r => COLS.map(c => cell(r[c])).join(","))].join("\r\n");
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="ace-media-leads-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store"
    }
  });
}
