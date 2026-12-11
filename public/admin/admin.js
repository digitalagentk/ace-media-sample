/* Ace Media leads dashboard. All data comes from /api/admin/* and is shown with textContent (never as HTML). */
(() => {
  const $ = s => document.querySelector(s);
  const SOURCES = { contact: "Contact form", package: "Package request", chat: "AI chat", voice: "AI voice call" };
  const STATUS = { new: "New", contacted: "Contacted", won: "Won", lost: "Lost" };
  const COUNTRY = { lb: "Lebanon", iq: "Iraq", other: "Other" };
  const PACKAGE = { starter: "Starter", growth: "Growth", premium: "Premium" };
  const state = { status: "", source: "", q: "", page: 1, total: 0, pageSize: 50, leads: [], current: null };

  async function api(path, opts = {}) {
    const r = await fetch(path, { ...opts, headers: { "Content-Type": "application/json", ...(opts.headers || {}) } });
    if (r.status === 401 && path !== "/api/admin/login") { show("login"); throw new Error("Logged out"); }
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(d.error || `Error ${r.status}`);
    return d;
  }
  function show(view) {
    $("#loginView").hidden = view !== "login";
    $("#appView").hidden = view !== "app";
    if (view === "login") $("#loginForm [name=password]").focus();
  }
  const el = (tag, text, cls) => { const e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; };
  const when = iso => new Date(iso).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });

  /* ---------- Login ---------- */
  $("#loginForm").addEventListener("submit", async e => {
    e.preventDefault();
    const btn = e.target.querySelector("button"); btn.disabled = true; $("#loginErr").textContent = "";
    try {
      await api("/api/admin/login", { method: "POST", body: JSON.stringify({ password: e.target.password.value }) });
      e.target.reset(); show("app"); load();
    } catch (err) { $("#loginErr").textContent = err.message; }
    btn.disabled = false;
  });
  $("#logout").onclick = async () => { await api("/api/admin/logout", { method: "POST" }).catch(() => {}); show("login"); };

  /* ---------- List ---------- */
  async function load() {
    const p = new URLSearchParams({ page: state.page });
    if (state.status) p.set("status", state.status);
    if (state.source) p.set("source", state.source);
    if (state.q) p.set("q", state.q);
    let d;
    try { d = await api(`/api/admin/leads?${p}`); } catch (err) { if (err.message !== "Logged out") alert(err.message); return; }
    Object.assign(state, { leads: d.leads, total: d.total, pageSize: d.pageSize });
    const all = Object.values(d.counts).reduce((a, b) => a + b, 0);
    document.querySelectorAll("#tabs button").forEach(b => { b.querySelector("span").textContent = b.dataset.status ? (d.counts[b.dataset.status] || 0) : all; });
    const n = d.counts.new || 0;
    document.title = n ? `(${n}) Ace Media · Leads dashboard` : "Ace Media · Leads dashboard";
    render();
  }
  function render() {
    const tb = $("#rows"); tb.replaceChildren();
    state.leads.forEach(l => {
      const tr = el("tr"); tr.tabIndex = 0; tr.dataset.id = l.id;
      const c1 = el("td", when(l.created_at));
      const c2 = el("td", l.name); if (l.country) c2.append(el("small", COUNTRY[l.country] || l.country));
      const c3 = el("td"); if (l.phone) c3.append(el("div", l.phone)); if (l.email) c3.append(el("small", l.email)); c3.dir = "ltr"; c3.style.textAlign = "start";
      const c4 = el("td", SOURCES[l.source] || l.source);
      const c5 = el("td", l.package ? `${PACKAGE[l.package]} package` : l.service || "—");
      const c6 = el("td"); c6.append(el("span", STATUS[l.status], `pill ${l.status}`));
      tr.append(c1, c2, c3, c4, c5, c6);
      tb.append(tr);
    });
    $("#empty").hidden = state.leads.length > 0;
    const pages = Math.max(1, Math.ceil(state.total / state.pageSize));
    $("#pageInfo").textContent = `Page ${state.page} of ${pages} · ${state.total} lead${state.total === 1 ? "" : "s"}`;
    $("#prev").disabled = state.page <= 1; $("#next").disabled = state.page >= pages;
  }
  $("#rows").addEventListener("click", e => { const tr = e.target.closest("tr"); if (tr) open(+tr.dataset.id); });
  $("#rows").addEventListener("keydown", e => { if (e.key === "Enter") { const tr = e.target.closest("tr"); if (tr) open(+tr.dataset.id); } });
  $("#tabs").addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    document.querySelectorAll("#tabs button").forEach(x => x.classList.toggle("on", x === b));
    state.status = b.dataset.status; state.page = 1; load();
  });
  $("#source").onchange = e => { state.source = e.target.value; state.page = 1; load(); };
  let qt; $("#q").oninput = e => { clearTimeout(qt); qt = setTimeout(() => { state.q = e.target.value.trim(); state.page = 1; load(); }, 300); };
  $("#refresh").onclick = load;
  $("#prev").onclick = () => { state.page--; load(); };
  $("#next").onclick = () => { state.page++; load(); };

  /* ---------- Details ---------- */
  function open(id) {
    const l = state.leads.find(x => x.id === id); if (!l) return;
    state.current = l;
    $("#dName").textContent = l.name;
    $("#dMeta").textContent = `#${l.id} · ${SOURCES[l.source]} · ${when(l.created_at)}`;
    const facts = $("#dFacts"); facts.replaceChildren();
    const fact = (k, v, href) => { if (!v) return; facts.append(el("dt", k)); const dd = el("dd"); if (href) { const a = el("a", v); a.href = href; dd.append(a); dd.dir = "ltr"; } else dd.textContent = v; facts.append(dd); };
    fact("Phone", l.phone, l.phone && "tel:" + l.phone.replace(/[^\d+]/g, ""));
    fact("WhatsApp", l.phone && "Open chat", l.phone && "https://wa.me/" + l.phone.replace(/\D/g, ""));
    fact("Email", l.email, l.email && "mailto:" + l.email);
    fact("Country", COUNTRY[l.country]);
    fact("Service", l.service);
    fact("Package", PACKAGE[l.package]);
    fact("Language", l.lang === "ar" ? "Arabic" : "English");
    fact("Last update", l.updated_at !== l.created_at ? when(l.updated_at) : "");
    $("#dMsg").textContent = l.message || "—";
    $("#dStatus").value = l.status;
    $("#dNotes").value = l.notes || "";
    $("#dSaved").textContent = "";
    $("#drawer").hidden = false; $("#dStatus").focus();
  }
  const closeDrawer = () => { $("#drawer").hidden = true; };
  $("#dClose").onclick = closeDrawer;
  $("#drawer").addEventListener("click", e => { if (e.target.id === "drawer") closeDrawer(); });
  addEventListener("keydown", e => { if (e.key === "Escape" && !$("#drawer").hidden) closeDrawer(); });

  $("#dSave").onclick = async () => {
    const l = state.current, btn = $("#dSave"); btn.disabled = true;
    try {
      const d = await api(`/api/admin/leads/${l.id}`, { method: "PATCH", body: JSON.stringify({ status: $("#dStatus").value, notes: $("#dNotes").value }) });
      Object.assign(l, d.lead); $("#dSaved").textContent = "Saved"; load();
    } catch (err) { $("#dSaved").textContent = ""; alert(err.message); }
    btn.disabled = false;
  };
  $("#dDelete").onclick = async () => {
    const l = state.current;
    if (!confirm(`Delete the lead from ${l.name}? This cannot be undone.`)) return;
    try { await api(`/api/admin/leads/${l.id}`, { method: "DELETE" }); closeDrawer(); load(); } catch (err) { alert(err.message); }
  };

  /* ---------- Start ---------- */
  api("/api/admin/me").then(() => { show("app"); load(); }).catch(() => show("login"));
  setInterval(() => { if (!$("#appView").hidden && document.visibilityState === "visible") load(); }, 60000);
})();
