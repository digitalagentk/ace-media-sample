/* GET /api/voice (WebSocket) — relays a voice call between the browser and the Gemini Live API.
   The server opens the Gemini connection with its own key and sends the setup (prompt, voice, tools) itself;
   the browser can only send audio, text turns and tool responses. */
import { clientIp, sameOrigin, rateLimit } from "../_lib/util.js";
import { liveSetup, LIVE_MODELS, MAX_CALL_MS } from "../_lib/assistant.js";

const ALLOWED = ["realtimeInput", "clientContent", "toolResponse"];

export async function onRequestGet({ request, env }) {
  if (request.headers.get("Upgrade") !== "websocket") return new Response("Expected a WebSocket", { status: 426 });
  if (!sameOrigin(request)) return new Response("Forbidden", { status: 403 });
  if (!env.GEMINI_API_KEY) return new Response("AI is not configured", { status: 503 });

  const url = new URL(request.url);
  const i = Math.max(0, Math.min(LIVE_MODELS.length - 1, parseInt(url.searchParams.get("m") || "0", 10) || 0));
  // Each connection counts, including model fallbacks, so about 5 calls an hour per visitor.
  if (!(await rateLimit(env, "voice", clientIp(request), 15, 3600))) return new Response("Too many calls", { status: 429 });
  const lang = url.searchParams.get("lang") === "ar" ? "ar" : "en";

  const up = await fetch(
    `https://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent?key=${encodeURIComponent(env.GEMINI_API_KEY)}`,
    { headers: { Upgrade: "websocket" } }
  );
  const upstream = up.webSocket;
  if (!upstream) return new Response("Voice service unavailable", { status: 502 });
  upstream.accept();

  const [client, server] = Object.values(new WebSocketPair());
  server.accept();

  let closed = false;
  const closeAll = (code = 1000, reason = "") => {
    if (closed) return; closed = true;
    clearTimeout(timer);
    try { server.close(code, reason); } catch {}
    try { upstream.close(1000, ""); } catch {}
  };
  const timer = setTimeout(() => closeAll(4000, "time limit"), MAX_CALL_MS);

  upstream.send(JSON.stringify(liveSetup(LIVE_MODELS[i], lang)));

  upstream.addEventListener("message", e => { try { server.send(e.data); } catch {} });
  upstream.addEventListener("close", e => closeAll(e.code === 1000 || e.code === 1005 ? 1000 : 4001, String(e.reason || "").slice(0, 100)));
  upstream.addEventListener("error", () => closeAll(4001, "upstream error"));

  server.addEventListener("message", e => {
    if (typeof e.data !== "string" || e.data.length > 256 * 1024) return;
    let m; try { m = JSON.parse(e.data); } catch { return; }
    const keys = Object.keys(m || {});
    if (keys.length !== 1 || !ALLOWED.includes(keys[0])) return; // drop setup or anything unexpected
    try { upstream.send(e.data); } catch {}
  });
  server.addEventListener("close", () => closeAll());
  server.addEventListener("error", () => closeAll());

  return new Response(null, { status: 101, webSocket: client });
}
