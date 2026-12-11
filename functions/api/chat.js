/* POST /api/chat — website chat replies from Gemini. The API key stays on the server. */
import { json, clientIp, sameOrigin, rateLimit, tooMany, clean } from "../_lib/util.js";
import { systemPrompt, TEXT_MODELS } from "../_lib/assistant.js";

export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return json({ error: "Forbidden" }, 403);
  if (!env.GEMINI_API_KEY) return json({ error: "AI is not configured" }, 503);
  if (!(await rateLimit(env, "chat", clientIp(request), 40, 600))) return tooMany();

  let body;
  try { body = await request.json(); } catch { return json({ error: "Invalid JSON" }, 400); }
  const lang = body.lang === "ar" ? "ar" : "en";
  const history = (Array.isArray(body.history) ? body.history : []).slice(-12)
    .map(m => ({ role: m.role === "model" ? "model" : "user", parts: [{ text: clean(m.text, 1000) }] }))
    .filter(m => m.parts[0].text);
  if (!history.length || history[history.length - 1].role !== "user") return json({ error: "Missing message" }, 400);

  for (const model of TEXT_MODELS) {
    try {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY },
        body: JSON.stringify({ systemInstruction: { parts: [{ text: systemPrompt("chat", lang) }] }, contents: history, generationConfig: { maxOutputTokens: 500 } })
      });
      if (!r.ok) { console.warn("chat model failed", model, r.status); continue; }
      const d = await r.json();
      const text = (d.candidates?.[0]?.content?.parts || []).filter(p => !p.thought).map(p => p.text || "").join("").trim();
      if (text) return json({ text });
    } catch (err) { console.warn("chat model error", model, err.message); }
  }
  return json({ error: "AI unavailable" }, 502);
}
