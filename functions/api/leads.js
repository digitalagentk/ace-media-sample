/* POST /api/leads — saves a contact form message, package request, chat or voice-call lead. */
import { json, clientIp, sameOrigin, rateLimit, tooMany, clean } from "../_lib/util.js";

const SOURCES = ["contact", "package", "chat", "voice"];
const PACKAGES = ["starter", "growth", "premium"];
const COUNTRIES = ["lb", "iq", "other"];

export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return json({ error: "Forbidden" }, 403);
  let b;
  try { b = await request.json(); } catch { return json({ error: "Invalid JSON" }, 400); }
  if (b.website) return json({ ok: true }); // honeypot field filled in: a bot, pretend it worked
  if (!(await rateLimit(env, "lead", clientIp(request), 10, 3600))) return tooMany();

  const lead = {
    source: SOURCES.includes(b.source) ? b.source : "contact",
    name: clean(b.name, 120),
    email: clean(b.email, 200).toLowerCase(),
    phone: clean(b.phone, 40),
    country: COUNTRIES.includes(b.country) ? b.country : "",
    service: clean(b.service, 120),
    package: PACKAGES.includes(b.package) ? b.package : "",
    message: clean(b.message, 4000),
    lang: b.lang === "ar" ? "ar" : "en"
  };

  const errors = [];
  if (lead.name.length < 2) errors.push("name");
  if (lead.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email)) errors.push("email");
  const digits = lead.phone.replace(/\D/g, "");
  if (lead.phone && (digits.length < 7 || digits.length > 15)) errors.push("phone");
  if (!lead.email && !lead.phone) errors.push("contact");
  if (lead.source === "contact" && !lead.message) errors.push("message");
  if (lead.source === "package" && !lead.package) errors.push("package");
  if (errors.length) return json({ error: "Invalid fields", fields: errors }, 400);

  const now = new Date().toISOString();
  const r = await env.DB.prepare(
    `INSERT INTO leads (created_at, updated_at, source, name, email, phone, country, service, package, message, lang)
     VALUES (?1, ?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10)`
  ).bind(now, lead.source, lead.name, lead.email, lead.phone, lead.country, lead.service, lead.package, lead.message, lead.lang).run();

  return json({ ok: true, id: r.meta.last_row_id }, 201);
}
